/*
 * Hero showreel, in two modes that share the same layers, title and details:
 *  - Scroll mode (larger screens): the section is N screens tall with a sticky
 *    stage. Scrolling through screen k grows project k's video from a small
 *    frame (rising from below) to full screen over project k-1.
 *  - Auto mode (phones): the hero is one screen. Projects grow in on a timer,
 *    like stories, with a progress bar; swipe left/right to skip. Normal
 *    scrolling goes straight past, so phones never pin five screens of video.
 */
(function (Shan) {
  const { $, h, pad, videoEl, hasVideo, reducedMotion } = Shan.utils;
  const SWITCH_AT = 0.7; // how far a new layer must grow before its title takes over
  const SMOOTH_MS = 120; // smooth-scroll time constant: ~95% caught up after 3x this
  const AUTO_QUERY = "(max-width: 760px)"; // phones use auto mode
  const AUTO_MS = 3000; // auto mode: total time per project, including its grow-in
  const GROW_MS = 1000; // auto mode: how long the next video takes to grow in
  const HOLD_MS = AUTO_MS - GROW_MS; // settled on screen before the next one starts
  const SWIPE_PX = 45; // auto mode: minimum horizontal swipe to change project

  const DEPTH = 0.06; // how far a covered video recedes while the next one grows
  const PLAY_DELAY_MS = 250; // a layer must stay visible this long before its video starts

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep: zero speed at both ends

  function init() {
    const { projects, fields, tagline } = window.SITE.hero;
    const section = $("[data-hero]");
    const stage = $(".hero-stage", section);
    const titleEl = $("[data-hero-title]", section);
    const fieldsEl = $("[data-hero-fields]", section);
    const countEl = $("[data-hero-count]", section);
    section.style.setProperty("--count", projects.length);
    $("[data-hero-tagline]", section).textContent = tagline;

    // Layers: poster first, video attached the first time the layer is needed.
    const layers = projects.map((p, i) => {
      const el = h("div", { class: "hero-layer", "aria-hidden": "true" }, h("img", { src: p.poster, alt: "", loading: i < 2 ? "eager" : "lazy" }));
      $("[data-hero-layers]", section).append(el);
      return { el, project: p, video: null };
    });
    const ensureVideo = (layer) => {
      if (layer.video || !hasVideo(layer.project.src)) return layer.video;
      layer.video = videoEl(layer.project.src, { poster: layer.project.poster, className: "", preload: "auto" });
      layer.el.append(layer.video);
      layer.video.addEventListener("playing", () => layer.el.firstChild && layer.el.firstChild.tagName === "IMG" && layer.el.firstChild.remove(), { once: true });
      return layer.video;
    };
    // A layer only starts (and, the first time, loads its video) after it has stayed
    // visible for a moment, so gliding past the hero to another section doesn't
    // kick off several large downloads mid-scroll. Pausing is immediate.
    const play = (layer) => {
      if (layer.video && !layer.video.paused) return;
      if (layer.playTimer) return;
      layer.playTimer = setTimeout(() => {
        layer.playTimer = 0;
        if (!layer.wanted) return;
        const v = ensureVideo(layer);
        if (v && v.paused) v.play().catch(() => {});
      }, PLAY_DELAY_MS);
    };
    const pause = (layer) => {
      clearTimeout(layer.playTimer);
      layer.playTimer = 0;
      if (layer.video && !layer.video.paused) layer.video.pause();
    };

    // Details strip: labels are fixed, values swap per project.
    const valueSlots = fields.map((label) => {
      const b = h("b");
      fieldsEl.append(h("div", { class: "hero-field" }, h("span", {}, label), b));
      return b;
    });

    let active = -1;
    let swapTimer = 0;
    function renderTitle(text) {
      let n = 0;
      titleEl.setAttribute("aria-label", text);
      titleEl.replaceChildren(
        ...text.split(" ").map((word) =>
          h("span", { class: "word", "aria-hidden": "true" }, ...[...word].map((ch) => h("span", { class: "char", style: `--i:${n++}` }, ch)))
        )
      );
      titleEl.classList.remove("is-leaving");
    }
    function setActive(i) {
      if (i === active) return;
      const first = active === -1;
      active = i;
      const p = projects[i];
      countEl.textContent = `${pad(i + 1)} / ${pad(projects.length)}`;
      valueSlots.forEach((slot, k) => slot.replaceChildren(h("i", {}, p.values[k] || "")));
      clearTimeout(swapTimer);
      if (first) return renderTitle(p.title);
      titleEl.classList.add("is-leaving");
      swapTimer = setTimeout(() => renderTitle(p.title), 260);
    }

    // Shared geometry: a growing layer rises from below as a small frame and scales
    // up to full screen; a covered layer recedes slightly for depth.
    const growTransform = (q, W, H) => {
      const startW = Math.max(86, W * 0.06);
      const s = lerp(startW / W, 1, Math.pow(q, 1.15));
      const top = lerp(H * 1.47, 0, q);
      return { transform: `translate(${((W - W * s) / 2).toFixed(1)}px, ${top.toFixed(1)}px) scale(${s.toFixed(4)})`, hidden: top >= H };
    };
    const recedeTransform = (n, W, H) => {
      const s = 1 - DEPTH * n;
      return `translate(${((W * (1 - s)) / 2).toFixed(1)}px, ${((H * (1 - s)) / 2).toFixed(1)}px) scale(${s.toFixed(4)})`;
    };

    // Position every layer from the (smoothed) scroll position.
    // `scrolled` drives the animation; `actual` is where the page really is.
    function layout(scrolled, actual) {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      let current = 0;
      // Progress of each layer's growth (layer 0 is always full).
      layers.forEach((layer, k) => {
        layer.progress = k === 0 ? 1 : clamp((scrolled - (k - 1) * H) / H, 0, 1);
      });
      layers.forEach((layer, k) => {
        const p = layer.progress;
        const q = smoother(p); // eases in and out, so each video starts softly and settles gently
        const next = layers[k + 1] ? smoother(layers[k + 1].progress) : 0;
        if (k > 0 && p < 1) {
          const g = growTransform(q, W, H);
          layer.el.style.transform = g.transform;
          layer.el.style.visibility = g.hidden ? "hidden" : "visible";
        } else if (next > 0 && next < 1) {
          layer.el.style.transform = recedeTransform(next, W, H);
          layer.el.style.visibility = "visible";
        } else {
          layer.el.style.transform = "none";
          layer.el.style.visibility = "visible";
        }
        layer.el.style.setProperty("--dim", (next * 0.55).toFixed(3));
        layer.el.classList.toggle("is-small", k > 0 && p > 0 && p < 1);
        if (k > 0 && p >= SWITCH_AT) current = k;
      });
      setActive(current);

      // Play what is visible; pause layers that are fully covered or off screen.
      const onScreen = actual < section.offsetHeight - H * 0.15;
      layers.forEach((layer, k) => {
        const covered = layers.slice(k + 1).some((l) => l.progress >= 1);
        const visible = onScreen && !covered && (k === 0 || layer.progress > 0);
        layer.wanted = visible;
        visible ? play(layer) : pause(layer);
      });
    }

    // Smooth scrolling: the animation eases towards the real scroll position, so
    // wheel steps glide instead of jumping. The easing is time-based, so it takes
    // the same time on a busy phone that drops frames as on a fast desktop.
    const readScroll = () => -section.getBoundingClientRect().top;
    let shown = readScroll();
    let running = false;
    let lastT = 0;
    const step = (t) => {
      if (auto) { running = false; lastT = 0; return; }
      const target = readScroll();
      const dt = lastT ? Math.min(100, t - lastT) : 16;
      lastT = t;
      // With Lenis already smoothing the page, a lighter touch here avoids a laggy double-ease.
      const tau = Shan.smooth && Shan.smooth.active() ? SMOOTH_MS * 0.55 : SMOOTH_MS;
      shown = reducedMotion() ? target : shown + (target - shown) * (1 - Math.exp(-dt / tau));
      if (Math.abs(target - shown) < 0.5) shown = target;
      layout(shown, target);
      running = shown !== target;
      if (running) requestAnimationFrame(step);
      else lastT = 0;
    };
    const schedule = () => {
      if (running || auto) return;
      running = true;
      requestAnimationFrame(step);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", () => {
      if (auto) return renderAuto(cur, cur, 1);
      shown = readScroll(); // jump straight to the new layout
      schedule();
    });

    // ---------- Auto mode (phones) ----------
    let auto = false;
    let cur = 0; // project on screen
    let anim = 0; // rAF id of a running transition
    let timer = 0; // next auto-advance
    let inView = true;
    let viewerOpen = false;
    const bar = h("span", { class: "hero-autobar", "aria-hidden": "true" }, h("i"));
    $(".hero-content", section).append(bar);

    const after = (i) => (i + 1) % projects.length;

    // Draw one moment of a transition from project `from` to `to` (t: 0..1).
    // While a project is settled, the one after it sits full-screen *behind* it
    // (z-index 0): covered, but "visible" to the browser, so it loads and plays
    // in advance and is already moving when its turn comes.
    function renderAuto(from, to, t) {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const moving = from !== to && t < 1;
      const upcoming = moving ? -1 : after(to);
      layers.forEach((layer, k) => {
        let transform = "none";
        let hidden = true;
        let z = 1;
        let dim = 0;
        if (k === upcoming && k !== to) {
          hidden = false;
          z = 0;
        } else if (k === to && moving) {
          const g = growTransform(smoother(t), W, H);
          transform = g.transform;
          hidden = g.hidden;
          z = 3;
        } else if (k === to) {
          hidden = false;
          z = 2;
        } else if (k === from && moving) {
          const n = smoother(t);
          transform = recedeTransform(n, W, H);
          hidden = false;
          z = 2;
          dim = n * 0.55;
        }
        layer.el.style.transform = transform;
        layer.el.style.visibility = hidden ? "hidden" : "visible";
        layer.el.style.zIndex = z;
        layer.el.style.setProperty("--dim", dim.toFixed(3));
        layer.el.classList.toggle("is-small", k === to && moving);
      });
    }

    // Auto mode starts videos straight away (no scroll fly-through to guard against).
    const playNow = (layer) => {
      clearTimeout(layer.playTimer);
      layer.playTimer = 0;
      const v = ensureVideo(layer);
      if (v && v.paused) v.play().catch(() => {});
    };
    const playOnly = (...keep) => layers.forEach((layer, k) => {
      layer.wanted = keep.includes(k) && inView && !viewerOpen && !document.hidden;
      layer.wanted ? playNow(layer) : pause(layer);
    });

    function restartTimer() {
      clearTimeout(timer);
      // Give the first project its full time: start counting once the opening screen lifts.
      if (document.body.classList.contains("is-loading")) {
        document.addEventListener("shan:opened", restartTimer, { once: true });
        return;
      }
      const fill = bar.firstChild;
      fill.style.animation = "none";
      void fill.offsetWidth; // restart the progress bar from empty
      const running = !reducedMotion() && inView && !viewerOpen && !document.hidden;
      if (!running) return;
      fill.style.animation = `hero-auto ${HOLD_MS}ms linear forwards`;
      timer = setTimeout(() => goTo(cur + 1), HOLD_MS);
    }

    function goTo(next) {
      const to = (next + projects.length) % projects.length;
      if (anim) { cancelAnimationFrame(anim); anim = 0; renderAuto(cur, cur, 1); }
      const from = cur;
      if (to === from) return;
      clearTimeout(timer);
      playOnly(from, to); // normally already playing behind; started now if it wasn't (e.g. a swipe back)
      // Show the incoming clip from its first frame as it grows in.
      const incoming = layers[to].video;
      if (incoming && incoming.readyState >= 2) incoming.currentTime = 0;
      const t0 = performance.now();
      let switched = false;
      const tick = (t) => {
        const p = clamp((t - t0) / GROW_MS, 0, 1);
        renderAuto(from, to, p);
        if (!switched && smoother(p) >= SWITCH_AT) { setActive(to); switched = true; }
        if (p < 1) { anim = requestAnimationFrame(tick); return; }
        anim = 0;
        cur = to;
        renderAuto(to, to, 1);
        playOnly(to, after(to)); // current + the next one, buffering behind it
        restartTimer();
      };
      if (reducedMotion()) return tick(t0 + GROW_MS);
      anim = requestAnimationFrame(tick);
    }

    // Swipe left/right on the hero to skip; vertical swipes scroll the page as usual.
    let touch = null;
    stage.addEventListener("touchstart", (e) => {
      if (!auto || e.touches.length !== 1) return;
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (!auto || !touch) return;
      const dx = e.changedTouches[0].clientX - touch.x;
      const dy = e.changedTouches[0].clientY - touch.y;
      touch = null;
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.3) goTo(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });

    // Pause the showreel while it's off screen or the tab is hidden.
    const resume = () => { if (auto && !anim) { playOnly(cur, after(cur)); restartTimer(); } };
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!auto) return;
      inView ? resume() : (clearTimeout(timer), playOnly());
    }, { threshold: 0.35 }).observe(section);
    document.addEventListener("visibilitychange", () => auto && (document.hidden ? (clearTimeout(timer), playOnly()) : resume()));

    function setMode(isAuto) {
      auto = isAuto;
      section.classList.toggle("is-auto", isAuto);
      section.style.setProperty("--count", isAuto ? 1 : projects.length);
      cancelAnimationFrame(anim);
      anim = 0;
      clearTimeout(timer);
      if (isAuto) {
        cur = Math.max(0, active);
        setActive(cur);
        renderAuto(cur, cur, 1);
        playOnly(cur, after(cur));
        restartTimer();
      } else {
        layers.forEach((layer) => (layer.el.style.zIndex = ""));
        shown = readScroll();
        layout(shown, shown);
      }
    }
    const modeQuery = window.matchMedia(AUTO_QUERY);
    modeQuery.addEventListener("change", (e) => setMode(e.matches));

    $("[data-hero-view]", section).addEventListener("click", () => {
      const p = projects[active];
      viewerOpen = true;
      clearTimeout(timer);
      layers.forEach(pause);
      Shan.player.open({ title: p.title, src: p.src, poster: p.poster, portrait: !p.landscape });
    });
    $("[data-player]").addEventListener("close", () => {
      viewerOpen = false;
      auto ? resume() : schedule();
    });

    if (modeQuery.matches) setMode(true);
    else layout(shown, shown);
    // Replay the title's entrance once the opening screen lifts, so it is seen.
    if (document.body.classList.contains("is-loading")) {
      document.addEventListener("shan:opened", () => renderTitle(projects[active].title), { once: true });
    }
  }

  Shan.hero = { init };
})(window.Shan);

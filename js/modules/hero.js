/*
 * Hero showreel. The section is N screens tall with a sticky stage inside.
 * Scrolling through screen k grows project k's video from a small frame
 * (rising from below) to full screen over project k-1, and the title,
 * details and counter switch to that project.
 */
(function (Shan) {
  const { $, h, pad, videoEl, hasVideo, reducedMotion } = Shan.utils;
  const SWITCH_AT = 0.7; // how far a new layer must grow before its title takes over
  const SMOOTH_MS = 120; // smooth-scroll time constant: ~95% caught up after 3x this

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

    // Position every layer from the (smoothed) scroll position.
    // `scrolled` drives the animation; `actual` is where the page really is.
    function layout(scrolled, actual) {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const startW = Math.max(86, W * 0.06);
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
          // Growing: rises from below as a small frame and scales up to full screen.
          const s = lerp(startW / W, 1, Math.pow(q, 1.15));
          const top = lerp(H * 1.47, 0, q);
          const left = (W - W * s) / 2;
          layer.el.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) scale(${s.toFixed(4)})`;
          layer.el.style.visibility = top >= H ? "hidden" : "visible";
        } else if (next > 0 && next < 1) {
          // Covered by the next video: recede slightly for depth.
          const s = 1 - DEPTH * next;
          layer.el.style.transform = `translate(${((W * (1 - s)) / 2).toFixed(1)}px, ${((H * (1 - s)) / 2).toFixed(1)}px) scale(${s.toFixed(4)})`;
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
      if (running) return;
      running = true;
      requestAnimationFrame(step);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", () => {
      shown = readScroll(); // jump straight to the new layout
      schedule();
    });

    $("[data-hero-view]", section).addEventListener("click", () => {
      const p = projects[active];
      layers.forEach(pause);
      Shan.player.open({ title: p.title, src: p.src, poster: p.poster, portrait: !p.landscape });
    });
    $("[data-player]").addEventListener("close", schedule);

    layout(shown, shown);
    // Replay the title's entrance once the opening screen lifts, so it is seen.
    if (document.body.classList.contains("is-loading")) {
      document.addEventListener("shan:opened", () => renderTitle(projects[active].title), { once: true });
    }
  }

  Shan.hero = { init };
})(window.Shan);

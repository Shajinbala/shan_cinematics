/*
 * Past works: a 3D reel carousel that drifts on its own. Each reel appears
 * once; the drift runs to the last reel, rests, then drifts back. Hover
 * previews, arrows and the pause button work on top of the drift.
 */
(function (Shan) {
  const { $, h, pad, icon, media, hasVideo, videoEl, reducedMotion } = Shan.utils;
  const SPEED = 24; // px per second, same pace as the reference
  const MAX_TILT = 11; // degrees at the edges of the track
  const RESUME_MS = 2500; // pause after a manual swipe/drag before drifting again
  const TURN_MS = 1400; // rest at each end before drifting back

  function makeCard(reel, i) {
    const cover = media({ poster: reel.poster, label: "Reel " + pad(i + 1) });
    const preview = hasVideo(reel.src) ? videoEl(reel.src, { className: "reel-preview", preload: "none" }) : null;
    const progress = preview && h("span", { class: "reel-preview-progress" });

    const open = h(
      "button",
      {
        class: "reel-open",
        type: "button",
        "aria-label": "Play " + reel.title,
        onclick: () => Shan.player.open({ title: reel.title, src: reel.src, poster: reel.poster, portrait: !reel.landscape }),
      },
      cover,
      preview,
      h("span", { class: "reel-play", "aria-hidden": "true" }, icon("play")),
      h("span", { class: "reel-title" }, reel.title),
      progress
    );
    const card = h("article", { class: "film reel-card" }, open);

    if (preview) {
      preview.addEventListener("timeupdate", () => {
        if (preview.duration) progress.style.transform = `scaleX(${preview.currentTime / preview.duration})`;
      });
      card.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        card.classList.add("is-previewing");
        preview.play().catch(() => {});
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-previewing");
        preview.pause();
      });
    }
    return card;
  }

  function init() {
    const reels = window.SITE.reels;
    const track = $("[data-reel-track]");
    const count = $("[data-reel-count]");
    const meter = $("[data-reel-meter]");
    const autoBtn = $("[data-reel-auto]");

    const cards = reels.map(makeCard);
    track.append(...cards);

    const now = () => performance.now();
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
    const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);

    // Depth: cards tilt and shrink the further they sit from the track's centre.
    const flat = reducedMotion();
    const applyDepth = () => {
      const box = track.getBoundingClientRect();
      const centre = box.left + box.width / 2;
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        if (r.right < box.left - r.width || r.left > box.right + r.width) continue;
        const t = Math.max(-1, Math.min(1, (r.left + r.width / 2 - centre) / (box.width / 2)));
        const tilt = flat ? 0 : -t * MAX_TILT;
        const scale = flat ? 1 : 1 - Math.abs(t) * 0.14;
        card.firstChild.style.setProperty("--depth", `rotateY(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`);
      }
    };

    // Counter + meter thumb (one reel's share of the line) follow the scroll position.
    meter.style.setProperty("--thumb", 100 / reels.length + "%");
    const update = () => {
      const max = maxScroll();
      const progress = max ? track.scrollLeft / max : 0;
      const i = track.scrollLeft >= max - 4 ? reels.length - 1 : Math.min(reels.length - 1, Math.round(track.scrollLeft / step()));
      meter.style.setProperty("--offset", progress * (reels.length - 1) * 100 + "%");
      count.textContent = `${pad(i + 1)} / ${pad(reels.length)}`;
      applyDepth();
    };

    // Drift: forwards to the last reel, rest, back to the first, rest, repeat.
    // `pos` keeps sub-pixel progress that scrollLeft would round away.
    let enabled = !reducedMotion();
    let inView = false;
    let hovered = false;
    let holdUntil = 0;
    let dir = 1;
    let pos = 0;
    let last = 0;
    let glideTo = null; // arrow target; animated here rather than by native smooth scroll
    const tick = (t) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      const drifting = enabled && inView && !hovered && t > holdUntil && !document.hidden;
      if (glideTo !== null) {
        pos += (glideTo - pos) * (1 - Math.exp(-(dt * 1000) / 110));
        if (Math.abs(glideTo - pos) < 0.5) { pos = glideTo; glideTo = null; holdUntil = t + 600; }
        track.scrollLeft = pos;
      } else if (drifting) {
        if (Math.abs(track.scrollLeft - pos) > 2) pos = track.scrollLeft; // user moved it
        const max = maxScroll();
        pos += dir * SPEED * dt;
        if (pos >= max) { pos = max; dir = -1; holdUntil = t + TURN_MS; }
        else if (pos <= 0) { pos = 0; dir = 1; holdUntil = t + TURN_MS; }
        track.scrollLeft = pos;
      } else {
        pos = track.scrollLeft;
      }
      requestAnimationFrame(tick);
    };

    let frame = 0;
    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);

    // Arrows glide one card (wrapping at the ends); the drift then continues that way.
    const go = (d) => {
      const max = maxScroll();
      const from = glideTo !== null ? glideTo : track.scrollLeft;
      let to = from + d * step();
      if (d > 0 && from >= max - 4) to = 0;
      else if (d < 0 && from <= 4) to = max;
      to = Math.max(0, Math.min(max, to));
      dir = d;
      pos = track.scrollLeft;
      if (reducedMotion()) { track.scrollLeft = to; holdUntil = now() + 600; return; }
      glideTo = to;
    };
    $("[data-reel-prev]").addEventListener("click", () => go(-1));
    $("[data-reel-next]").addEventListener("click", () => go(1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });

    const syncAutoBtn = () => {
      autoBtn.replaceChildren(icon(enabled ? "pause" : "play"));
      autoBtn.setAttribute("aria-label", enabled ? "Pause carousel" : "Resume carousel");
    };
    autoBtn.addEventListener("click", () => {
      enabled = !enabled;
      syncAutoBtn();
    });

    track.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && (hovered = true));
    track.addEventListener("pointerleave", () => (hovered = false));
    const hold = () => { glideTo = null; holdUntil = now() + RESUME_MS; };
    track.addEventListener("touchstart", hold, { passive: true });
    track.addEventListener("touchmove", hold, { passive: true });
    track.addEventListener("wheel", hold, { passive: true });
    new IntersectionObserver(([entry]) => (inView = entry.isIntersecting), { threshold: 0.2 }).observe(track);

    syncAutoBtn();
    update();
    requestAnimationFrame(tick);
  }

  Shan.reels = { init };
})(window.Shan);

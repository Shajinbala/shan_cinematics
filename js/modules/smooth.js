/*
 * Smooth page scrolling (Lenis, vendored in js/vendor/). Mouse-wheel and
 * trackpad scrolling glide instead of stepping; touch scrolling stays native.
 * In-page links and Shan.smooth.scrollTo() glide too, stopping under the header.
 */
(function (Shan) {
  const HEADER_GAP = 96; // matches scroll-padding-top in base.css
  let lenis = null;

  function init() {
    if (!window.Lenis || Shan.utils.reducedMotion()) return;
    lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.085, // a touch silkier than the default 0.1
      smoothWheel: true,
      allowNestedScroll: true,
      // (stopInertiaOnNavigate is left off: it stops scrolling on link clicks and
      // could cancel the glide that our own link handler below has just started.)
    });

    // In-page links (#films, #book, ...) glide through Lenis.
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href");
      const target = id === "#home" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      scrollTo(target);
      if (id !== "#home") history.replaceState(null, "", id);
    });
  }

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Glide to an element (or a y position); falls back to native scrolling.
  // A fixed duration (not the frame-based lerp) so links take the same time on any device.
  function scrollTo(target) {
    // No extra offset: Lenis already honours scroll-padding-top (the header gap in base.css).
    if (lenis) return lenis.scrollTo(target, { duration: 1.1, easing: easeInOut });
    if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  }

  Shan.smooth = { init, scrollTo, active: () => Boolean(lenis) };
})(window.Shan);

/* Fades sections in as they scroll into view. */
(function (Shan) {
  const { $$ } = Shan.utils;

  function init() {
    const targets = $$(".scroll-reveal, .reel-showcase");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((el) => observer.observe(el));
  }

  Shan.reveal = { init };
})(window.Shan);

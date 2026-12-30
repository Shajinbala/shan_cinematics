/* About panel: statement, founder card, looping video and the Instagram row. */
(function (Shan) {
  const { $, h, icon, media, reducedMotion } = Shan.utils;

  // Photo if one is set, otherwise a monogram of the first letter.
  function founderCard(f) {
    const avatar = f.photo
      ? h("img", { class: "founder-photo", src: f.photo, alt: f.name, loading: "lazy" })
      : h("span", { class: "founder-photo founder-monogram", "aria-hidden": "true" }, f.name.charAt(0));
    return [
      avatar,
      h(
        "div",
        { class: "founder-info" },
        h("b", { class: "founder-name" }, f.name),
        h("span", { class: "founder-role" }, f.role),
        f.location && h("span", { class: "founder-location" }, icon("pin"), f.location)
      ),
    ];
  }

  function init() {
    const site = window.SITE;

    $("[data-about-text]").textContent = site.about.text;
    const tagline = $("[data-about-tagline]");
    tagline.textContent = site.about.tagline || "";
    tagline.hidden = !site.about.tagline;

    const founder = site.about.founder;
    if (founder && founder.name) {
      const card = $("[data-founder]");
      card.append(...founderCard(founder));
      card.hidden = false;
    }

    const box = $("[data-about-media]");
    const clip = media({ video: site.about.video, poster: site.about.poster, label: "Studio video", className: "" });
    box.append(clip);

    // Only play the clip while it is on screen.
    if (clip.tagName === "VIDEO" && !reducedMotion()) {
      new IntersectionObserver(([entry]) => (entry.isIntersecting ? clip.play().catch(() => {}) : clip.pause()), { threshold: 0.2 }).observe(box);
    }

    const ig = $("[data-instagram]");
    ig.href = "https://www.instagram.com/" + site.instagram + "/";
    $("[data-instagram-handle]", ig).textContent = "@" + site.instagram;
  }

  Shan.about = { init };
})(window.Shan);

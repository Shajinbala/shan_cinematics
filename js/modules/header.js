/* Floating header: mobile menu and the active-section pill. */
(function (Shan) {
  const { $, $$ } = Shan.utils;

  function init() {
    const header = $("#header");
    const toggle = $(".menu-toggle", header);
    const bookLink = $(".book-link", header);

    const setExpanded = (open) => {
      header.classList.toggle("expanded", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
      toggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    };

    toggle.addEventListener("click", () => setExpanded(!header.classList.contains("expanded")));
    $$(".mobile-menu a", header).forEach((a) => a.addEventListener("click", () => setExpanded(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setExpanded(false));

    // Highlight the nav pill of the section in view; "Book a shoot" lights up on the booking section.
    const links = $$(".nav-links a, .mobile-menu a", header);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const hash = "#" + entry.target.id;
          links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === hash));
          bookLink.classList.toggle("is-current", hash === "#book");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["home", "films", "services", "pricing", "about", "book"].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  Shan.header = { init };
})(window.Shan);

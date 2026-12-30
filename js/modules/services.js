/* Services browser: numbered accordion beside a media panel with its own controls. */
(function (Shan) {
  const { $, $$, h, icon, pad, media } = Shan.utils;

  function init() {
    const services = window.SITE.services;
    const list = $("[data-service-list]");
    const stage = $("[data-service-stage]");
    const indexEl = $("[data-service-index]");
    let current = 0;

    $("[data-service-total]").textContent = pad(services.length);

    // The desktop panel autoplays the open service; the stacked mobile list shows posters only,
    // so phones don't download every sample at once.
    const preview = (s) => media({ video: s.src, poster: s.poster, label: s.name + " preview", autoplay: Boolean(s.src), className: "" });
    const still = (s) => media({ poster: s.poster, label: s.name + " preview", className: "" });
    const play = (i) => Shan.player.open({ title: services[i].name, src: services[i].src, poster: services[i].poster, portrait: !services[i].landscape, serviceIndex: i });

    const toggles = services.map((s, i) => {
      const id = "service-" + i;
      const toggle = h(
        "button",
        { class: "service-toggle", type: "button", "aria-expanded": "false", "aria-controls": id },
        h("span", { class: "service-number" }, pad(i + 1)),
        h("span", {}, s.name),
        icon("chevron")
      );
      const details = h(
        "div",
        { class: "service-details", id },
        h(
          "div",
          { class: "service-clip" },
          h(
            "div",
            { class: "service-info" },
            h(
              "button",
              { class: "service-visual-inline", type: "button", "aria-label": "Play " + s.name + " sample", onclick: () => play(i) },
              still(s),
              h("span", { class: "service-play", "aria-hidden": "true" }, icon("play"))
            ),
            h("p", {}, s.description),
            h(
              "div",
              { class: "actions" },
              h("button", { class: "pill light", type: "button", onclick: () => Shan.booking.selectService(i) }, "Book this service ", icon("arrow")),
              h("button", { class: "inline-link", type: "button", onclick: () => Shan.booking.open("enquiry", i) }, "Enquire ", icon("arrow"))
            )
          )
        )
      );
      toggle.addEventListener("click", () => show(i, toggle.getAttribute("aria-expanded") !== "true"));
      list.append(h("article", {}, h("h3", {}, toggle), details));
      return toggle;
    });

    // Don't start the sample video until the section is close to the screen.
    let near = false;
    new IntersectionObserver(([entry], obs) => {
      if (!entry.isIntersecting) return;
      near = true;
      obs.disconnect();
      show(current);
    }, { rootMargin: "400px 0px" }).observe($("[data-service-visual]"));

    function show(i, open = true) {
      toggles.forEach((t) => {
        t.setAttribute("aria-expanded", "false");
        t.closest("article").classList.remove("is-open");
      });
      if (!open) return;
      current = i;
      toggles[i].setAttribute("aria-expanded", "true");
      toggles[i].closest("article").classList.add("is-open");
      indexEl.textContent = pad(i + 1);
      // The side panel is hidden on narrow screens (see sections.css), so only fill it when visible.
      if (window.matchMedia("(min-width: 1001px)").matches) {
        stage.replaceChildren(h("div", { class: "service-film" }, near ? preview(services[i]) : still(services[i])));
      }
    }

    const cycle = (dir) => show((current + dir + services.length) % services.length);
    // Fill the side panel if the window is widened into the desktop layout later.
    window.matchMedia("(min-width: 1001px)").addEventListener("change", (e) => e.matches && show(current));
    $("[data-service-prev]").addEventListener("click", () => cycle(-1));
    $("[data-service-next]").addEventListener("click", () => cycle(1));
    $("[data-service-play]").addEventListener("click", () => play(current));

    show(0);
  }

  Shan.services = { init };
})(window.Shan);

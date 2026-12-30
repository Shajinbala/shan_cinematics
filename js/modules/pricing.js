/* Pricing: expandable rate rows generated from the services list. */
(function (Shan) {
  const { $, h, icon, formatPrice } = Shan.utils;

  function init() {
    const list = $("[data-price-list]");
    $("[data-pricing-note]").textContent = window.SITE.pricingNote;

    window.SITE.services.forEach((s, i) => {
      list.append(
        h(
          "details",
          { class: "rate" },
          h("summary", {}, h("span", {}, s.name), h("b", {}, formatPrice(s.low, s.high)), icon("plus")),
          h(
            "div",
            { class: "rate-body" },
            h("p", {}, s.description),
            h(
              "div",
              { class: "actions" },
              h("button", { class: "inline-link", type: "button", onclick: () => Shan.booking.selectService(i) }, "Book this service ", icon("arrow")),
              h("button", { class: "inline-link", type: "button", onclick: () => Shan.player.open({ title: s.name, src: s.src, poster: s.poster, portrait: !s.landscape, serviceIndex: i }) }, "Watch sample ", icon("play"))
            )
          )
        )
      );
    });
  }

  Shan.pricing = { init };
})(window.Shan);

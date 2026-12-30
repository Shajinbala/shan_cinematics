/* Footer "Connect" links and the terms dialog. */
(function (Shan) {
  const { $, $$, h, icon } = Shan.utils;

  function init() {
    const site = window.SITE;

    const connect = $("[data-footer-connect]");
    if (connect) {
      connect.append(
        h("a", { href: "https://wa.me/" + site.whatsapp, target: "_blank", rel: "noopener" }, "WhatsApp", icon("arrow")),
        h("a", { href: "https://www.instagram.com/" + site.instagram + "/", target: "_blank", rel: "noopener" }, "@" + site.instagram, icon("arrow")),
        // Full address on wide screens; just "Email" on phones, where the column is narrow.
        h("a", { class: "footer-email", href: "mailto:" + site.email, "aria-label": "Email " + site.email },
          h("span", { class: "email-full" }, site.email), h("span", { class: "email-short" }, "Email"))
      );
    }

    const dialog = $("[data-terms]");
    if (!dialog) return;
    $("[data-terms-list]", dialog).append(...site.terms.map((t) => h("li", {}, t)));
    $$("[data-open-terms]").forEach((btn) => btn.addEventListener("click", () => dialog.showModal()));
    $("[data-terms-close]", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
  }

  Shan.footer = { init };
})(window.Shan);

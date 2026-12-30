/* Modal video player used by the featured reel, reels and service samples. */
(function (Shan) {
  const { $, h, media, hasVideo } = Shan.utils;
  let dialog, mediaBox, titleEl, enquire;

  function init() {
    dialog = $("[data-player]");
    mediaBox = $("[data-player-media]", dialog);
    titleEl = $("[data-player-title]", dialog);
    enquire = $("[data-player-enquire]", dialog);

    $("[data-player-close]", dialog).addEventListener("click", close);
    dialog.addEventListener("close", () => mediaBox.replaceChildren());
    dialog.addEventListener("click", (e) => e.target === dialog && close());
    enquire.addEventListener("click", (e) => {
      e.preventDefault();
      const service = enquire.dataset.service;
      close();
      if (service !== undefined) Shan.booking.selectService(Number(service));
      else Shan.booking.open("enquiry");
    });
  }

  // { title, src, poster, portrait, serviceIndex }; src may be a path or a source list.
  function open({ title, src, poster, portrait = false, serviceIndex } = {}) {
    titleEl.textContent = title || "Shan Cinematics";
    mediaBox.classList.toggle("portrait", portrait);
    if (hasVideo(src)) {
      // Sound on in the player: the visitor opened it on purpose.
      const video = h("video", { poster: poster || null, controls: true, autoplay: true, playsinline: true });
      if (Array.isArray(src)) src.forEach((s) => video.append(h("source", { src: s.src, type: s.type || null })));
      else video.src = src;
      mediaBox.replaceChildren(video);
    } else {
      mediaBox.replaceChildren(media({ poster, label: "Video coming soon" }));
    }
    if (serviceIndex === undefined) delete enquire.dataset.service;
    else enquire.dataset.service = serviceIndex;
    dialog.showModal();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  Shan.player = { init, open, close };
})(window.Shan);

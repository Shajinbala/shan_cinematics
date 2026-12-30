/* Entry point: starts each page module that has markup on this page. */
(function (Shan) {
  const has = (sel) => document.querySelector(sel) !== null;

  if (Shan.smooth) Shan.smooth.init();
  Shan.preloader.init();
  Shan.header.init();
  if (has("[data-player]")) Shan.player.init();
  if (has("[data-hero]")) Shan.hero.init();
  if (has("[data-reel-track]")) Shan.reels.init();
  if (has("[data-booking-form]")) Shan.booking.init();
  if (has("[data-service-list]")) Shan.services.init();
  if (has("[data-price-list]")) Shan.pricing.init();
  if (has("[data-about-text]")) Shan.about.init();
  Shan.footer.init();
  Shan.ridges.init();
  Shan.reveal.init();
})(window.Shan);

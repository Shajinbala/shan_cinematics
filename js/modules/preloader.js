/*
 * Opening screen: the logo is "written" in, the way a signature is drawn.
 * "Shan" is revealed left to right behind a soft slanted edge that eases on
 * each letter, a pen stroke draws under it, then "CINEMATICS" opens out from
 * the centre. When the page has loaded, the screen splits open.
 */
(function (Shan) {
  const WRITE_MS = 1500; // "Shan" being written
  const STROKE_MS = 1700; // pen stroke under the logo
  const DELAY_MS = 250; // pause before the pen starts
  const HOLD_MS = 650; // finished logo on screen before the curtain opens
  const MAX_WAIT_MS = 5000; // never block the page on a slow asset
  const LETTERS = 4; // S-h-a-n: the edge slows slightly on each letter

  // Monotonic ease with a small slow-down per letter, so the wipe reads as writing.
  const writing = (t) => {
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const k = 2 * Math.PI * LETTERS;
    return e - (0.55 * Math.sin(k * e)) / k;
  };
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function init() {
    const opening = document.getElementById("opening");
    if (!opening) return document.body.classList.remove("is-loading");

    const shan = opening.querySelector(".opening-shan");
    const stroke = opening.querySelector(".opening-stroke path");
    const frame = opening.querySelector(".opening-frame");

    let written = false;
    let loaded = document.readyState === "complete";
    let opened = false;

    const open = () => {
      if (opened) return;
      opened = true;
      opening.classList.add("leaving");
      document.body.classList.remove("is-loading");
      document.dispatchEvent(new Event("shan:opened"));
      setTimeout(() => opening.classList.add("gone"), 900);
    };
    const maybeOpen = () => written && loaded && setTimeout(open, HOLD_MS);

    const finishWriting = () => {
      written = true;
      shan.style.setProperty("--p", 110);
      stroke.style.setProperty("--d", 0);
      frame.classList.add("is-written");
      maybeOpen();
    };

    if (Shan.utils.reducedMotion()) {
      finishWriting();
    } else {
      const start = performance.now() + DELAY_MS;
      const tick = (now) => {
        const t = now - start;
        const w = Math.min(1, Math.max(0, t / WRITE_MS));
        const s = Math.min(1, Math.max(0, t / STROKE_MS));
        // -5..110 so the soft edge starts off the logo and fully clears it.
        shan.style.setProperty("--p", (-5 + writing(w) * 115).toFixed(2));
        stroke.style.setProperty("--d", (1 - easeInOut(s)).toFixed(4));
        if (s < 1 || w < 1) requestAnimationFrame(tick);
        else finishWriting();
      };
      requestAnimationFrame(tick);
    }

    if (!loaded) {
      window.addEventListener("load", () => { loaded = true; maybeOpen(); }, { once: true });
    }
    setTimeout(() => { loaded = true; written ? open() : finishWriting(); }, MAX_WAIT_MS);
  }

  Shan.preloader = { init };
})(window.Shan);

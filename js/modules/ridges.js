/*
 * Footer backdrop: layered mountain ridges drawn as a halftone dot field.
 * Generated on a canvas (no image file), redrawn only when the width changes.
 */
(function (Shan) {
  const DOT = 4; // CSS px between dot centres
  const LAYERS = [
    { top: 0.08, amp: 0.3, crest: 0.78, seed: 11 },
    { top: 0.24, amp: 0.28, crest: 0.9, seed: 23 },
    { top: 0.4, amp: 0.26, crest: 1, seed: 37 },
    { top: 0.56, amp: 0.22, crest: 0.86, seed: 51 },
    { top: 0.72, amp: 0.18, crest: 0.7, seed: 67 },
  ];

  // Deterministic smooth 1D value noise.
  function noise(seed) {
    const rand = (i) => {
      const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    return (x) => {
      const i = Math.floor(x);
      const f = x - i;
      const t = (1 - Math.cos(f * Math.PI)) / 2;
      return rand(i) * (1 - t) + rand(i + 1) * t;
    };
  }

  function ridgeFns(width) {
    return LAYERS.map((layer) => {
      const a = noise(layer.seed);
      const b = noise(layer.seed + 5);
      const c = noise(layer.seed + 9);
      // Feature size scales with width so the range looks the same on any screen.
      const w = width / 1440;
      return (x) => layer.top + layer.amp * (0.62 * a(x / (260 * w)) + 0.28 * b(x / (90 * w)) + 0.1 * c(x / (28 * w)));
    });
  }

  function draw(canvas) {
    const box = canvas.getBoundingClientRect();
    const W = Math.round(box.width);
    const H = Math.round(box.height);
    if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const ridges = ridgeFns(W);
    const grain = noise(97);
    const falloff = H * 0.085;

    for (let x = DOT / 2; x < W; x += DOT) {
      const crestY = ridges.map((fn) => fn(x) * H);
      for (let y = DOT / 2; y < H; y += DOT) {
        // Front-most ridge covering this point decides its brightness.
        let b = 0;
        for (let l = LAYERS.length - 1; l >= 0; l--) {
          if (y >= crestY[l]) {
            const depth = y - crestY[l];
            b = LAYERS[l].crest * (0.14 + 0.86 * Math.exp(-depth / falloff));
            break;
          }
        }
        if (b <= 0.02) continue;
        b *= 0.86 + 0.28 * grain(x * 0.37 + y * 0.53);
        b *= 1 - (y / H) * 0.35;
        const r = (DOT / 2) * Math.min(1, Math.sqrt(b)) * 0.95;
        ctx.fillStyle = `rgba(235, 235, 235, ${Math.min(1, b * 0.9).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function init() {
    const canvas = document.querySelector("[data-ridges]");
    if (!canvas) return;
    let lastWidth = 0;
    let timer = 0;
    const redraw = () => {
      const width = canvas.getBoundingClientRect().width;
      if (Math.abs(width - lastWidth) < 2) return;
      lastWidth = width;
      draw(canvas);
    };
    // Draw when the footer first nears the viewport, then on width changes.
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        redraw();
        obs.disconnect();
      }
    }, { rootMargin: "600px 0px" }).observe(canvas);
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(redraw, 200);
    });
  }

  Shan.ridges = { init };
})(window.Shan);

/* Shared helpers used by every module. */
window.Shan = window.Shan || {};

(function (Shan) {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Small element factory: h("div", { class: "x", onclick: fn }, child, "text")
  function h(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key === "class") node.className = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat()) {
      if (child == null || child === false) continue;
      node.append(child.nodeType ? child : document.createTextNode(child));
    }
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#i-" + name);
    svg.append(use);
    return svg;
  }

  const pad = (n) => String(n).padStart(2, "0");

  function formatPrice(low, high) {
    const c = window.SITE.currency;
    const f = (n) => c + Number(n).toLocaleString("en-IN");
    return low === high ? f(low) : f(low) + "–" + f(high);
  }

  // A video is "" (none), a path string, or a list of { src, type } sources.
  const hasVideo = (video) => (Array.isArray(video) ? video.length > 0 : Boolean(video));

  // Muted, looping <video> for backgrounds and previews. The `muted` property
  // must be set (not just the attribute) for browsers to allow autoplay.
  function videoEl(video, { poster, className = "cover-media", autoplay = false, preload } = {}) {
    const el = h("video", { class: className, poster: poster || null, loop: true, playsinline: true, preload: preload || (autoplay ? "auto" : "metadata") });
    el.muted = true;
    el.defaultMuted = true;
    if (Array.isArray(video)) video.forEach((s) => el.append(h("source", { src: s.src, type: s.type || null })));
    else el.src = video;
    if (autoplay) {
      el.autoplay = true;
      el.addEventListener("canplay", () => el.play().catch(() => {}), { once: true });
    }
    return el;
  }

  // Video when one is set, else the poster image, else a labelled placeholder.
  function media({ video, poster, label = "Video placeholder", autoplay = false, className = "cover-media" } = {}) {
    if (hasVideo(video)) return videoEl(video, { poster, className, autoplay });
    if (poster) return h("img", { class: className, src: poster, alt: "", loading: "lazy" });
    return h("div", { class: "media-placeholder" }, h("span", {}, label));
  }

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Shan.utils = { $, $$, h, icon, pad, formatPrice, hasVideo, videoEl, media, reducedMotion };
})(window.Shan);

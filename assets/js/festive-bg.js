/**
 * TetFestiveBg - Renders lightweight SVG lanterns and CSS falling apricot/peach blossoms.
 * Respects prefers-reduced-motion and pauses when tab is hidden.
 */
(function initTetFestiveBg(global) {
  "use strict";

  let container = null;

  function createLanternSVG(charLabel) {
    return (
      '<svg viewBox="0 0 80 148" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<line x1="40" y1="0" x2="40" y2="20" stroke="#FFD15C" stroke-width="3"/>' +
      '<rect x="26" y="18" width="28" height="9" rx="4" fill="#F5A623" stroke="#FFF1B8" stroke-width="2"/>' +
      '<ellipse cx="40" cy="60" rx="30" ry="34" fill="#D9262E" stroke="#FFD15C" stroke-width="3"/>' +
      '<path d="M40 26 C26 42 26 78 40 94" stroke="#F5A623" stroke-width="2" fill="none" opacity="0.8"/>' +
      '<path d="M40 26 C54 42 54 78 40 94" stroke="#F5A623" stroke-width="2" fill="none" opacity="0.8"/>' +
      '<circle cx="40" cy="60" r="15" fill="#FFD15C" stroke="#8C1016" stroke-width="2"/>' +
      '<text x="40" y="65" text-anchor="middle" fill="#750D12" font-size="14" font-weight="800" font-family="sans-serif">' +
      charLabel +
      "</text>" +
      '<rect x="26" y="92" width="28" height="9" rx="4" fill="#F5A623" stroke="#FFF1B8" stroke-width="2"/>' +
      '<line x1="34" y1="101" x2="31" y2="136" stroke="#FFD15C" stroke-width="2.5" stroke-linecap="round"/>' +
      '<line x1="40" y1="101" x2="40" y2="142" stroke="#F5A623" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="46" y1="101" x2="49" y2="136" stroke="#FFD15C" stroke-width="2.5" stroke-linecap="round"/>' +
      "</svg>"
    );
  }

  function createBlossomSVG(isMai) {
    const fill = isMai ? "#FFD84D" : "#FF9EB5";
    const center = isMai ? "#E67E00" : "#D6336C";
    return (
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="12" cy="5.5" r="4.2" fill="' + fill + '"/>' +
      '<circle cx="18.2" cy="10" r="4.2" fill="' + fill + '"/>' +
      '<circle cx="15.8" cy="17.2" r="4.2" fill="' + fill + '"/>' +
      '<circle cx="8.2" cy="17.2" r="4.2" fill="' + fill + '"/>' +
      '<circle cx="5.8" cy="10" r="4.2" fill="' + fill + '"/>' +
      '<circle cx="12" cy="12" r="2.6" fill="' + center + '"/>' +
      "</svg>"
    );
  }

  function init(options) {
    if (container) return;
    const opts = options || {};
    const density = opts.density === "light" ? "light" : "normal";
    const reduced =
      global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    container = document.createElement("div");
    container.className = "festive-bg";
    container.setAttribute("aria-hidden", "true");

    // Left & Right decorative lanterns
    const leftLantern = document.createElement("div");
    leftLantern.className = "festive-lantern festive-lantern--left";
    leftLantern.innerHTML = createLanternSVG("TẾT");

    const rightLantern = document.createElement("div");
    rightLantern.className = "festive-lantern festive-lantern--right";
    rightLantern.innerHTML = createLanternSVG("LỘC");

    container.appendChild(leftLantern);
    container.appendChild(rightLantern);

    // Gentle falling hoa mai & hoa dao petals
    if (!reduced) {
      const petalsWrap = document.createElement("div");
      petalsWrap.className = "festive-petals";
      const isMobile = global.innerWidth < 720;
      const count = density === "light" ? (isMobile ? 5 : 8) : (isMobile ? 8 : 14);

      for (let i = 0; i < count; i += 1) {
        const petal = document.createElement("span");
        petal.className = "festive-petal";
        const isMai = i % 2 === 0;
        petal.innerHTML = createBlossomSVG(isMai);

        const xPos = Math.round((i / count) * 94 + Math.random() * 5);
        const size = 14 + Math.round(Math.random() * 10);
        const duration = (11 + Math.random() * 9).toFixed(1) + "s";
        const delay = (-Math.random() * 14).toFixed(1) + "s";
        const sway = (3.2 + Math.random() * 2.5).toFixed(1) + "s";
        const opacity = (0.55 + Math.random() * 0.3).toFixed(2);

        petal.style.setProperty("--petal-x", xPos + "%");
        petal.style.setProperty("--petal-size", size + "px");
        petal.style.setProperty("--petal-duration", duration);
        petal.style.setProperty("--petal-delay", delay);
        petal.style.setProperty("--petal-sway", sway);
        petal.style.setProperty("--petal-opacity", opacity);

        petalsWrap.appendChild(petal);
      }

      container.appendChild(petalsWrap);
    }

    document.body.prepend(container);

    document.addEventListener("visibilitychange", function onVisChange() {
      if (!container) return;
      container.classList.toggle("is-paused", document.hidden);
    });
  }

  global.TetFestiveBg = {
    init: init,
  };
})(window);

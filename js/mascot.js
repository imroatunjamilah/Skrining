/* ============================================================
   MESIN MASKOT "LUMI" — teman pendamping skrining
   ------------------------------------------------------------
   Maskot dibuat dari SVG murni sehingga ringan, tajam di semua
   resolusi, dan bisa dianimasikan lewat CSS + JS.

   State animasi yang tersedia:
   - idle     : bernapas, berkedip, mengapung pelan
   - wave     : melambaikan tangan (ajakan bermain)
   - bounce   : lompat kecil gembira
   - cheer    : kedua tangan ke atas + percikan bintang
   - talk     : mulut bergerak saat teks diketik di bubble
   - worried  : ekspresi khawatir (dipakai saat validasi gagal)
   - think    : merenung (menoleh ke atas)

   Cara pakai:
     const lumi = createMascot(document.querySelector("#slot"));
     lumi.setState("wave");
     lumi.say("Hai! Ayo main bareng aku!");
   ============================================================ */

(function () {
  "use strict";

  const REDUCED_MOTION = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE_POINTER = window.matchMedia &&
    window.matchMedia("(pointer: fine)").matches;

  let uidCounter = 0;
  const activeMascots = [];

  function svgTemplate(uid) {
    return '' +
'<svg class="m-svg" viewBox="0 -14 220 222" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' +
'  <defs>' +
'    <radialGradient id="mg-body-' + uid + '" gradientUnits="userSpaceOnUse" cx="86" cy="56" r="155">' +
'      <stop offset="0%" stop-color="#DAC7FF"/>' +
'      <stop offset="38%" stop-color="#B99CF9"/>' +
'      <stop offset="72%" stop-color="#9E78F0"/>' +
'      <stop offset="100%" stop-color="#7F4EE2"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-armL-' + uid + '" gradientUnits="userSpaceOnUse" cx="63" cy="106" r="55">' +
'      <stop offset="0%" stop-color="#BB9FF9"/>' +
'      <stop offset="48%" stop-color="#B090F6"/>' +
'      <stop offset="100%" stop-color="#A581F2"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-armR-' + uid + '" gradientUnits="userSpaceOnUse" cx="157" cy="106" r="55">' +
'      <stop offset="0%" stop-color="#AB89F4"/>' +
'      <stop offset="50%" stop-color="#9C76EF"/>' +
'      <stop offset="100%" stop-color="#8F65E8"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-ao-' + uid + '" gradientUnits="userSpaceOnUse" cx="110" cy="205" r="135">' +
'      <stop offset="0%" stop-color="#5E35C8" stop-opacity="0.3"/>' +
'      <stop offset="55%" stop-color="#5E35C8" stop-opacity="0.1"/>' +
'      <stop offset="100%" stop-color="#5E35C8" stop-opacity="0"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-belly-' + uid + '" cx="50%" cy="42%" r="60%">' +
'      <stop offset="0%" stop-color="#F0E9FD" stop-opacity="0.96"/>' +
'      <stop offset="70%" stop-color="#E7DBFC" stop-opacity="0.92"/>' +
'      <stop offset="100%" stop-color="#DCCBF9" stop-opacity="0"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-iris-' + uid + '" cx="42%" cy="30%" r="78%">' +
'      <stop offset="0%" stop-color="#A9BCFF"/>' +
'      <stop offset="45%" stop-color="#6E7FE8"/>' +
'      <stop offset="100%" stop-color="#3A3FA8"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-blush-' + uid + '" cx="50%" cy="50%" r="50%">' +
'      <stop offset="0%" stop-color="#FF9FB4" stop-opacity="0.9"/>' +
'      <stop offset="60%" stop-color="#FF9FB4" stop-opacity="0.45"/>' +
'      <stop offset="100%" stop-color="#FF9FB4" stop-opacity="0"/>' +
'    </radialGradient>' +
'    <linearGradient id="mg-leaf-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
'      <stop offset="0%" stop-color="#8CE8AE"/>' +
'      <stop offset="100%" stop-color="#3FBF77"/>' +
'    </linearGradient>' +
'    <filter id="mg-soft-' + uid + '" x="-60%" y="-60%" width="220%" height="220%">' +
'      <feGaussianBlur stdDeviation="6"/>' +
'    </filter>' +
'    <clipPath id="mg-mouthclip-' + uid + '">' +
'      <path d="M-13 14 Q 0 10 13 14 Q 12 20 8 25 Q 4 29 0 29 Q -4 29 -8 25 Q -12 20 -13 14 Z"/>' +
'    </clipPath>' +
'  </defs>' +
'  <g class="m-root">' +
'    <g class="m-body">' +
'      <path class="m-blob" d="M110 26 C 155 26 180 60 180 104 C 180 126 172 150 164 164 C 156 178 158 189.5 150 190 C 136 191.4 138 191.8 126 190 C 114 188.2 118 183.8 110 183 C 102 183.8 106 188.2 94 190 C 82 191.8 84 191.4 70 190 C 62 189.5 64 178 56 164 C 48 150 40 126 40 104 C 40 60 65 26 110 26 Z" fill="url(#mg-body-' + uid + ')"/>' +
'      <path d="M110 26 C 155 26 180 60 180 104 C 180 126 172 150 164 164 C 156 178 158 189.5 150 190 C 136 191.4 138 191.8 126 190 C 114 188.2 118 183.8 110 183 C 102 183.8 106 188.2 94 190 C 82 191.8 84 191.4 70 190 C 62 189.5 64 178 56 164 C 48 150 40 126 40 104 C 40 60 65 26 110 26 Z" fill="url(#mg-ao-' + uid + ')"/>' +
'      <ellipse class="m-belly" cx="110" cy="151" rx="34" ry="21" fill="url(#mg-belly-' + uid + ')"/>' +
'      <ellipse cx="166" cy="112" rx="11" ry="62" fill="#F1E8FF" opacity="0.32" filter="url(#mg-soft-' + uid + ')"/>' +
'      <ellipse cx="88" cy="52" rx="27" ry="15" fill="#FFFFFF" opacity="0.5" transform="rotate(-24 88 52)" filter="url(#mg-soft-' + uid + ')"/>' +
'      <circle cx="124" cy="44" r="5.5" fill="#FFFFFF" opacity="0.4" filter="url(#mg-soft-' + uid + ')"/>' +
'      <g class="m-arm m-arm-l">' +
'        <g class="m-arm-inner">' +
'          <path d="M63 106 C 52 112 42 122 35 135" stroke="url(#mg-armL-' + uid + ')" stroke-width="23" stroke-linecap="round" fill="none"/>' +
'        </g>' +
'      </g>' +
'      <g class="m-arm m-arm-r">' +
'        <g class="m-arm-inner">' +
'          <path d="M157 106 C 168 112 178 122 185 135" stroke="url(#mg-armR-' + uid + ')" stroke-width="23" stroke-linecap="round" fill="none"/>' +
'        </g>' +
'      </g>' +
'      <ellipse cx="87" cy="186.5" rx="6.5" ry="2.4" fill="#FFFFFF" opacity="0.14"/>' +
'      <ellipse cx="133" cy="186.5" rx="6.5" ry="2.4" fill="#FFFFFF" opacity="0.14"/>' +
'      <g class="m-head">' +
'        <path d="M108 28 C 106 19 110 11 120 6" stroke="#9B79EF" stroke-width="5.5" fill="none" stroke-linecap="round"/>' +
'        <g class="m-leaf">' +
'          <path d="M120 6 C 121.5 -3 131 -7.5 139.5 -3 C 137.5 5.5 128 10.5 120 6 Z" fill="url(#mg-leaf-' + uid + ')"/>' +
'          <path d="M123.5 4 C 128 1 133 -1.5 137.5 -2.6" stroke="#2FA36B" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
'        </g>' +
'        <g class="m-face" transform="translate(110,92)">' +
'          <path class="m-brow m-brow-l" d="M-35 -25 Q -24 -32.5 -12.5 -26.5" stroke="#6D4FC2" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.9"/>' +
'          <path class="m-brow m-brow-r" d="M12.5 -26.5 Q 24 -32.5 35 -25" stroke="#6D4FC2" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.9"/>' +
'          <g class="m-eyes">' +
'            <g class="m-eyes-open">' +
'              <g class="m-eye" transform="translate(-26,2)">' +
'                <ellipse class="m-eye-white" rx="15" ry="16" fill="#FFFFFF"/>' +
'                <circle class="m-iris" cy="1" r="10.8" fill="url(#mg-iris-' + uid + ')" stroke="#2C2E7A" stroke-width="1.5"/>' +
'                <circle class="m-pupil" cy="1.5" r="5.6" fill="#1D1B4E"/>' +
'                <circle class="m-shine" cx="-4" cy="-4" r="4.2" fill="#FFFFFF"/>' +
'                <circle class="m-shine2" cx="3.5" cy="5" r="1.9" fill="#FFFFFF" opacity="0.9"/>' +
'                <path class="m-glint" d="M6.5 -12.2 l1.05 2.75 2.75 1.05 -2.75 1.05 -1.05 2.75 -1.05 -2.75 -2.75 -1.05 2.75 -1.05 Z" fill="#FFFFFF" opacity="0.95"/>' +
'                <g class="m-lash" stroke="#2E1065" stroke-width="2.2" stroke-linecap="round">' +
'                  <path d="M-14.5 -8 L-21 -11"/>' +
'                  <path d="M-12.5 -13.5 L-18.5 -18.5"/>' +
'                  <path d="M-8.5 -17.5 L-12.5 -23"/>' +
'                </g>' +
'              </g>' +
'              <g class="m-eye" transform="translate(26,2)">' +
'                <ellipse class="m-eye-white" rx="15" ry="16" fill="#FFFFFF"/>' +
'                <circle class="m-iris" cy="1" r="10.8" fill="url(#mg-iris-' + uid + ')" stroke="#2C2E7A" stroke-width="1.5"/>' +
'                <circle class="m-pupil" cy="1.5" r="5.6" fill="#1D1B4E"/>' +
'                <circle class="m-shine" cx="-4" cy="-4" r="4.2" fill="#FFFFFF"/>' +
'                <circle class="m-shine2" cx="3.5" cy="5" r="1.9" fill="#FFFFFF" opacity="0.9"/>' +
'                <path class="m-glint" d="M6.5 -12.2 l1.05 2.75 2.75 1.05 -2.75 1.05 -1.05 2.75 -1.05 -2.75 -2.75 -1.05 2.75 -1.05 Z" fill="#FFFFFF" opacity="0.95"/>' +
'                <g class="m-lash" stroke="#2E1065" stroke-width="2.2" stroke-linecap="round">' +
'                  <path d="M14.5 -8 L21 -11"/>' +
'                  <path d="M12.5 -13.5 L18.5 -18.5"/>' +
'                  <path d="M8.5 -17.5 L12.5 -23"/>' +
'                </g>' +
'              </g>' +
'            </g>' +
'            <g class="m-eyes-closed">' +
'              <path d="M-35 3 Q -26 10 -17 3" stroke="#2E1065" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
'              <path d="M17 3 Q 26 10 35 3" stroke="#2E1065" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
'            </g>' +
'          </g>' +
'          <ellipse class="m-blush m-blush-l" cx="-44" cy="18" rx="11" ry="6.5" fill="url(#mg-blush-' + uid + ')"/>' +
'          <ellipse class="m-blush m-blush-r" cx="44" cy="18" rx="11" ry="6.5" fill="url(#mg-blush-' + uid + ')"/>' +
'          <g class="m-mouth m-mouth-open">' +
'            <path d="M-13 14 Q 0 10 13 14 Q 12 20 8 25 Q 4 29 0 29 Q -4 29 -8 25 Q -12 20 -13 14 Z" fill="#4A1259"/>' +
'            <ellipse cx="0" cy="24.5" rx="6.5" ry="4.2" fill="#F97C8E" clip-path="url(#mg-mouthclip-' + uid + ')"/>' +
'          </g>' +
'          <path class="m-mouth m-mouth-worried" d="M-9 23 Q -4.5 18.5 0 21.5 Q 4.5 24.5 9 20.5" stroke="#4A1259" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>' +
'        </g>' +
'      </g>' +
'      <g class="m-sparkles">' +
'        <path class="m-spark m-spark-1 m-tw" d="M12 26 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#FDE047"/>' +
'        <path class="m-spark m-spark-2" d="M206 44 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#F9A8D4"/>' +
'        <path class="m-spark m-spark-3 m-tw" d="M208 116 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#93C5FD"/>' +
'        <path class="m-spark m-spark-4" d="M10 120 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#A7F3D0"/>' +
'      </g>' +
'    </g>' +
'  </g>' +
'</svg>';
  }

  /* ---------- efek global: confetti ---------- */

  const FX_COLORS = ["#8B5CF6", "#A78BFA", "#F9A8D4", "#6EE7B7", "#FDE047", "#93C5FD", "#F472B6"];

  function ensureFxLayer() {
    let layer = document.getElementById("fx-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "fx-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    return layer;
  }

  function confetti(x, y, count) {
    if (REDUCED_MOTION) return;
    count = count || 22;
    const layer = ensureFxLayer();
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "fx-confetti";
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.setProperty("--dx", Math.round(Math.random() * 280 - 140) + "px");
      p.style.setProperty("--rot", Math.round(Math.random() * 720 - 360) + "deg");
      p.style.setProperty("--dur", Math.round(850 + Math.random() * 900) + "ms");
      p.style.setProperty("--delay", Math.round(Math.random() * 160) + "ms");
      p.style.background = FX_COLORS[i % FX_COLORS.length];
      const shape = i % 3;
      if (shape === 0) p.style.borderRadius = "50%";
      else if (shape === 1) p.style.clipPath = "polygon(50% 0, 100% 100%, 0 100%)";
      layer.appendChild(p);
      window.setTimeout(function () {
        if (p.parentNode) p.parentNode.removeChild(p);
      }, 2000);
    }
  }

  function celebration() {
    if (REDUCED_MOTION) return;
    const w = window.innerWidth;
    confetti(w * 0.18, window.innerHeight * 0.22, 26);
    window.setTimeout(function () { confetti(w * 0.5, window.innerHeight * 0.14, 30); }, 220);
    window.setTimeout(function () { confetti(w * 0.82, window.innerHeight * 0.24, 26); }, 440);
    window.setTimeout(function () { confetti(w * 0.35, window.innerHeight * 0.1, 22); }, 700);
    window.setTimeout(function () { confetti(w * 0.66, window.innerHeight * 0.12, 22); }, 950);
  }

  /* ---------- mesin maskot ---------- */

  function createMascot(container, opts) {
    opts = opts || {};
    if (!container) throw new Error("createMascot: container wajib ada");
    const uid = "m" + (++uidCounter);
    const name = opts.name || (window.SITE_CONFIG && window.SITE_CONFIG.namaMaskot) || "Lumi";

    const wrap = document.createElement("div");
    wrap.className = "mascot-wrap " + (opts.variant === "hero" ? "mascot-hero" : "mascot-companion");
    wrap.innerHTML =
      '<div class="m-bubble" role="status" aria-live="polite">' +
      '  <span class="m-bubble-name">' + name + "</span>" +
      '  <span class="m-bubble-text"></span>' +
      "</div>" +
      '<div class="mascot-stage">' + svgTemplate(uid) + "</div>";
    container.appendChild(wrap);

    const root = wrap.querySelector(".m-root");
    const svg = wrap.querySelector(".m-svg");
    const bubble = wrap.querySelector(".m-bubble");
    const bubbleText = wrap.querySelector(".m-bubble-text");
    const pupils = Array.prototype.slice.call(wrap.querySelectorAll(".m-pupil"));

    let state = "idle";
    let sayTimer = null;
    let typeTimer = null;
    let stateTimer = null;
    let bubbleHideTimer = null;

    function setState(next, ms) {
      if (stateTimer) { window.clearTimeout(stateTimer); stateTimer = null; }
      state = next;
      svg.classList.remove("is-wave", "is-welcome", "is-bounce", "is-cheer", "is-talk", "is-worried", "is-think", "is-tilt-l", "is-tilt-r");
      if (next !== "idle") svg.classList.add("is-" + next);
      if (ms && !REDUCED_MOTION) {
        stateTimer = window.setTimeout(function () { setState("idle"); }, ms);
      }
    }

    function stopTyping() {
      if (typeTimer) { window.clearInterval(typeTimer); typeTimer = null; }
      svg.classList.remove("is-talk");
    }

    function clearBubbleNow() {
      if (sayTimer) { window.clearTimeout(sayTimer); sayTimer = null; }
      stopTyping();
      if (bubbleHideTimer) { window.clearTimeout(bubbleHideTimer); bubbleHideTimer = null; }
      bubble.classList.remove("is-show");
    }

    /** Tampilkan bubble dengan efek mesin ketik; maskot ikut "bicara". */
    function say(text, opts2) {
      opts2 = opts2 || {};
      const hold = typeof opts2.hold === "number" ? opts2.hold : 3400;
      const speed = typeof opts2.speed === "number" ? opts2.speed : 20;
      clearBubbleNow();
      bubbleText.textContent = "";
      bubble.classList.add("is-show");
      if (REDUCED_MOTION) {
        bubbleText.textContent = text;
        sayTimer = window.setTimeout(clearBubbleNow, hold);
        return;
      }
      let i = 0;
      svg.classList.add("is-talk");
      typeTimer = window.setInterval(function () {
        i += 1;
        bubbleText.textContent = text.slice(0, i);
        if (i >= text.length) {
          stopTyping();
          sayTimer = window.setTimeout(clearBubbleNow, hold);
        }
      }, speed);
    }

    /* Reaksi cepat siap pakai */
    function wave(ms) { setState("wave", ms || 1500); }
    function welcome(ms) { setState("welcome", ms || 2600); }
    function bounce(ms) { setState("bounce", ms || 1000); }
    function cheer(ms) { setState("cheer", ms || 1800); }
    function worried(ms) { setState("worried", ms || 1600); }
    function think(ms) { setState("think", ms || 2400); }
    function idle() { setState("idle"); }

    /* Kedip mata alami: kelopak lengkung muncul sesaat, kadang kedip ganda */
    (function scheduleBlink() {
      window.setTimeout(function () {
        svg.classList.add("is-blink-now");
        window.setTimeout(function () { svg.classList.remove("is-blink-now"); }, 150);
        if (Math.random() < 0.28) {
          window.setTimeout(function () {
            svg.classList.add("is-blink-now");
            window.setTimeout(function () { svg.classList.remove("is-blink-now"); }, 140);
          }, 320);
        }
        scheduleBlink();
      }, 2600 + Math.random() * 3800);
    })();

    /* Sendeng kepala santai sesekali — hanya saat idle, arah acak */
    (function scheduleTilt() {
      window.setTimeout(function () {
        if (state === "idle" && !REDUCED_MOTION) {
          const c = Math.random() < 0.5 ? "is-tilt-l" : "is-tilt-r";
          svg.classList.add(c);
          window.setTimeout(function () { svg.classList.remove(c); }, 2100);
        }
        scheduleTilt();
      }, 6500 + Math.random() * 5000);
    })();

    /* Mata mengikuti kursor (hanya perangkat pointer presisi) */
    if (FINE_POINTER && !REDUCED_MOTION) {
      let raf = null;
      document.addEventListener("pointermove", function (e) {
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          raf = null;
          const rect = svg.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height * 0.42;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
          const px = (dx / dist) * 3.2;
          const py = (dy / dist) * 3.2;
          pupils.forEach(function (p) {
            p.style.transform = "translate(" + px + "px," + py + "px)";
          });
        });
      }, { passive: true });
    }

    activeMascots.push({ wrap: wrap, api: null });
    const api = {
      el: wrap,
      say: say,
      clearBubble: clearBubbleNow,
      setState: setState,
      wave: wave,
      welcome: welcome,
      bounce: bounce,
      cheer: cheer,
      worried: worried,
      think: think,
      idle: idle,
      name: name,
    };
    activeMascots[activeMascots.length - 1].api = api;
    return api;
  }

  window.MascotFX = {
    createMascot: createMascot,
    confetti: confetti,
    celebration: celebration,
    reducedMotion: REDUCED_MOTION,
  };
})();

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
'<svg class="m-svg" viewBox="0 -14 220 214" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' +
'  <defs>' +
'    <radialGradient id="mg-body-' + uid + '" cx="40%" cy="26%" r="85%">' +
'      <stop offset="0%" stop-color="#CBB9FB"/>' +
'      <stop offset="45%" stop-color="#9C79F0"/>' +
'      <stop offset="100%" stop-color="#6D28D9"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-iris-' + uid + '" cx="35%" cy="30%" r="80%">' +
'      <stop offset="0%" stop-color="#B7C6FF"/>' +
'      <stop offset="40%" stop-color="#7285F5"/>' +
'      <stop offset="100%" stop-color="#3D35B1"/>' +
'    </radialGradient>' +
'    <radialGradient id="mg-blush-' + uid + '" cx="50%" cy="50%" r="50%">' +
'      <stop offset="0%" stop-color="#FBA3C0" stop-opacity="1"/>' +
'      <stop offset="55%" stop-color="#FBA3C0" stop-opacity="0.55"/>' +
'      <stop offset="100%" stop-color="#FBA3C0" stop-opacity="0"/>' +
'    </radialGradient>' +
'  </defs>' +
'  <ellipse class="m-shadow" cx="110" cy="193" rx="52" ry="7.5" fill="#3B0764" opacity="0.14"/>' +
'  <g class="m-root">' +
'    <g class="m-body">' +
'      <g class="m-arm m-arm-l" transform="translate(57,102)">' +
'        <g class="m-arm-inner">' +
'          <path d="M0 0 C -9 -12 -19 -25 -27 -36" stroke="url(#mg-body-' + uid + ')" stroke-width="15" stroke-linecap="round" fill="none"/>' +
'          <g transform="translate(-27,-40)">' +
'            <circle cx="0" cy="-2" r="7.5" fill="url(#mg-body-' + uid + ')"/>' +
'            <g stroke="#B49BF7" stroke-width="4.2" stroke-linecap="round">' +
'              <path d="M-3.4 -6.9 L-6.9 -11.8"/>' +
'              <path d="M-1.2 -7.9 L-2.5 -13.7"/>' +
'              <path d="M1.1 -7.9 L2.3 -13.8"/>' +
'              <path d="M3.4 -7 L6.7 -12"/>' +
'              <path d="M5 2 L9.5 0"/>' +
'            </g>' +
'          </g>' +
'        </g>' +
'      </g>' +
'      <g class="m-arm m-arm-r" transform="translate(163,102)">' +
'        <g class="m-arm-inner">' +
'          <path d="M0 0 C 9 9 17 19 21 30" stroke="url(#mg-body-' + uid + ')" stroke-width="15" stroke-linecap="round" fill="none"/>' +
'          <g transform="translate(21,32)">' +
'            <ellipse cx="3" cy="-10" rx="3.8" ry="8" fill="#B49BF7"/>' +
'            <circle cx="1" cy="2" r="8" fill="url(#mg-body-' + uid + ')"/>' +
'          </g>' +
'        </g>' +
'      </g>' +
'      <path class="m-blob" d="M110 26 C 152 26 177 58 177 100 C 177 148 149 184 110 184 C 71 184 43 148 43 100 C 43 58 68 26 110 26 Z" fill="url(#mg-body-' + uid + ')"/>' +
'      <ellipse class="m-belly" cx="110" cy="150" rx="33" ry="19" fill="#E7DDFE" opacity="0.7"/>' +
'      <path d="M99 170 C 97 178 96 183 95 188" stroke="#8B5CF6" stroke-width="13" stroke-linecap="round" fill="none"/>' +
'      <path d="M121 170 C 123 178 124 183 125 188" stroke="#8B5CF6" stroke-width="13" stroke-linecap="round" fill="none"/>' +
'      <ellipse cx="91" cy="190" rx="11.5" ry="6.8" fill="#6D28D9"/>' +
'      <ellipse cx="129" cy="190" rx="11.5" ry="6.8" fill="#6D28D9"/>' +
'      <path class="m-antenna" d="M112 27 C 112 15 117 8 127 4" stroke="#6D28D9" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
'      <g class="m-leaf">' +
'        <path d="M124 5 C 125 -6 136 -10 148 -5 C 145 5 134 10 124 5 Z" fill="#7ED09A"/>' +
'        <path d="M128 3 C 133 0 139 -2 145 -3.5" stroke="#3FA45C" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
'      </g>' +
'      <g class="m-face" transform="translate(110,94)">' +
'        <path class="m-brow m-brow-l" d="M-36 -23 Q -23 -30 -10 -24" stroke="#4C3A8C" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.92"/>' +
'        <path class="m-brow m-brow-r" d="M10 -24 Q 23 -30 36 -23" stroke="#4C3A8C" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.92"/>' +
'        <g class="m-eyes">' +
'          <g class="m-eye" transform="translate(-23,0)">' +
'            <circle class="m-eye-white" r="14" fill="#FFFFFF"/>' +
'            <circle class="m-iris" r="10.5" fill="url(#mg-iris-' + uid + ')"/>' +
'            <circle class="m-pupil" r="6" fill="#1E1B4B"/>' +
'            <circle class="m-shine" cx="-4" cy="-5" r="4" fill="#FFFFFF"/>' +
'            <circle class="m-shine2" cx="3.5" cy="4" r="1.8" fill="#FFFFFF" opacity="0.85"/>' +
'            <g class="m-lash" stroke="#2E1065" stroke-width="2" stroke-linecap="round">' +
'              <path d="M-13.5 -3.6 L-19.3 -5.2"/>' +
'              <path d="M-11.5 -8 L-16.4 -11.5"/>' +
'              <path d="M-8 -11.5 L-11.2 -16"/>' +
'            </g>' +
'          </g>' +
'          <g class="m-eye" transform="translate(23,0)">' +
'            <circle class="m-eye-white" r="14" fill="#FFFFFF"/>' +
'            <circle class="m-iris" r="10.5" fill="url(#mg-iris-' + uid + ')"/>' +
'            <circle class="m-pupil" r="6" fill="#1E1B4B"/>' +
'            <circle class="m-shine" cx="-4" cy="-5" r="4" fill="#FFFFFF"/>' +
'            <circle class="m-shine2" cx="3.5" cy="4" r="1.8" fill="#FFFFFF" opacity="0.85"/>' +
'            <g class="m-lash" stroke="#2E1065" stroke-width="2" stroke-linecap="round">' +
'              <path d="M13.5 -3.6 L19.3 -5.2"/>' +
'              <path d="M11.5 -8 L16.4 -11.5"/>' +
'              <path d="M8 -11.5 L11.2 -16"/>' +
'            </g>' +
'          </g>' +
'        </g>' +
'        <ellipse class="m-blush m-blush-l" cx="-41" cy="13" rx="10" ry="6" fill="url(#mg-blush-' + uid + ')"/>' +
'        <ellipse class="m-blush m-blush-r" cx="41" cy="13" rx="10" ry="6" fill="url(#mg-blush-' + uid + ')"/>' +
'        <g class="m-mouth m-mouth-open">' +
'          <path d="M-15 12 Q 0 8 15 12 Q 14 28 0 31.5 Q -14 28 -15 12 Z" fill="#2E1065"/>' +
'          <ellipse cx="0" cy="26.5" rx="8.5" ry="4.4" fill="#F0705F"/>' +
'        </g>' +
'        <path class="m-mouth m-mouth-worried" d="M -9 22 Q 0 15 9 22" stroke="#2E1065" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>' +
'      </g>' +
'      <g class="m-sparkles">' +
'        <path class="m-spark m-spark-1" d="M14 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#FDE047"/>' +
'        <path class="m-spark m-spark-2" d="M204 50 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#F9A8D4"/>' +
'        <path class="m-spark m-spark-3" d="M206 112 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#93C5FD"/>' +
'        <path class="m-spark m-spark-4" d="M12 118 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#A7F3D0"/>' +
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
      svg.classList.remove("is-wave", "is-bounce", "is-cheer", "is-talk", "is-worried", "is-think");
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
    function bounce(ms) { setState("bounce", ms || 1000); }
    function cheer(ms) { setState("cheer", ms || 1800); }
    function worried(ms) { setState("worried", ms || 1600); }
    function think(ms) { setState("think", ms || 2400); }
    function idle() { setState("idle"); }

    /* Kedip mata acak (lapisan kedua di atas animasi CSS) */
    (function scheduleBlink() {
      window.setTimeout(function () {
        svg.classList.add("is-blink-now");
        window.setTimeout(function () { svg.classList.remove("is-blink-now"); }, 160);
        scheduleBlink();
      }, 2400 + Math.random() * 3600);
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

/* =========================================================
   Lampy w hero
   - klik / tap / Enter / Spacja: włącza i wyłącza światło
     (poświata soczewki + wiązka), krótkie wychylenie lampy
   - mysz: lampy lekko podążają za kursorem (paralaksa + obrót),
     każda z inną głębią (data-depth); wygładzanie w requestAnimationFrame,
     pętla działa tylko, gdy lampy są w ruchu
   - amplituda (±5 px, ±1.2°) mieści się w zapasie scale(1.03) nakładek,
     więc lampy wtopione w tło nie wychodzą spod spodu
   - prefers-reduced-motion: bez wychylania, światło działa
   ========================================================= */
(function () {
  "use strict";

  var hero = document.querySelector("[data-slider]");
  var lampsRoot = document.querySelector("[data-lamps]");
  if (!hero || !lampsRoot) return;

  var MAX_SHIFT_X = 5;   // px
  var MAX_SHIFT_Y = 4;   // px
  var MAX_ROTATE = 1.2;  // deg
  var EASE = 0.08;       // wygładzanie (0–1) na klatkę

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var lamps = Array.prototype.map.call(lampsRoot.querySelectorAll("[data-lamp]"), function (btn) {
    return {
      btn: btn,
      sway: btn.querySelector("[data-lamp-sway]"),
      beam: lampsRoot.querySelector('[data-beam="' + btn.getAttribute("data-lamp") + '"]'),
      depth: parseFloat(btn.getAttribute("data-depth")) || 1,
      x: 0, y: 0, r: 0
    };
  });

  /* ---------- Światło ---------- */
  lamps.forEach(function (lamp) {
    lamp.btn.addEventListener("click", function () {
      var on = lamp.btn.getAttribute("aria-pressed") !== "true";
      lamp.btn.setAttribute("aria-pressed", String(on));
      lamp.btn.classList.toggle("is-on", on);
      if (lamp.beam) lamp.beam.classList.toggle("is-on", on);

      // Restart animacji wychylenia
      lamp.btn.classList.remove("is-swinging");
      void lamp.btn.offsetWidth;
      lamp.btn.classList.add("is-swinging");
    });

    lamp.btn.addEventListener("animationend", function () {
      lamp.btn.classList.remove("is-swinging");
    });
  });

  /* ---------- Wychylanie za kursorem ---------- */
  var targetX = 0;
  var targetY = 0;
  var rafId = 0;

  function frame() {
    var moving = false;

    lamps.forEach(function (lamp) {
      var tx = targetX * MAX_SHIFT_X * lamp.depth;
      var ty = targetY * MAX_SHIFT_Y * lamp.depth;
      var tr = targetX * MAX_ROTATE * lamp.depth;

      lamp.x += (tx - lamp.x) * EASE;
      lamp.y += (ty - lamp.y) * EASE;
      lamp.r += (tr - lamp.r) * EASE;

      if (Math.abs(tx - lamp.x) > 0.01 || Math.abs(ty - lamp.y) > 0.01 || Math.abs(tr - lamp.r) > 0.001) {
        moving = true;
      }

      lamp.sway.style.transform =
        "translate3d(" + lamp.x.toFixed(2) + "px," + lamp.y.toFixed(2) + "px,0) rotate(" + lamp.r.toFixed(3) + "deg)";
    });

    rafId = moving ? requestAnimationFrame(frame) : 0;
  }

  function kick() {
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || reducedMotion.matches) return;
    var rect = hero.getBoundingClientRect();
    // -1 … 1 względem środka hero
    targetX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    targetY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    kick();
  });

  hero.addEventListener("pointerleave", function () {
    targetX = 0;
    targetY = 0;
    kick();
  });

  function onMotionChange() {
    if (reducedMotion.matches) {
      targetX = 0;
      targetY = 0;
      lamps.forEach(function (lamp) {
        lamp.x = lamp.y = lamp.r = 0;
        lamp.sway.style.transform = "";
      });
    }
  }
  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", onMotionChange);
  else if (reducedMotion.addListener) reducedMotion.addListener(onMotionChange);
})();

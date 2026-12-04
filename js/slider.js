/* =========================================================
   Slider hero – bez bibliotek.
   - autoplay 3 s: zmianę slajdu wyzwala animationend paska progressu,
     więc pauza = animation-play-state: paused (pasek i timer zawsze zgodne)
   - pauza: hover nad treścią/kontrolkami, fokus w hero, hero poza ekranem,
     ukryta karta
   - klawiatura ←/→ (fokus w hero), swipe (touch/pen), klikalne segmenty
   - prefers-reduced-motion: brak autoplay
   ========================================================= */
(function () {
  "use strict";

  var root = document.querySelector("[data-slider]");
  if (!root) return;

  /* Obrazy spoza pierwszego kadru (slajd 2, nakładki lamp – piksel w piksel
     takie jak tło) dostają placeholder 1×1, a właściwe pliki ładują się po
     zdarzeniu load, żeby nie zabierały pasma obrazowi LCP. */
  function loadDeferred() {
    var imgs = root.querySelectorAll("img[data-defer-src]");
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.dataset.deferSrcset) img.srcset = img.dataset.deferSrcset;
      img.src = img.dataset.deferSrc;
      img.removeAttribute("data-defer-src");
      img.removeAttribute("data-defer-srcset");
    }
  }

  if (document.readyState === "complete") {
    loadDeferred();
  } else {
    window.addEventListener("load", loadDeferred);
  }

  var slides = root.querySelectorAll("[data-slide]");
  var dots = root.querySelectorAll("[data-slide-to]");
  var live = root.querySelector("[data-slides]");
  var prevBtn = root.querySelector("[data-slider-prev]");
  var nextBtn = root.querySelector("[data-slider-next]");
  var pauseBtn = root.querySelector("[data-slider-pause]");
  var count = slides.length;
  if (count < 2) return;

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var current = 0;
  var pauseReasons = {};

  /* ---------- Stan slajdów ---------- */
  function render() {
    Array.prototype.forEach.call(slides, function (slide, i) {
      var active = i === current;
      slide.classList.toggle("is-active", active);
      if (active) {
        slide.removeAttribute("aria-hidden");
        slide.removeAttribute("inert");
      } else {
        slide.setAttribute("aria-hidden", "true");
        slide.setAttribute("inert", "");
      }
    });

    Array.prototype.forEach.call(dots, function (dot, i) {
      dot.classList.toggle("is-current", i === current);
      dot.classList.toggle("is-done", i < current);
      if (i === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    restartProgress();
  }

  // Restart animacji paska: zdjęcie klasy, reflow, ponowne dodanie
  function restartProgress() {
    root.classList.remove("is-autoplay");
    if (reducedMotion.matches) return;
    void root.offsetWidth;
    root.classList.add("is-autoplay");
  }

  function goTo(index, byUser) {
    current = (index + count) % count;
    // Czytnik ogłasza zmianę tylko, gdy wywołał ją użytkownik
    live.setAttribute("aria-live", byUser ? "polite" : "off");
    render();
  }

  function next(byUser) {
    goTo(current + 1, byUser);
  }

  function prev(byUser) {
    goTo(current - 1, byUser);
  }

  /* ---------- Pauza ---------- */
  function setPaused(reason, on) {
    if (on) pauseReasons[reason] = true;
    else delete pauseReasons[reason];
    root.classList.toggle("is-paused", Object.keys(pauseReasons).length > 0);
  }

  root.addEventListener("animationend", function (e) {
    if (e.animationName === "hero-progress") next(false);
  });

  // Hover tylko nad treścią i kontrolkami – hero zajmuje cały ekran,
  // więc pauza na hover całej sekcji praktycznie wyłączałaby autoplay
  var hoverZones = root.querySelectorAll(
    ".hero__copy, .hero__cta, .hero__arrow, .hero__controls, .hero__badge, .lamp"
  );
  Array.prototype.forEach.call(hoverZones, function (el) {
    el.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "mouse") setPaused("hover", true);
    });
    el.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") setPaused("hover", false);
    });
  });

  // Tylko fokus z klawiatury – klik myszą w strzałkę też daje fokus,
  // a nie powinien zatrzymywać autoplay na stałe
  root.addEventListener("focusin", function (e) {
    var visible = true;
    try {
      visible = e.target.matches(":focus-visible");
    } catch (err) { /* stare przeglądarki bez :focus-visible */ }
    setPaused("focus", visible);
  });
  root.addEventListener("focusout", function (e) {
    if (!root.contains(e.relatedTarget)) setPaused("focus", false);
  });

  document.addEventListener("visibilitychange", function () {
    setPaused("hidden", document.hidden);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      setPaused("offscreen", !entries[0].isIntersecting);
    }, { threshold: 0.25 }).observe(root);
  }

  /* ---------- Sterowanie ---------- */
  prevBtn.addEventListener("click", function () {
    prev(true);
  });
  nextBtn.addEventListener("click", function () {
    next(true);
  });

  Array.prototype.forEach.call(dots, function (dot) {
    dot.addEventListener("click", function () {
      goTo(Number(dot.getAttribute("data-slide-to")), true);
    });
  });

  root.addEventListener("keydown", function (e) {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev(true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next(true);
    }
  });

  // Swipe: tylko dotyk/pióro, poziomy ruch > 50 px i większy niż pionowy
  var startX = null;
  var startY = 0;
  root.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    startX = e.clientX;
    startY = e.clientY;
  });
  root.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(true);
      else prev(true);
    }
  });
  root.addEventListener("pointercancel", function () {
    startX = null;
  });

  // Przycisk pauzy (WCAG 2.2.2) – pauza użytkownika trwa do ponownego kliknięcia
  function setUserPaused(on) {
    setPaused("user", on);
    root.classList.toggle("is-user-paused", on);
    pauseBtn.setAttribute(
      "aria-label",
      on ? "Wznów automatyczne przewijanie" : "Wstrzymaj automatyczne przewijanie"
    );
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      setUserPaused(!pauseReasons.user);
    });
  }

  // Bez autoplay (reduced motion) przycisk pauzy nie ma czego zatrzymywać
  function syncPauseButton() {
    if (pauseBtn) pauseBtn.hidden = reducedMotion.matches;
  }

  function onMotionChange() {
    syncPauseButton();
    restartProgress();
  }
  syncPauseButton();
  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", onMotionChange);
  else if (reducedMotion.addListener) reducedMotion.addListener(onMotionChange);

  render();
})();

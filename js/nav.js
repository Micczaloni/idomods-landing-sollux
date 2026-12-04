/* =========================================================
   Navbar: menu mobilne (off-canvas) + wyszukiwarka bez logiki.
   Klasyczny skrypt (defer) – działa także z file://.
   ========================================================= */
(function () {
  "use strict";

  var DESKTOP_QUERY = "(min-width: 1280px)";

  var header = document.querySelector("[data-header]");
  var panel = document.querySelector("[data-menu-panel]");
  var openBtn = document.querySelector("[data-menu-open]");
  var backdrop = header && header.querySelector(".menu-backdrop");
  if (!header || !panel || !openBtn) return;

  var closeTriggers = header.querySelectorAll("[data-menu-close]");
  var desktop = window.matchMedia(DESKTOP_QUERY);
  var isOpen = false;

  function focusables() {
    return Array.prototype.filter.call(
      panel.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])"),
      function (el) {
        return el.offsetParent !== null; // tylko widoczne
      }
    );
  }

  // Semantyka dialogu tylko na czas otwarcia (mobile/tablet).
  // Na desktopie panel ma display: contents i nie może być dialogiem.
  function setDialogSemantics(on) {
    if (on) {
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute("aria-label", "Menu");
    } else {
      panel.removeAttribute("role");
      panel.removeAttribute("aria-modal");
      panel.removeAttribute("aria-label");
    }
  }

  function setOpen(open) {
    if (open === isOpen) return;
    isOpen = open;

    setDialogSemantics(open);
    panel.classList.toggle("is-open", open);
    header.classList.toggle("is-menu-open", open);
    if (backdrop) backdrop.classList.toggle("is-visible", open);
    document.body.classList.toggle("is-menu-locked", open);

    openBtn.setAttribute("aria-expanded", String(open));
    openBtn.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");

    if (open) {
      var first = panel.querySelector("[data-menu-close]");
      if (first) first.focus();
    } else {
      openBtn.focus();
    }
  }

  openBtn.addEventListener("click", function () {
    setOpen(true);
  });

  Array.prototype.forEach.call(closeTriggers, function (el) {
    el.addEventListener("click", function () {
      setOpen(false);
    });
  });

  // Klik w link w panelu zamyka menu (linki to na razie "#")
  panel.addEventListener("click", function (e) {
    if (isOpen && e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }

    // Prosta pułapka fokusu w otwartym panelu
    if (e.key === "Tab") {
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Po przejściu na desktop panel przestaje być off-canvasem
  function onBreakpoint(e) {
    if (e.matches && isOpen) {
      isOpen = false;
      setDialogSemantics(false);
      panel.classList.remove("is-open");
      header.classList.remove("is-menu-open");
      if (backdrop) backdrop.classList.remove("is-visible");
      document.body.classList.remove("is-menu-locked");
      openBtn.setAttribute("aria-expanded", "false");
      openBtn.setAttribute("aria-label", "Otwórz menu");
    }
  }

  if (desktop.addEventListener) {
    desktop.addEventListener("change", onBreakpoint);
  } else if (desktop.addListener) {
    desktop.addListener(onBreakpoint);
  }

  // Wyszukiwarka nie ma backendu – blokujemy przeładowanie strony
  Array.prototype.forEach.call(document.querySelectorAll("[data-search]"), function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  });
})();

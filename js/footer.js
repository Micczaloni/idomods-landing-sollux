/* =========================================================
   Stopka – progressive enhancement akordeonu
   Bez JS: < 768 akordeon <details>, od 768 CSS odsłania treść
   (::details-content). Z JS od 768 kolumny dostają atrybut open,
   więc stan dostępności zgadza się z tym, co widać („rozwinięte”),
   a nagłówek kolumny przestaje być przyciskiem w kolejności Tab.
   ========================================================= */
(function () {
  'use strict';

  var cols = document.querySelectorAll('.footer-col');
  if (!cols.length || !window.matchMedia) return;
  var wide = window.matchMedia('(min-width: 768px)');

  function apply() {
    for (var i = 0; i < cols.length; i++) {
      var summary = cols[i].querySelector('summary');
      cols[i].open = wide.matches;
      if (wide.matches) {
        summary.setAttribute('tabindex', '-1');
      } else {
        summary.removeAttribute('tabindex');
      }
    }
  }

  // na szerokim ekranie kolumna nie daje się zwinąć (np. klawiaturą)
  for (var i = 0; i < cols.length; i++) {
    cols[i].addEventListener('toggle', function (e) {
      if (wide.matches && !e.currentTarget.open) e.currentTarget.open = true;
    });
  }

  apply();
  if (wide.addEventListener) {
    wide.addEventListener('change', apply);
  } else if (wide.addListener) {
    wide.addListener(apply);
  }
})();

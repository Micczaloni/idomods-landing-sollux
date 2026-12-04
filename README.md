# SOLLUX – landing page (zadanie rekrutacyjne IdoMods)

Landing page zakodowany na podstawie projektu z Figmy, w czystym HTML, CSS i JavaScript. Nie ma builda ani zależności.

> Projekt w trakcie realizacji. README zostanie uzupełnione na końcu (wyniki Lighthouse, opis interakcji).

## Uruchomienie

Wymagana jest tylko przeglądarka.

**Opcja 1: bez serwera.** Otwórz plik `index.html` dwuklikiem. Strona działa z `file://`, bo skrypty są zwykłymi `<script defer>` (bez modułów ES), a fonty leżą w podkatalogu projektu.

**Opcja 2: lokalny serwer**, jeśli wolisz `http://`. Wystarczy jedno z poniższych:

```bash
npx serve .
# albo
python -m http.server 8000
```

Potem otwórz adres podany w konsoli (np. `http://localhost:8000`).

## Struktura

```
index.html
css/
  variables.css   tokeny: kolory, typografia, odstępy, promienie, czasy animacji
  base.css        @font-face, reset, dostępność, przyciski
  header.css      navbar, hover-stan biały, panel menu mobilnego
  hero.css        hero: scena 16:9 (tło + lampy), slajdy, progress, badge
js/               zwykłe skrypty z defer, bez modułów ES (działają z file://)
  nav.js          menu mobilne: otwieranie/zamykanie, Esc, pułapka fokusu
  slider.js       slider hero: autoplay, pauza, klawiatura, swipe, segmenty
assets/
  fonts/          Red Hat Display 500/700 (woff2, latin + latin-ext) + OFL.txt
  icons/          ikony i logotypy SVG wyeksportowane z Figmy
  img/            zdjęcia (JPG) i grafiki z przezroczystością (PNG)
```

## Uwagi do realizacji

- **RWD to moja interpretacja.** Makieta zawiera tylko widok desktop 1920 px. Widoki 375 / 768 / 1024 / 1280+ są zaprojektowane samodzielnie (mobile-first), z zachowaniem hierarchii i odstępów z desktopu.
- **Menu rozwijane** (Lampy, Kolory, Pomieszczenia) nie są zaprojektowane w Figmie. Są zwykłymi linkami, a strzałka jest tylko dekoracją.
- Linki bez docelowych adresów mają `href="#"`.
- **Navbar:** poniżej 1280 px linki i wyszukiwarka (na mobile) są w panelu off-canvas pod hamburgerem. Od 1280 px linki wracają do paska, a od 1600 px odstępy i etykieta „Stwórz swoją lampę” są jak w Figmie. Ikony headera są w inline'owym sprite SVG (`<symbol>` + `<use>`), żeby dziedziczyły `currentColor` przy zmianie koloru na hover.
- **Slider hero:** ma 2 slajdy (lampy na skale i wnętrze). Tekst i CTA są wspólne (jedno `h1`), a crossfade dotyczy tylko tła. Kolejny slajd włącza `animationend` paska progressu, więc pauza (hover nad treścią i kontrolkami, fokus z klawiatury, hero poza ekranem) zatrzymuje jednocześnie pasek i zmianę slajdu. Przy `prefers-reduced-motion` autoplay jest wyłączony.
- **Lampy w hero** leżą razem z tłem w jednej scenie 16:9. Scena skaluje się jak `cover` (jednostki container query `cqw` i `cqh`), a lampy są pozycjonowane w % według wycinków z Figmy, więc przy dowolnych proporcjach ekranu trafiają w tło.

## Assety i licencje

- **Font:** Red Hat Display, licencja SIL Open Font License 1.1 (`assets/fonts/OFL.txt`). Pliki woff2 pochodzą z google-webfonts-helper (gwfh.mranftl.com, czyli pliki Google Fonts). Licencja pochodzi z oficjalnego repozytorium [RedHatOfficial/RedHatFont](https://github.com/RedHatOfficial/RedHatFont).
- **Grafiki i ikony** zostały wyeksportowane z udostępnionego projektu Figma. Zdjęcia hero i kafelka THORO zostały jednorazowo przeskalowane i zapisane jako JPG (hero w wersjach 960 i 1920 px dla `srcset`).

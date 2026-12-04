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
  values.css      value props (5 korzyści)
  tiles.css       kafelki: siatka 648/936, mockupy, hover
  shader.css      sekcja shader: gradient zastępczy, canvas, treść
  footer.css      stopka: akordeon na mobile, kolumny, płatności, nagrody, sklepy
js/               zwykłe skrypty z defer, bez modułów ES (działają z file://)
  nav.js          menu mobilne: otwieranie/zamykanie, Esc, pułapka fokusu
  slider.js       slider hero: autoplay, pauza, klawiatura, swipe, segmenty
  lamps.js        lampy w hero: włączanie światła, wychylenie za kursorem
  shader.js       animacja WebGL w sekcji shader (proceduralna, bez tekstur)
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
- **Przycisk pauzy slidera to świadome odstępstwo od Figmy.** Autoplay rusza się dłużej niż 5 s, więc WCAG 2.2.2 wymaga mechanizmu zatrzymania. Pauza na hover i fokus tego nie spełnia, dlatego obok progressu jest przycisk pauza/play w stylu strzałek. Przy `prefers-reduced-motion` przycisk jest ukryty, bo autoplay i tak jest wyłączony.
- **Przyciemnienie pod tekstem hero to świadome odstępstwo od Figmy.** Biały tekst na jasnych fragmentach zdjęć nie spełniał WCAG. Pod tekstem jest teraz miękki `radial-gradient` (maks. 50% czerni). Pomiar objął piksele tła w prostokątach linii tekstu. W tabeli jest najgorszy piksel (min), a w nawiasie 5. percentyl:

  | widok | eyebrow 16 px (wymagane 4,5:1) przed → po | h1 (duży tekst, wymagane 3:1) przed → po |
  |---|---|---|
  | 1920, slajd 1 | 2,65 (2,68) → **5,76** (5,99) | 1,49 (2,18) → **4,38** (5,58) |
  | 1920, slajd 2 | 4,36 (4,83) → **8,91** (9,46) | 1,39 (5,38) → **3,89** (10,29) |
  | 1366, slajd 1 | 2,71 (2,78) → **6,11** (6,32) | 1,54 (2,16) → **4,61** (5,53) |
  | 1366, slajd 2 | 1,73 (4,67) → **4,72** (9,12) | 1,66 (3,85) → **4,88** (8,28) |
  | 768, slajd 1 | 2,20 (2,55) → **5,64** (6,29) | 1,48 (2,13) → **4,53** (5,53) |
  | 768, slajd 2 | 2,43 (2,75) → **6,24** (6,74) | 1,85 (2,48) → **4,65** (6,17) |
  | 375, slajd 1 | 16,32 → **17,56** | 16,32 → **17,56** |
  | 375, slajd 2 | 1,76 (5,24) → **5,14** (10,20) | 2,18 (2,32) → **5,59** (5,96) |

- **Hero na mobile (< 768 px).** Przy `cover` na pionowym ekranie widać tylko środkową lampę. Dlatego scena ma tam 160vw szerokości i jest przyklejona do góry. To największa szerokość, przy której cała grupa lamp mieści się na ekranie. Pod sceną tło przechodzi w kolor skały, a tekst leży na ciemnym tle.
- **Obrazy hero** mają warianty 960, 1440 i 1920 px. `sizes` odpowiada rzeczywistej szerokości sceny (160vw na mobile, przy ekranach węższych niż 16:9 wysokość · 16/9), a wybór wariantu zostaje przeglądarce.
- **Lampy w hero** leżą razem z tłem w jednej scenie 16:9. Scena skaluje się jak `cover` (jednostki container query `cqw` i `cqh`), a lampy są pozycjonowane w % według wycinków z Figmy, więc przy dowolnych proporcjach ekranu trafiają w tło.
- **Animacja lamp** (komentarz „pokaż kreatywność”):
  - Klik, tap albo Enter/Spacja włącza światło: zapala się soczewka i pada ciepła wiązka (`mix-blend-mode: screen`) na tło i skałę. Przy kliknięciu lampa krótko się wychyla.
  - Lampy lekko podążają za kursorem, każda z inną głębią. Wygładzanie działa w `requestAnimationFrame`, a pętla chodzi tylko wtedy, gdy lampy są w ruchu.
  - Lampy z Figmy są wtopione w zdjęcie tła, a w projekcie nie ma tła bez nich. Nakładki mają więc stałe `scale(1.03)`, a ruch (do ±5 px i ±1,2°) mieści się w tym zapasie. Dzięki temu lampy z tła nie wyglądają spod spodu, co sprawdziłem na zrzutach przy skrajnym wychyleniu.
  - Lampy to przyciski z `aria-pressed`. Przy `prefers-reduced-motion` nie ma wychylania, a światło nadal działa. Najechanie na lampę wstrzymuje autoplay.
- **Kafelki:** od 1280 px układ jest jak w Figmie (siatka `648fr 272fr 648fr`, rzędy 648 | 936 i 936 | 648, wysokość proporcjonalna do kontenera). Poniżej 1280 px mockup jest nad tekstem: 1 kolumna, a od 768 px 2 kolumny. Przy 2 kolumnach układ z Figmy dawałby kafelki za niskie na tytuł i przycisk. Mockupy są pozycjonowane w % boksu o proporcjach kafelka z Figmy. Hover (powiększenie obrazu i szary przycisk) działa tylko przy `(hover: hover)`, a ten sam stan daje fokus z klawiatury. Cały kafelek jest klikalny przez rozciągnięty link CTA.
- **Sekcja shader** („Twoje wnętrze zasługuje na wyjątkowe światło”). W Figmie jest tylko raster, więc treść została z niego odczytana, a animacja odtwarza jego wygląd: ciemna góra `#111111` i ukośne złote pasy u dołu.
  - Animacja to czysty WebGL bez bibliotek. Fragment shader liczy fale proceduralnie (bez tekstur), bo tekstura z pliku przy `file://` byłaby zasobem cross-origin, a Chrome by jej nie wczytał.
  - Pętla trwa 24 s i nie ma cięcia. Czas trafia do shadera tylko jako faza 2π·t/24 s, a każda funkcja czasu używa całkowitej wielokrotności tej fazy, więc koniec pętli pokrywa się z początkiem.
  - Wydajność:
    - render tylko wtedy, gdy sekcja jest na ekranie (`IntersectionObserver`) i karta jest widoczna (`visibilitychange`);
    - WebGL startuje dopiero przy pierwszym pokazaniu sekcji;
    - `devicePixelRatio` jest ograniczony do 1,5, a precyzja to `mediump`;
    - po przerwie animacja rusza od miejsca zatrzymania, bez skoku.
  - Rezerwa: tło sekcji to zawsze gradient CSS zbliżony do rastra, a canvas pojawia się nad nim dopiero po udanym starcie WebGL. Przy braku WebGL, przy `prefers-reduced-motion` i po utracie kontekstu (`webglcontextlost`) widać sam gradient. Po `webglcontextrestored` animacja startuje ponownie.
  - **Przyciemnienie pod tekstem** (miękki `radial-gradient`, maks. 60% `#111`) to świadome odstępstwo, jak w hero. Bez niego jasne pasy przechodziły pod podpis 16 px i na węższych ekranach kontrast spadał do ok. 3:1. Pomiar objął 8 klatek co 3 s (cała pętla), piksele tła w prostokątach linii tekstu, najgorszy wynik:

    | widok | tytuł, biały (duży tekst, wymagane 3:1) | podpis `#E7E7E7` 16 px (wymagane 4,5:1) |
    |---|---|---|
    | 1920 | **17,02** | **8,71** |
    | 1366 | **16,44** | **7,89** |
    | 768 | **15,85** | **7,15** |
    | 375 | **13,79** | **6,73** |
    | gradient CSS (1920 / 375) | **17,41** / **17,41** | **12,02** / **10,23** |
- **Stopka:**
  - Poniżej 768 px kolumny linków są akordeonem na `<details>`/`<summary>`, bez JS. Od 768 px są rozwinięte jako zwykłe kolumny: CSS odsłania treść zamkniętego `<details>` przez `::details-content { content-visibility: visible }`, a strzałka i klikanie nagłówka są wyłączone. Przeglądarka bez obsługi `::details-content` (starsza niż mniej więcej 2025) pokaże na szerszym ekranie zwinięte nagłówki, które nadal da się rozwinąć kliknięciem, więc żaden link nie znika.
  - Od 1280 px układ jest jak w Figmie (logo po lewej, 5 kolumn po prawej). Od 1024 px panele „Płatności i dostawy”, „Nagrody” i „Nasze sklepy” stoją w rzędzie z pionowymi separatorami, a poniżej jeden pod drugim.
  - Ikony social to linki z `aria-label` (nazwa serwisu), a flagi to linki z `aria-label` (nazwa kraju) i dekoracyjnym `alt=""`. Logo płatności i nagród mają `alt` z nazwą firmy lub wyróżnienia. Wszystkie obrazy stopki mają `width`/`height` i `loading="lazy"`.
  - Telefon i e-mail to linki `tel:` i `mailto:`, a dane firmy są w `<address>`.
  - Literówka z Figmy „Wpsółpraca” została poprawiona na „Współpraca”.
- **Uzupełnienia projektu (hover).** Figma nie definiuje hovera dla tych elementów, a bez żadnej reakcji wyglądają na nieaktywne. Wszystkie działają tylko przy `(hover: hover)`:
  - żółte CTA („Sprawdź bestsellery”, „Kup teraz”): tło rozjaśnia się z `#F2BF25` do `#F6CF5A` w 200 ms, jak przyciski kafelków; kontrast tekstu `#1E1E1E` rośnie przy tym do ok. 11,9:1;
  - linki tekstowe w stopce: podkreślenie;
  - przyciski social: jasnobeżowe tło koła (`#E8E4DF` z palety kafelków).

## Dostępność – znane problemy

- **Kafelek „Konfigurator 3D”: kontrast tekstu poniżej WCAG, zostawiony zgodnie z Figmą.** Biały tekst na kolorze marki `#72A3F3` ma **2,55:1**. Eyebrow 21 px bold i tytuł 32 px bold to duży tekst, dla którego próg wynosi 3:1, więc nie przechodzą. Kolor należy do identyfikacji marki, dlatego nie zmieniam go bez decyzji projektanta. Możliwe rozwiązania (kontrast liczony wzorem WCAG):
  - tekst `#101011` (kolor tekstu z projektu) na `#72A3F3` daje **7,47:1** i przechodzi nawet AA dla zwykłego tekstu (4,5:1); ten wariant polecam, bo tło marki zostaje bez zmian;
  - biały tekst na przyciemnionym kolorze tej samej barwy: `#6895DE` daje 3,02:1 (próg dla dużego tekstu), a `#5377B1` daje 4,52:1.

## Assety i licencje

- **Font:** Red Hat Display, licencja SIL Open Font License 1.1 (`assets/fonts/OFL.txt`). Pliki woff2 pochodzą z google-webfonts-helper (gwfh.mranftl.com, czyli pliki Google Fonts). Licencja pochodzi z oficjalnego repozytorium [RedHatOfficial/RedHatFont](https://github.com/RedHatOfficial/RedHatFont).
- **Grafiki i ikony** zostały wyeksportowane z udostępnionego projektu Figma. Zdjęcia hero i kafelka THORO zostały jednorazowo przeskalowane i zapisane jako JPG (hero w wersjach 960, 1440 i 1920 px dla `srcset`).

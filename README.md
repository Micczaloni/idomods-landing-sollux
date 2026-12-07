# SOLLUX – landing page (zadanie rekrutacyjne IdoMods)

Landing page zakodowany na podstawie projektu z Figmy, w czystym HTML, CSS i JavaScript. Nie ma builda, frameworków ani zależności. Strona działa po otwarciu pliku z dysku.

**Lighthouse:** mobile 92 / 100 / 100 / 100, desktop 99 / 96 / 100 / 100 (Performance / Accessibility / Best Practices / SEO). Szczegóły są w sekcji [Wydajność i testy](#wydajność-i-testy).

## Uruchomienie

Wymagana jest tylko przeglądarka.

**Opcja 1: bez serwera.** Otwórz plik `index.html` dwuklikiem. Strona działa z `file://`, bo:

- skrypty są zwykłymi `<script defer>`, bez modułów ES;
- fonty leżą w podkatalogu projektu, więc wczytuje je także Firefox przy swojej ścisłej polityce `file://`;
- shader jest proceduralny i nie wczytuje tekstur.

**Opcja 2: lokalny serwer**, jeśli wolisz `http://`. Wymaga Node.js (`npx serve`) albo Pythona. Wystarczy jedno z poniższych:

```bash
npx serve .
# albo
python -m http.server 8000
```

Potem otwórz adres podany w konsoli (np. `http://localhost:3000` dla `serve` albo `http://localhost:8000` dla Pythona).

## Struktura

```
index.html
ai-conversation/  zapis sesji Claude Code (JSONL + wersja czytelna)
css/
  variables.css   tokeny: kolory, typografia, odstępy, promienie, czasy animacji
  base.css        @font-face, reset, fokus, przyciski
  header.css      navbar, hover-stan biały, panel menu mobilnego
  hero.css        hero: scena 16:9 (tło + lampy), slajdy, progress, badge
  values.css      value props (5 korzyści)
  tiles.css       kafelki: siatka 648/936, mockupy, hover
  shader.css      sekcja shader: gradient zastępczy, canvas, treść
  footer.css      stopka: akordeon na mobile, kolumny, płatności, nagrody, sklepy
js/               zwykłe skrypty z defer, bez modułów ES (działają z file://)
  nav.js          menu mobilne: otwieranie/zamykanie, Esc, pułapka fokusu
  slider.js       slider hero: autoplay, pauza, klawiatura, swipe, segmenty,
                  odroczone ładowanie obrazów spoza pierwszego kadru
  lamps.js        lampy w hero: włączanie światła, wychylenie za kursorem
  shader.js       animacja WebGL w sekcji shader (proceduralna, bez tekstur)
  footer.js       stopka: kolumny rozwinięte od 768 px (progressive enhancement)
assets/
  fonts/          Red Hat Display 500/700 (woff2, latin + latin-ext) + OFL.txt
  icons/          ikony, flagi i logotypy SVG wyeksportowane z Figmy
  img/            zdjęcia (JPG), mockupy i lampy z przezroczystością (WebP),
                  logo płatności (PNG) i nagród (JPG) w footer/
```

CSS jest podzielony na pliki per sekcja, a JS na pliki per komponent. Każdy skrypt to samodzielne IIFE bez zmiennych globalnych.

## Decyzje i odstępstwa od Figmy

### Ogólne

- **RWD jest interpretacją.** Makieta zawiera tylko widok desktop 1920 px. Widoki 375 / 768 / 1024 / 1280+ zostały zaprojektowane samodzielnie (mobile-first, `min-width`), z zachowaniem hierarchii i odstępów z desktopu.
- **Treść jest zgodna z projektem.** Poprawione zostały tylko literówki: „Pobierz aplikacje” → „Pobierz aplikację”, „Wpsółpraca” → „Współpraca”.
- **Kontener:** treść ma maks. 1600 px, a margines boczny to co najmniej 16 px (navbar, value props, kafelki, stopka). Przy 1920 px margines wynosi 160 px, przy 1700 px 50 px, a przy 1640 px 20 px. Wyjątkiem jest tekst w hero: zaczyna się zawsze za lewą strzałką slidera (strzałka 48 px + 24 px odstępu). Przy 1920 px wypada to na 160 px, czyli tak jak w Figmie, a przy węższych ekranach tekst nie wchodzi pod strzałkę.
- Linki bez docelowych adresów mają `href="#"`.
- Wszystkie efekty hover działają tylko przy `(hover: hover)`, więc na dotyku nie „zostają” po tapnięciu.

### Navbar

- **Menu rozwijane** (Lampy, Kolory, Pomieszczenia) nie są zaprojektowane w Figmie. Są zwykłymi linkami, a strzałka jest tylko dekoracją i występuje wyłącznie na desktopie.
- Poniżej 1280 px linki i wyszukiwarka (na mobile) są w panelu off-canvas pod hamburgerem. Panel ma `role="dialog"`, pułapkę fokusu i zamykanie przez Esc, a atrybuty dialogu są ustawiane tylko wtedy, gdy panel jest otwarty.
- Od 1280 px linki wracają do paska, a od 1600 px odstępy i etykieta „Stwórz swoją lampę” są jak w Figmie.
- **Wyszukiwarka wygląda jak jedno pole.** Input nie ma natywnego wyglądu (`appearance: none`, bez krzyżyka), więc Chrome i Firefox wyglądają tak samo. Nie ma też własnej ramki ani pierścienia. Fokus pokazuje tylko pigułka, przez `.search:has(input:focus-visible)`. Lupa przy Tabie ma własny pierścień, a pigułka wtedy żadnego. Placeholder „Czego szukasz?” ma kolor z Figmy, a po wejściu w pole i w panelu mobilnym szary `#6B6B6B` (5,3:1 na bieli). Dla czytników jest ukryty label „Szukaj produktów”.
- Ikony headera są w inline'owym sprite SVG (`<symbol>` + `<use>`), żeby dziedziczyły `currentColor` przy zmianie koloru na hover.
- **Przyciemnienie pod paskiem to świadome odstępstwo** (kontrast): miękki gradient od 50% `#101011` u góry do zera. Szczegóły są w sekcji [Dostępność](#dostępność).

### Hero

- **Slider ma 2 slajdy:** lampy na skale i wnętrze.
  - Tekst i CTA są wspólne (jedno `h1`), a crossfade dotyczy tylko tła.
  - Kolejny slajd włącza `animationend` paska progressu. Dzięki temu pauza (hover nad treścią i kontrolkami, fokus z klawiatury, hero poza ekranem, ukryta karta) zatrzymuje jednocześnie pasek i zmianę slajdu.
  - Obsługa: klawiatura ←/→, swipe i klikalne segmenty progressu. Nieaktywny slajd ma `inert` i `aria-hidden`.
- **Przycisk pauzy to świadome odstępstwo.** Autoplay trwa dłużej niż 5 s, więc WCAG 2.2.2 wymaga mechanizmu zatrzymania, a pauza na hover tego nie spełnia. Przy `prefers-reduced-motion` autoplay jest wyłączony, a przycisk ukryty.
- **Przyciemnienie pod tekstem to świadome odstępstwo** (kontrast): miękki `radial-gradient`, maks. 50% czerni.
- **Mobile (< 768 px).** Przy `cover` na pionowym ekranie widać tylko środkową lampę. Dlatego scena ma tam 160vw szerokości i jest przyklejona do góry. To największa szerokość, przy której cała grupa lamp mieści się na ekranie. Pod sceną tło przechodzi w kolor skały.
- **Obrazy:**
  - tła mają warianty 960, 1440 i 1920 px, a `sizes` odpowiada rzeczywistej szerokości sceny;
  - obraz LCP ma `fetchpriority="high"`;
  - slajd 2 i nakładki lamp dostają placeholder 1×1, a właściwe pliki ładują się po zdarzeniu `load`, żeby nie zabierały pasma obrazowi LCP. Wizualnie nic się nie zmienia, bo nakładki lamp są piksel w piksel takie jak tło.

### Lampy w hero (komentarz „pokaż kreatywność”)

- Lampy leżą razem z tłem w jednej scenie 16:9. Scena skaluje się jak `cover` (jednostki container query `cqw` i `cqh`), a lampy są pozycjonowane w % według wycinków z Figmy, więc przy dowolnych proporcjach ekranu trafiają w tło. Dopasowanie zostało sprawdzone różnicą pikseli względem tła.
- Klik, tap albo Enter/Spacja włącza światło: zapala się soczewka i pada ciepła wiązka (`mix-blend-mode: screen`) na tło i skałę. Przy kliknięciu lampa krótko się wychyla.
- Lampy lekko podążają za kursorem, każda z inną głębią. Wygładzanie działa w `requestAnimationFrame`, a pętla chodzi tylko wtedy, gdy lampy są w ruchu.
- Lampy z Figmy są wtopione w zdjęcie tła, a w projekcie nie ma tła bez nich. Nakładki mają więc stałe `scale(1.03)`, a ruch (do ±5 px i ±1,2°) mieści się w tym zapasie. Zrzuty przy skrajnym wychyleniu potwierdzają, że lampy z tła nie wyglądają spod spodu.
- Lampy to przyciski z `aria-pressed`. Przy `prefers-reduced-motion` nie ma wychylania, a światło nadal działa.

### Kafelki

- Od 1280 px układ jest jak w Figmie: siatka `648fr 272fr 648fr`, rzędy 648 | 936 i 936 | 648, wysokość proporcjonalna do kontenera.
- Poniżej 1280 px mockup jest nad tekstem: 1 kolumna, a od 768 px 2 kolumny. Przy 2 kolumnach układ z Figmy dawałby kafelki za niskie na tytuł i przycisk.
- Mockupy są pozycjonowane w % boksu o proporcjach kafelka z Figmy.
- Hover (powiększenie obrazu i szary przycisk) daje też fokus z klawiatury. Cały kafelek jest klikalny przez rozciągnięty link CTA.
- **Przyciemnienie dołu zdjęcia THORO to świadome odstępstwo** (kontrast).

### Sekcja shader

- W Figmie jest tylko raster, więc treść została z niego odczytana i zaakceptowana. Animacja odtwarza wygląd rastra: ciemna góra `#111111` i ukośne złote pasy u dołu.
- Animacja to czysty WebGL bez bibliotek. Fragment shader liczy fale proceduralnie, bez tekstur, bo tekstura z pliku przy `file://` byłaby zasobem cross-origin i Chrome by jej nie wczytał.
- Pętla trwa 24 s bez cięcia. Czas trafia do shadera tylko jako faza 2π·t/24 s, a każda funkcja czasu używa całkowitej wielokrotności tej fazy, więc koniec pętli pokrywa się z początkiem.
- Wydajność:
  - render tylko wtedy, gdy sekcja jest na ekranie (`IntersectionObserver`) i karta jest widoczna (`visibilitychange`);
  - WebGL startuje dopiero przy pierwszym pokazaniu sekcji;
  - `devicePixelRatio` jest ograniczony do 1,5, a precyzja to `mediump`;
  - po przerwie animacja rusza od miejsca zatrzymania.
- Rezerwa: tło sekcji to zawsze gradient CSS zbliżony do rastra. Przy braku WebGL, przy `prefers-reduced-motion` i po `webglcontextlost` widać sam gradient, a po `webglcontextrestored` animacja startuje ponownie.
- **Przyciemnienie pod tekstem to świadome odstępstwo** (kontrast), jak w hero.
- Typografia odczytana z rastra przy 1920 px:
  - tytuł ma 54 px, `letter-spacing: -0.024em` i odstęp linii bazowych ok. 58 px, a pierwsza linia ma 641 px szerokości jak w rastrze;
  - „Kup teraz” to inny przycisk niż CTA w hero: ma 131×56 px i tekst 18 px, podczas gdy CTA w hero ma 198×51 px i tekst 16 px;
  - notka ma 18 px;
  - tytuł jest biały (`#FFF`), a w rastrze lekko złamany. Podwójna spacja z rastra („wyjątkowe  światło”) została pominięta.
  - Treść w rastrze jest ok. 8 px na lewo od środka ekranu, a u nas jest wyśrodkowana.

### Stopka

- Poniżej 768 px kolumny linków są akordeonem na `<details>`/`<summary>`, bez JS.
- Od 768 px kolumny są rozwinięte, a od 1280 px układ jest jak w Figmie (logo po lewej, 5 kolumn po prawej). Rozwinięcie działa dwuwarstwowo:
  - **CSS** odsłania treść przez `::details-content { content-visibility: visible }`, więc kolumny są widoczne także bez JS;
  - **`footer.js`** (progressive enhancement) ustawia przez `matchMedia` atrybut `open`, żeby stan dostępności zgadzał się z tym, co widać. Usuwa też nagłówek kolumny z kolejności Tab i blokuje jej zwinięcie. Poniżej 768 px akordeon wraca.
- Od 1024 px panele „Płatności i dostawy”, „Nagrody” i „Nasze sklepy” stoją w rzędzie z separatorami.
- Ikony social to linki z `aria-label` (nazwa serwisu). Flagi to linki z `aria-label` (nazwa kraju), a sama flaga ma `alt=""`. Logo płatności i nagród mają `alt` z nazwą.
- Telefon i e-mail to linki `tel:` i `mailto:`, a dane firmy są w `<address>`.
- Treść stopki jest w kontenerze 1600 px (od 1280 px padding 96 u góry), łącznie z panelami i caption.
- Logo płatności i nagród są szare (`grayscale(1)`), bo w Figmie mają filtr saturation −100 na tych samych plikach. Flagi i logotypy IdoSell są kolorowe, tak jak w Figmie.
- Wysokość linii to `round(down, 1.1em, 1px)`, bo Figma zaokrągla 1.1em w dół do pełnych pikseli (13 px → 14, 12 px → 13). Wysokość stopki wynosi 709 px, tyle co w Figmie.

### Uzupełnienia projektu (hover)

Figma nie definiuje hovera dla tych elementów, a bez żadnej reakcji wyglądają na nieaktywne:

- żółte CTA („Sprawdź bestsellery”, „Kup teraz”): tło rozjaśnia się z `#F2BF25` do `#F6CF5A` w 200 ms, jak przyciski kafelków;
- linki tekstowe w stopce: podkreślenie;
- przyciski social: jasnobeżowe tło koła (`#E8E4DF` z palety kafelków).

## Dostępność

- **Semantyka:**
  - `header` / `nav` (główne menu i stopka) / `main` / `section` / `footer`;
  - jedno `h1` i poprawna hierarchia nagłówków;
  - `lang="pl"` i skip link „Przejdź do treści”;
  - każda kontrolka ma nazwę dostępną;
  - każde `<img>` ma `alt` (dekoracyjne: `alt=""`) oraz `width`/`height`, więc nie ma przesunięć układu (CLS 0).
- **Klawiatura:** przejście klawiszem Tab przez całą stronę (1920 i 375 px) zostało sprawdzone automatycznie:
  - każdy element jest osiągalny i widoczny i ma widoczny wskaźnik fokusu;
  - zamknięty panel menu, nieaktywny slajd i (od 768 px) nagłówki kolumn stopki nie łapią fokusu.
- **Wskaźnik fokusu jest dwukolorowy:** ciemny pierścień `#101011` przy elemencie i żółty `#F2BF25` na zewnątrz. Sam żółty ma na białym tle tylko ok. 1,8:1, a WCAG 1.4.11 wymaga 3:1. Ciemny pas daje kontrast na jasnym tle (ok. 19:1), a żółty na ciemnym (ok. 10:1).
- **Ruch:**
  - `prefers-reduced-motion` wyłącza autoplay slidera, wychylanie lamp i animację shadera (zostaje gradient);
  - slider ma przycisk pauzy (WCAG 2.2.2).
- **Kontrast** był mierzony na zrzutach: piksele tła w prostokątach linii tekstu (sam tekst ukryty), wzór WCAG. W tabelach jest najgorszy piksel (min), a w nawiasie 5. percentyl. Wszędzie, gdzie tekst nie przechodził, dodane zostało miękkie przyciemnienie, a wartości „przed” i „po” są poniżej.

**Hero: tekst nad zdjęciem** (eyebrow 16 px wymaga 4,5:1, h1 jako duży tekst 3:1):

| widok | eyebrow przed → po | h1 przed → po |
|---|---|---|
| 1920, slajd 1 | 2,65 (2,68) → **5,76** (5,99) | 1,49 (2,18) → **4,38** (5,58) |
| 1920, slajd 2 | 4,36 (4,83) → **8,91** (9,46) | 1,39 (5,38) → **3,89** (10,29) |
| 1366, slajd 1 | 2,71 (2,78) → **6,11** (6,32) | 1,54 (2,16) → **4,61** (5,53) |
| 1366, slajd 2 | 1,73 (4,67) → **4,72** (9,12) | 1,66 (3,85) → **4,88** (8,28) |
| 768, slajd 1 | 2,20 (2,55) → **5,64** (6,29) | 1,48 (2,13) → **4,53** (5,53) |
| 768, slajd 2 | 2,43 (2,75) → **6,24** (6,74) | 1,85 (2,48) → **4,65** (6,17) |
| 375, slajd 1 | 16,32 → **17,56** | 16,32 → **17,56** |
| 375, slajd 2 | 1,76 (5,24) → **5,14** (10,20) | 2,18 (2,32) → **5,59** (5,96) |

**Navbar nad zdjęciem hero.** Tekst (linki 14 px bold, etykieta „Stwórz swoją lampę”, placeholder wyszukiwarki) wymaga 4,5:1, a ikony i logo jako elementy nietekstowe 3:1. Każda komórka podaje najgorszy element danej grupy (min):

| widok | tekst, slajd 1 | tekst, slajd 2 (jasny sufit) | ikony i logo, slajd 1 | ikony i logo, slajd 2 |
|---|---|---|---|---|
| 1920 | 3,92 → **8,33** | 2,03 → **5,35** | 3,87 → **8,13** | 2,01 → **5,28** |
| 1366 | 4,09 → **8,58** | 2,07 → **5,48** | 3,72 → **7,96** | 1,95 → **5,23** |
| 1280 | 3,94 → **8,32** | 2,08 → **5,43** | 3,72 → **7,96** | 1,95 → **5,23** |
| 1024 | 4,59 → **9,10** | 2,22 → **5,64** | 3,77 → **8,00** | 2,05 → **5,35** |
| 768 | 4,52 → **9,05** | 2,12 → **5,53** | 4,15 → **8,58** | 2,04 → **5,38** |
| 375 | – (tekst w panelu menu) | – | 4,68 → **9,10** | 2,07 → **5,43** |

**Kafelek THORO** (eyebrow 21 px bold i tytuł 32 px bold to duży tekst, wymagane 3:1). Przed zmianą tekst leżał na jasnej ścianie:

| widok | eyebrow przed → po | tytuł przed → po |
|---|---|---|
| 1920 | 1,54 → **5,93** | 1,45 → **6,74** |
| 1366 | 1,52 → **4,47** | 1,43 → **5,99** |
| 1280 | 1,53 → **3,95** | 1,44 → **5,40** |
| 1024 | 1,48 → **6,78** | 1,41 → **7,13** |
| 768 | 1,50 → **6,50** | 1,44 → **6,99** |
| 375 | 1,50 → **6,71** | 1,47 → **7,03** |

**Sekcja shader.** Pomiar objął 8 klatek co 3 s, czyli całą pętlę, i obejmuje już przyciemnienie. Tytuł jest biały (duży tekst, wymagane 3:1), a podpis `#E7E7E7` 16 px (wymagane 4,5:1):

| widok | tytuł | podpis |
|---|---|---|
| 1920 | **17,02** | **8,71** |
| 1366 | **16,44** | **7,89** |
| 768 | **15,85** | **7,15** |
| 375 | **13,79** | **6,73** |
| gradient CSS (1920 / 375) | **17,41** / **17,41** | **12,02** / **10,23** |

### Znane problemy

- **Kafelek „Konfigurator 3D”: kontrast tekstu poniżej WCAG, zostawiony zgodnie z Figmą.**
  - Biały tekst na kolorze marki `#72A3F3` ma **2,55:1**. Tytuł (32 px bold) i eyebrow na desktopie (21 px bold) to duży tekst z progiem 3:1. Eyebrow na mobile (18 px bold) to już zwykły tekst z progiem 4,5:1. Żaden z nich nie przechodzi.
  - Kolor należy do identyfikacji marki, dlatego nie został zmieniony bez decyzji projektanta. To jedyne zgłoszenie w kategorii Accessibility w Lighthouse.
  - Możliwe rozwiązania (kontrast liczony wzorem WCAG):
    - tekst `#101011` (kolor tekstu z projektu) na `#72A3F3` daje **7,47:1** i przechodzi nawet próg dla zwykłego tekstu; to wariant rekomendowany, bo tło marki zostaje bez zmian;
    - biały tekst na przyciemnionym kolorze tej samej barwy: `#6895DE` daje 3,02:1 (próg dla dużego tekstu), a `#5377B1` daje 4,52:1.

## Wydajność i testy

### Lighthouse

Wersja 12.8.2, Chrome 158 (headless), strona serwowana lokalnie przez HTTP. Mobile to domyślna emulacja (symulowane wolne 4G), a desktop to preset `desktop`. Trzy przebiegi mobile dały identyczny wynik.

| | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| mobile | **92** | **100** | **100** | **100** | 1,7 s | 3,3 s | 0 ms | 0 |
| desktop | **99** | **96** | **100** | **100** | 0,4 s | 0,8 s | 0 ms | 0 |

- **Accessibility 96:** jedyne zgłoszenie to kontrast kafelka Konfigurator 3D (opisany wyżej, decyzja projektowa). W ostatnim przebiegu mobile, po poprawkach zgodności z Figmą, axe tego elementu nie zgłosił i wynik to 100. Kolor kafelka się nie zmienił, więc problem z kontrastem nadal istnieje.
- **Optymalizacja, która podniosła mobile z 75 do 92.** Wcześniej LCP na mobile wynosił 7,4 s. Obraz LCP waży tylko 73 KB, ale przy symulowanym 4G dzielił pasmo z ciężkimi PNG, dlatego wprowadzone zostały dwie zmiany:
  - **mockupy kafelków i nakładki lamp zostały przekonwertowane z PNG do WebP z przezroczystością** (1,83 MB → 294 KB, wizualnie bez różnicy przy porównaniu 1:1). Mockupy są `lazy`, ale na niskim ekranie mobile mieszczą się w marginesie lazy-load przeglądarki i pobierały się równolegle z obrazem LCP;
  - **slajd 2 i nakładki lamp ładują się po `load`**, a obraz LCP ma `fetchpriority="high"`.
- **Pozostałe sugestie Lighthouse zostały świadomie pominięte**, bo wymagałyby builda, którego projekt celowo nie ma:
  - 8 plików CSS blokujących render: podział per sekcja jest dla czytelności, a scalenie wymagałoby builda;
  - brak minifikacji;
  - brak kompresji: to sprawa serwera, a nie projektu.

### Testy w przeglądarkach

| przeglądarka | `file://` (dwuklik) | `http://` (lokalny serwer, `npx serve`) |
|---|---|---|
| Chrome 158 | ✔ | ✔ |
| Edge (Chromium) | ✔ | ✔ |
| Firefox (build Playwright) | ✔ | ✔ |

- **Co było sprawdzane** przy szerokościach 1366 i 375 px:
  - oba fonty Red Hat Display (500 i 700) mają status `loaded`;
  - slider sam przechodzi na slajd 2;
  - shader startuje (WebGL);
  - żaden obraz nie jest uszkodzony, a odroczone obrazy się doładowały;
  - stopka jest rozwinięta lub zwinięta zależnie od szerokości;
  - konsola nie zawiera błędów ani ostrzeżeń.
- Firefoxa nie było w systemie, więc test przeszedł na jego buildzie z Playwright. Kluczowe ryzyko, czyli wczytanie fontów z `file://` przy ścisłej polityce Firefoxa, zostało sprawdzone.
- `python -m http.server` nie był uruchamiany, bo na maszynie testowej nie było Pythona. To zwykły serwer plików statycznych, tak jak `serve`.
- Safari nie było dostępne.

## Praca z AI

Projekt powstał we współpracy z **Claude Code** (agent w VS Code) i serwerem **Figma MCP**.

**Zapis sesji Claude Code** jest w folderze [`ai-conversation/`](ai-conversation/): pliki JSONL (pełne sesje z wywołaniami narzędzi, skilli i serwerów MCP) oraz [`rozmowa-czytelna.md`](ai-conversation/claude-code/rozmowa-czytelna.md) do szybkiego przeczytania. Opis plików i tego, co zostało usunięte (token Figmy, prywatny e-mail, identyfikatory konta), jest w [`ai-conversation/README.md`](ai-conversation/README.md).

- **Figma MCP** posłużył do odczytu struktury pliku: sekcje, tokeny (kolory, typografia, odstępy), komentarze projektanta z timingami animacji i wymiary. Przez niego zostały też wyeksportowane assety (SVG, JPG, PNG).
- **Proces:**
  - najpierw analiza projektu i plan pracy do akceptacji;
  - potem implementacja w 9 krokach: szkielet, navbar, hero, lampy, value props, kafelki, shader, stopka, przegląd;
  - po każdym kroku commit i ręczny przegląd w przeglądarce, a dopiero po akceptacji kolejny krok;
  - decyzje projektowe zapadały po stronie autora, np. przyciemnienia zamiast zmiany kolorów marki, zostawienie koloru Konfiguratora, układ hero na mobile, treść sekcji shader odczytana z rastra i zaakceptowana przed kodowaniem.
- **Weryfikacja wyników nie opierała się na deklaracjach AI, tylko na pomiarach:**
  - **zrzuty ekranu** z Chrome przez DevTools Protocol w 375 / 768 / 1024 / 1280 / 1366 / 1920 px;
  - **zgodność z Figmą przy 1920 px**: render całej ramki z Figmy (PNG) porównany ze zrzutem całej strony sekcja po sekcji. Porównanie objęło nakładki, powiększone wycinki obok siebie i automatyczny pomiar ramek tekstu i elementów. Spisane zostały wszystkie różnice powyżej 4 px oraz różnice koloru i treści. Po poprawkach wysokość strony (4048 px), położenie sekcji i stopka zgadzają się do 1–2 px. Świadome odstępstwa opisano wyżej;
  - **porównanie z danymi Figma MCP**: 762 właściwości dla 236 elementów (pozycja, wymiary, padding, gap, font-size, line-height, letter-spacing, kolor), mierzone przy 1920 px przez `getBoundingClientRect` i `getComputedStyle`. Wartości odniesienia pochodzą z danych ramki z Figma MCP i z renderu PNG. Jedyna różnica to margines boczny: dane pokazują padding 16 px bez ograniczenia szerokości, które Figma MCP pomija, a render pokazuje kontener 1600 px;
  - **różnica pikseli** nakładek lamp względem tła, przy wyrównaniu i przy skrajnym wychyleniu;
  - **kontrast** liczony per piksel wzorem WCAG (tabele wyżej), także dla wszystkich klatek pętli shadera;
  - **testy zachowania** wykonywane skryptem w przeglądarce:
    - pauza shadera poza ekranem i przy ukrytej karcie (liczba wywołań `drawArrays`);
    - utrata i przywrócenie kontekstu WebGL;
    - fallback bez WebGL i przy reduced motion;
    - autoplay, pauza i klawiatura slidera;
    - pełne przejście klawiszem Tab przez stronę;
  - **Lighthouse** (mobile i desktop) oraz testy `file://` i `http://` w Chrome, Edge i Firefoxie;
  - **przegląd repozytorium** pod kątem sekretów (m.in. tokeny Figmy `figd_`) w plikach i w całej historii git, z wynikiem czystym.
- Narzędzia pomocnicze (skrypty zrzutów, pomiaru kontrastu, konwersji obrazów) były jednorazowe i działały poza repozytorium. Projekt nie ma żadnych zależności.

## Assety i licencje

- **Font:** Red Hat Display, licencja SIL Open Font License 1.1 (`assets/fonts/OFL.txt`). Pliki woff2 pochodzą z google-webfonts-helper (gwfh.mranftl.com, czyli pliki Google Fonts). Licencja pochodzi z oficjalnego repozytorium [RedHatOfficial/RedHatFont](https://github.com/RedHatOfficial/RedHatFont).
- **Grafiki i ikony** zostały wyeksportowane z udostępnionego projektu Figma. Jednorazowa obróbka odbyła się poza repozytorium:
  - zdjęcia hero i kafelka THORO zostały przeskalowane i zapisane jako JPG (hero w wersjach 960, 1440 i 1920 px dla `srcset`);
  - mockupy kafelków i nakładki lamp zostały przekonwertowane z PNG do WebP (enkoder przeglądarki, jakość 85–90%, przezroczystość zachowana).

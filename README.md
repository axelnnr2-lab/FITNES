# Fitness

Aplikacja treningowa na telefon: plany, serie i ciężary, przerwy z minigrą, cele, osiągnięcia i wgrywanie planu ze zdjęcia. Działa w przeglądarce i po dodaniu do ekranu początkowego, także bez internetu. Dane zostają w telefonie.

**Adres:** https://axelnnr2-lab.github.io/FITNES/
**iPhone:** Safari → Udostępnij → Dodaj do ekranu początkowego.

## Co jest w repozytorium

| Plik lub folder | Do czego służy |
|---|---|
| `index.html` | Cała aplikacja (układ, style i kod), około 220 KB |
| `sw.js` | Service worker: praca bez internetu i samoczynne aktualizacje |
| `version.json` | Numer wersji, który aplikacja sprawdza w tle |
| `manifest.webmanifest`, `icon.png`, `icon-192.png` | Instalacja na ekranie początkowym |
| `frames/` | Klatki postaci z minigry: ciała (kobieta: `f0`–`f4`, mężczyzna: `ms`, `mm`, `ml`) i głowy ze stanami zmęczenia (`hg` kobieta, `hb` mężczyzna). Każdy pobiera tylko swoją postać, na żądanie |
| `fonts/` | Czcionki Bricolage Grotesque i Figtree (licencja SIL OFL), bez serwerów Google |
| `ocr/` | Rozpoznawanie tekstu ze zdjęcia planu (pobiera się dopiero przy pierwszym użyciu) |

## Aktualizacje bez utraty danych

- Po każdym wgraniu nowej wersji aplikacja sama ją wykrywa: 4 sekundy po starcie, po powrocie do aplikacji, co 30 minut i gdy wraca sieć.
- Na spokojnym ekranie odświeża się sama. W trakcie serii lub przerwy pokazuje pasek „Odśwież” i czeka.
- Dane użytkownika leżą w pamięci przeglądarki (`localStorage`, klucz `plany-treningowe-v7`) i aktualizacja ich nie dotyka. Klucza nigdy nie zmieniamy.
- Przed pierwszym uruchomieniem nowej wersji aplikacja robi dwie kopie danych. Uszkodzony zapis wraca z kopii, a zmiany kształtu danych przechodzą przez migracje.
- Klatki, czcionki i pliki OCR mają osobną pamięć: pobierają się raz i nie ściągają się ponownie przy zwykłej aktualizacji.
- Przy słabym zasięgu (sieć wolniejsza niż 3 s) aplikacja startuje od razu z zapisanej kopii, a nową wersję dociąga w tle.

## Jak wydać nową wersję

1. Zbuduj paczkę skryptem `build_pwa.py` z projektu „Martyna” (nie leży w tym repozytorium): `python3 build_pwa.py index.html out`. Skrypt sam liczy skrót zawartości i wpisuje go do `index.html`, `sw.js` i `version.json`. Niczego nie podbija się ręcznie.
2. Wgraj na GitHuba zawartość folderu `out`. Zawsze razem: `index.html`, `sw.js` i `version.json`. Foldery `frames/`, `fonts/` i `ocr/` tylko wtedy, gdy się zmieniły.
3. Odczekaj 1–2 minuty na GitHub Pages. Telefony zaktualizują się same.

Szczegóły działania (minigra, model 3D, aktualizacje) opisuje `NOTATKI.md` w projekcie.

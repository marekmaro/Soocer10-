# Klockowy bramkarz

Aplikacja do treningu bramkarskiego i ogólnorozwojowego dla dziecka w wieku ok. 10–12 lat.
Działa po holendersku i po polsku. Domyślnie aplikacja jest po holendersku, a widok rodzica ze statystykami po polsku.

## Co potrafi

- układa trening do miejsca, pogody, czasu, sił i tego, czy dziecko ćwiczy samo,
- 81 ćwiczeń, które pokazuje realistyczny bramkarz 3D, w tym „Tarcza”: rozgrzewka ochronna oparta na FIFA 11+ Kids (7 ćwiczeń, 5 poziomów),
- wybór rodzaju treningu: technika, praca nóg, padanie, 1 na 1 i okrzyki, gra nogami, refleks, koordynacja, szybkość, siła, małe gry,
- plan na 12 tygodni, test startowy i test co tydzień: lista rzeczy, rozgrzewka i wyjaśnienie przed każdą próbą,
- monety, poziomy i odznaki,
- linki do prawdziwych filmów na YouTube przy ćwiczeniach i miejsce na własny link,
- osobna strona rodzica `statystyki.html`: używanie aplikacji, czas, postępy w testach i treningi z telefonu dziecka. Ekrany aplikacji nie mają do niej linku,
- część dla rodzica: objawy przeciążenia, zasady meczu PZPN i KNVB, przypomnienia w kalendarzu, źródła.

## Uruchomienie

To zwykłe pliki HTML, CSS i JavaScript, bez budowania. W katalogu projektu:

```bash
python3 -m http.server 8000
```

Potem otwórz `http://localhost:8000`. Postępy zapisują się wtedy tylko w tej przeglądarce.

## Strona rodzica

Pliki aplikacji leżą na GitHub Pages, a dane dziecka w bazie Firebase Realtime Database rodzica. Nikt się nie loguje:

- link dla telefonu dziecka: `…/#d=<adres bazy>/<kod>`,
- link rodzica: `…/statystyki.html#d=<adres bazy>/<kod>`, z kodem QR dla telefonu.

Kod to długi losowy ciąg. Zasady bazy otwierają tylko miejsce z tym kodem:

```json
{ "rules": { "bramkarz": { "<kod>": { ".read": true, ".write": "newData.exists()" } } } }
```

Kto ma link, widzi i może zmieniać dane, więc nigdy nie zapisuj go w tym repozytorium.
Postępy ze starego adresu przenosi kopia zapasowa: „Dla rodzica”, „Dane”, „Skopiuj kopię zapasową”, a pod nowym adresem „Wczytaj kopię zapasową”.

## Pliki

| Plik | Zawartość |
|---|---|
| `js/data.js` | ćwiczenia, testy, plan, rodzaje treningu, zasady meczu |
| `js/core.js` | zapis danych, układanie treningu, reguły bezpieczeństwa, monety |
| `js/sync.js` | wysyłanie postępów do bazy Firebase rodzica |
| `js/parent.js` | strona rodzica: kod QR i czas ostatnich danych |
| `js/stage.js` | scena 3D i animacje, klockowa postać na ekranie startowym |
| `js/real.js` | realistyczny bramkarz: skóra, strój, ruch |
| `js/body.js` | siatka postaci zbudowana z modelu MakeHuman (licencja CC0 1.0) |
| `js/app.js` | ekrany i odtwarzacz treningu |
| `lib/three.min.js` | biblioteka three.js r128 (licencja MIT) |
| `lib/qrcode.js` | biblioteka qrcode-generator 1.4.4 (licencja MIT) |

## Ważne

Filmy wybrano po tytule i opisie. Nikt ich nie sprawdził, więc rodzic powinien obejrzeć je pierwszy.
Ćwiczeń i dawek nie sprawdził trener ani lekarz. Aplikacja nie zastępuje porady medycznej.
Zasady oznaczone gwiazdką trzeba potwierdzić u trenera lub w regulaminie związku.

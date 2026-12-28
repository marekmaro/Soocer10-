# Klockowy bramkarz

Aplikacja do treningu bramkarskiego i ogólnorozwojowego dla dziecka w wieku ok. 10–12 lat.
Działa po polsku i po holendersku.

## Co potrafi

- układa trening do miejsca, pogody, czasu, sił i tego, czy dziecko ćwiczy samo,
- 81 ćwiczeń z animacją, w tym „Tarcza”: rozgrzewka ochronna oparta na FIFA 11+ Kids (7 ćwiczeń, 5 poziomów),
- wybór rodzaju treningu: technika, praca nóg, padanie, 1 na 1 i okrzyki, gra nogami, refleks, koordynacja, szybkość, siła, małe gry,
- plan na 12 tygodni, test startowy i test co tydzień: lista rzeczy, rozgrzewka i wyjaśnienie przed każdą próbą,
- monety, poziomy i odznaki,
- część dla rodzica: objawy przeciążenia, zasady meczu PZPN i KNVB, przypomnienia w kalendarzu, źródła.

## Uruchomienie

To zwykłe pliki HTML, CSS i JavaScript, bez budowania. W katalogu projektu:

```bash
python3 -m http.server 8000
```

Potem otwórz `http://localhost:8000`. Postępy zapisują się wtedy tylko w tej przeglądarce.

## Pliki

| Plik | Zawartość |
|---|---|
| `js/data.js` | ćwiczenia, testy, plan, rodzaje treningu, zasady meczu |
| `js/core.js` | zapis danych, układanie treningu, reguły bezpieczeństwa, monety |
| `js/stage.js` | postać 3D i animacje |
| `js/app.js` | ekrany i odtwarzacz treningu |
| `lib/three.min.js` | biblioteka three.js r128 (licencja MIT) |

## Ważne

Ćwiczeń i dawek nie sprawdził trener ani lekarz. Aplikacja nie zastępuje porady medycznej.
Zasady oznaczone gwiazdką trzeba potwierdzić u trenera lub w regulaminie związku.

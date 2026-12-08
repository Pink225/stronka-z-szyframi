# CRYPTOLAB — szyfr Vigenère’a

Responsywna strona edukacyjna o klasycznym szyfrze Vigenère’a, z lokalnym szyfrowaniem i deszyfrowaniem, przełącznikiem motywu oraz wzorami renderowanymi przez KaTeX.

## Uruchomienie

Otwórz `index.html` w nowoczesnej przeglądarce. Do działania strony nie są potrzebne zależności instalowane lokalnie. KaTeX oraz fonty są pobierane z CDN, dlatego ich renderowanie wymaga połączenia z internetem; sam szyfrator działa lokalnie.

## Funkcje

- Szyfrowanie i deszyfrowanie liter A–Z oraz a–z z zachowaniem wielkości liter.
- Zachowanie spacji, cyfr, interpunkcji i znaków spoza alfabetu A–Z.
- Klucz wykorzystuje wyłącznie litery A–Z i powtarza się tylko dla szyfrowanych liter.
- Kopiowanie wyniku, licznik znaków, walidacja i przykładowe dane.
- Motyw jasny/ciemny zapisywany w `localStorage`, z wykrywaniem motywu systemowego przy pierwszym uruchomieniu.
- Responsywna nawigacja, tabele z poziomym przewijaniem oraz obsługa `prefers-reduced-motion`.

Wiadomości nie są wysyłane na serwer. Szyfr Vigenère’a jest metodą historyczną i edukacyjną — nie należy używać go do ochrony poufnych danych.

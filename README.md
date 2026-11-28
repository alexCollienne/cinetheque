# Cinéthèque

Ta vidéothèque perso : films possédés, liste « à voir », liste de souhaits, scan de codes-barres et bandes-annonces.
Une seule base de code Expo pour le **web**, **Android** et **iOS**.

## Tester

- **Web** : https://alexcollienne.github.io/cinetheque/ (redéployé à chaque merge sur `main`).
- **Téléphone** : installe l'app *Expo Go* (App Store / Play Store), puis sur ton Mac :

  ```bash
  cp .env.example .env.local   # et colle ta clé TMDB
  npm install
  npx expo start --tunnel      # scanne le QR code avec Expo Go (Android) ou l'appareil photo (iOS)
  ```

## Dev

```bash
npm run web          # dev server web
npm run typecheck
npm run test:e2e     # Playwright (TMDB est mocké)
```

Données : [TMDB](https://www.themoviedb.org/) (recherche, affiches, bandes-annonces) et [UPCitemdb](https://www.upcitemdb.com/) (codes-barres).
Les listes sont stockées localement sur l'appareil.

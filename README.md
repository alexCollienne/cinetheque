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

## Fonctionnalités

- **Vidéothèque / À voir / Souhaits** : un film peut être dans plusieurs listes, tout est stocké sur l'appareil.
- **Recherche** (loupe en haut à droite) : titres et synopsis en français.
- **Scan** (icône code-barres) : caméra ou saisie manuelle de l'EAN, puis recherche pré-remplie.
- **Sorties** : calendrier des sorties DVD, Blu-ray et 4K en France sur 3 mois, avec les formats annoncés.
- **Bandes-annonces** : sur chaque fiche film et dans l'onglet *Annonces*, qui regroupe celles de tous tes films.

## Limites connues

- Le scan s'appuie sur UPCitemdb (gratuit, 100 codes/jour) qui bloque les appels depuis un navigateur : sur **web**, un code scanné ouvre une recherche manuelle. Sur Android/iOS, la recherche du titre est automatique.
- Les listes ne sont pas synchronisées entre appareils.
- Le calendrier vient de TMDB : il ne liste que les sorties vidéo que ses contributeurs ont renseignées pour la France, et le format manque souvent. Dans ce cas l'app reprend les formats annoncés dans d'autres pays (en le signalant) ou affiche « Format non précisé ».

Données : [TMDB](https://www.themoviedb.org/) (recherche, affiches, bandes-annonces) et [UPCitemdb](https://www.upcitemdb.com/) (codes-barres).
Les listes sont stockées localement sur l'appareil.

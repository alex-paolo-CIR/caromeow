# Appartement Lille 3D — Surprise de Noël pour Caro

Visite interactive en 3D (Three.js, 100 % autonome sans serveur ni CDN externe), optimisée pour smartphone (iOS / Android) et ordinateur.

## Contenu
- `index.html` : interface responsive, écran d'accueil (déblocage audio mobile) et contrôles tactiles.
- `lib/` : Three.js, OrbitControls et RoomEnvironment embarqués en local.
- `js/` : architecture de l'appartement, mobilier, textures procédurales, chat 3D réaliste, séquence surprise et audio WebAudio.

## Lancer en local ou sur GitHub Pages
- **GitHub Pages** : publier la branche `main` (dossier racine `/`) dans **Settings → Pages**.
- **En local** : servir le dossier avec n'importe quel serveur HTTP statique (ex. `npx serve .` ou `python -m http.server`).

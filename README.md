# Appartement Lille 3D — Surprise de Noël pour Caro

Visite interactive en 3D (Three.js, 100 % autonome sans serveur ni CDN externe), optimisée pour smartphone (iOS / Android) et ordinateur.

## Contenu
- `index.html` : interface responsive, écran d'accueil (déblocage audio mobile) et contrôles tactiles.
- `lib/` : Three.js, OrbitControls et RoomEnvironment embarqués en local.
- `js/` : architecture de l'appartement, mobilier, textures procédurales, chat 3D réaliste, séquence surprise et audio WebAudio.

## Lancer en local ou sur GitHub Pages
- **GitHub Pages** : publier la branche `main` (dossier racine `/`) dans **Settings → Pages**.
- **En local** : servir le dossier avec n'importe quel serveur HTTP statique (ex. `npx serve .` ou `python -m http.server`).

## Création et crédits

- La fausse carte de Noël est dessinée dans `js/card.js` à partir du [modèle de Noël de Castorama](https://www.castorama.fr/carte-cadeau). Aucun bon utilisable n’est émis.
- Le chat de l’accueil est dessiné en SVG. L’écriture [Caveat](https://github.com/googlefonts/caveat) est distribuée sous [SIL OFL 1.1](assets/OFL-Caveat.txt).
- Les bruitages [Fart Blast, Dorky Laugh, Deep Boom Blast, Confused Huh et Metal Pipe Clang](https://goofyahhpictures.com/goofy-ahh-sounds/) sont indiqués [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) dans le catalogue. Le jeu les lit localement et ajuste leur durée, leur vitesse et leur niveau. Pour les entendre en local, utiliser un serveur HTTP.

- Les sept miaulements viennent de [Cat Meows 7x, par Kinoton](https://freesound.org/people/Kinoton/sounds/584895/) ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)). Le jeu sélectionne des passages de l’enregistrement d’un même chat, à vitesse et hauteur d’origine.
- [Grinch](https://sketchfab.com/3d-models/grinch-11dfc975bc9e4d8d8e2017713e628fe7), figurine de [likeastrike](https://sketchfab.com/likeastrike) sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptation pour l’entrée de Caro Meow avec retrait du socle, tête relevée vers la porte, simplification du maillage, ombres de contact, ajustement des couleurs, de l’échelle et du point d’ancrage. Le fichier conserve les crédits dans ses métadonnées.
- Le chargeur GLTFLoader est fourni avec Three.js sous [licence MIT](lib/three-license.txt).

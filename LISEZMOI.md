# Aya

Jeu de plateforme original en pixel art, en 4 stages. Tout (dessins, décors, sons, musiques) est fabriqué par le code : aucune image, aucun fichier audio, aucune bibliothèque.

## Lancer le jeu

1. Décompresser le dossier `aya-jeu`.
2. Double-cliquer sur `index.html`.
3. Choisir un stage avec ← →, puis appuyer sur Entrée (ou toucher le stage).

Sans Internet, le jeu marche aussi : seules les polices changent.

## Commandes

| Action | Clavier | Téléphone |
|---|---|---|
| Se déplacer | ← → ou Q D | ◀ ▶ |
| Sauter (maintenir : plus haut) | Espace, ↑ ou Z | Sauter |
| Lancer un caillou | C, F ou E | Lancer |
| Courir | Maj ou X | Courir |
| Pause | P ou Échap | Pause |

## Les stages

| Stage | Pièges | Ennemis |
|---|---|---|
| 1. La prairie | trous, piques, radeau, îles volantes | slime, hérisson, guêpe |
| 2. La montagne | pont fragile, rochers qui tombent, monte-charge | bélier, aigle, hérisson, guêpe, chauve-souris |
| 3. La neige | glace qui glisse, stalactites, plaques flottantes | pingouin, bonhomme de neige, hérisson, aigle, chauve-souris |
| 4. Le château | lave, jets de flammes, planches fragiles | armure, chauve-souris, puis le crocodile Gorgefeu |

## Les pouvoirs

- **Pot de miel** : Aya grandit. Elle casse les pierres grises et résiste à un coup de plus.
- **Sac de cailloux** : Aya lance des cailloux (3 à la fois). Ils éteignent aussi les boules de feu.
- **Cœur** : une bulle protège Aya d'un coup.

## Battre le crocodile

Un saut sur son dos lui enlève 2 points, un caillou 1 point (il en a 26). Il crache du feu, charge et mord si Aya reste devant sa gueule. Après une charge, il est sonné. Des sacs de cailloux réapparaissent sur les planches.

## Les fichiers

| Fichier | Contenu |
|---|---|
| `index.html`, `css/style.css` | la page et ses boutons |
| `js/1-outils.js` | constantes et fonctions de dessin |
| `js/2-sprites.js` | Aya, ennemis, objets, crocodile |
| `js/3-decors.js` | cases, arbres, ciels, montagnes, château |
| `js/4-stages.js` | le plan des 4 stages |
| `js/5-sons.js` | effets sonores et 5 musiques |
| `js/6-jeu.js` | règles, déplacements, ennemis, crocodile, victoire |
| `js/7-rendu.js` | dessin de chaque image et écrans |
| `js/8-principal.js` | clavier, tactile, boucle du jeu |

## Modifier facilement

- **Un stage** : `js/4-stages.js`. `o.bloc(début, fin, haut)` crée du sol, `o.ennemi('slime', colonne, rangée)` ajoute un ennemi, `o.set(colonne, rangée, 'M')` pose une caisse au miel (`'S'` cailloux, `'H'` cœur, `'C'` gemme).
- **Les couleurs d'Aya** : `PAL_AYA` dans `js/2-sprites.js` (`h` cheveux, `d` robe, `s` peau).
- **La difficulté** : dans `js/6-jeu.js`, `CROC_PV` (vie du crocodile) et `garde.vies : 5` (vies au départ).

Polices : Pixelify Sans, Silkscreen et Atkinson Hyperlegible (Google Fonts, licence OFL).

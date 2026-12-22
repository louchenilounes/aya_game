/* AYA — 1. Constantes et petites fonctions utiles */
'use strict';

const TILE = 16;                 // taille d'une case en pixels
const VW = 480, VH = 272;        // taille de l'écran de jeu
const ROWS = 17;                 // hauteur d'un stage en cases
const SOL_BAS = 14 * TILE;       // hauteur du sol « normal »

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const vers = (v, but, pas) => v < but ? Math.min(v + pas, but) : Math.max(v - pas, but);
const lerp = (a, b, k) => a + (b - a) * k;
const zeros = (n, l) => String(Math.max(0, n | 0)).padStart(l, '0');

// Hasard « fixe » : la même case donne toujours le même nombre (utile pour les textures)
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const RGB = {};
function rgb(h) {
  return RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
}
function melange(a, b, k) {
  const A = rgb(a), B = rgb(b);
  return '#' + [0, 1, 2].map(i => Math.round(lerp(A[i], B[i], k)).toString(16).padStart(2, '0')).join('');
}
function toile(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Peindre une image pixel par pixel : fn reçoit put(x, y, couleur, alpha)
function peindre(w, h, fn) {
  const c = toile(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
  const put = (x, y, col, a) => {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= w || y >= h || !col) return;
    const [r, v, b] = rgb(col), i = (y * w + x) * 4;
    d[i] = r; d[i + 1] = v; d[i + 2] = b; d[i + 3] = a == null ? 255 : a;
  };
  fn(put, w, h);
  g.putImageData(id, 0, 0);
  return c;
}

// Transformer un dessin en texte (une lettre = une couleur) en image
function sprite(lignes, pal) {
  const w = Math.max(...lignes.map(l => l.length));
  return peindre(w, lignes.length, put => {
    lignes.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] !== '.') put(x, y, pal[l[x]]); });
  });
}
function miroir(src) {
  const c = toile(src.width, src.height), g = c.getContext('2d');
  g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0);
  return c;
}
// Les deux sens d'un dessin : [regarde à droite, regarde à gauche]
const deuxSens = (img, versGauche) => versGauche ? [miroir(img), img] : [img, miroir(img)];

// Version toute blanche d'un dessin (éclair quand on touche un ennemi)
function silhouette(src, couleur) {
  const c = toile(src.width, src.height), g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = couleur; g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Forme arrondie faite de plusieurs cercles (arbres, nuages, buissons…)
function boules(w, h, liste, pal) {
  return peindre(w, h, p => {
    const dans = (x, y) => liste.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!dans(x, y)) continue;
      const bord = !dans(x - 1, y) || !dans(x + 1, y) || !dans(x, y - 1) || !dans(x, y + 1);
      let k = 9;
      for (const [cx, cy, r] of liste) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) k = Math.min(k, ((x - cx) + (y - cy)) / r);
      let c = pal.base;
      if (k > 0.55 || (k > 0.35 && ((x + y) & 1))) c = pal.ombre;
      else if (k < -0.75 || (k < -0.55 && ((x + y) & 1))) c = pal.clair;
      if (bord && pal.trait) c = pal.trait;
      p(x, y, c);
    }
  });
}

// Polygone plein : renvoie une fonction « ce point est-il dedans ? »
function dansPoly(pts) {
  return (x, y) => {
    let ok = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  };
}

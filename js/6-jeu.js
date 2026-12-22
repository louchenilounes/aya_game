/* AYA — 6. Le jeu : règles, déplacements, ennemis, crocodile, victoire */
'use strict';

const LETTRE = Array.from({ length: 128 }, (_, i) => String.fromCharCode(i));
const SOLIDE = new Uint8Array(128); for (const t of 'GIWBCMSHE') SOLIDE[t.charCodeAt(0)] = 1;
const DESSUS = new Uint8Array(128); for (const t of '=~') DESSUS[t.charCodeAt(0)] = 1; // planches : on passe par en dessous

// Touches enregistrées à chaque image
const TOUCHES = { gauche: false, droite: false, saut: false, courir: false, lancer: false, sautAppui: false, lancerAppui: false, ok: false };

let W = null;                 // le monde (tout ce qui change pendant un stage)
let etat = 'titre';           // titre, carte, jeu, pause, gagne, perdu, fin
let choix = 0;                // stage choisi sur l'écran titre
let image = 0;                // compteur d'images
let carteT = 0, perduT = 0, nouveauRecord = false;

/* ---------- PETITS EFFETS (poussière, étincelles, textes) ---------- */
let poussieres = [], textes = [], secousse = 0;
function grain(x, y, vx, vy, col, vie, g = 0, taille = 1, genre) { if (!MUET && poussieres.length < 700) poussieres.push({ x, y, vx, vy, col, vie, max: vie, g, taille, genre }); }
const alea = (a, b) => a + Math.random() * (b - a);
function poussiere(x, y, n) { for (let i = 0; i < n; i++) grain(x + alea(-4, 4), y - 1, alea(-0.6, 0.6), -alea(0, 0.6), '#f3e6d6', alea(14, 24), 0.02); }
function etincelles(x, y, cols = ['#ffffff', '#7ff3ff'], n = 10) { for (let i = 0; i < n; i++) { const a = i / n * TAU; grain(x, y, Math.cos(a) * 1.4, Math.sin(a) * 1.4, cols[i % cols.length], 18); } }
function eclats(x, y, col, n = 10, t = 2) { for (let i = 0; i < n; i++) grain(x, y, alea(-1.6, 1.6), -alea(0.4, 2.8), Array.isArray(col) ? col[i % col.length] : col, 26, 0.14, t); }
function texte(x, y, t) { if (!MUET) textes.push({ x, y, t, n: 0 }); }

/* ---------- LE MONDE ---------- */
const TAILLES = { slime: [14, 11], chauve: [12, 8], herisson: [15, 10], guepe: [13, 10], belier: [21, 16], aigle: [20, 9], neige: [14, 20], pingouin: [11, 15], armure: [13, 21] };

function nouvelleAya(x, pieds, garde) {
  const p = { x, y: pieds - 18, w: 10, h: 18, vx: 0, vy: 0, face: 1, sol: true, glace: false, coyote: 0, tampon: 0, elan: false, grande: false, sac: false, bulle: false, inv: 0, mort: 0, fosse: false, pas: 0, radeau: -1, suite: 0, bras: 0, gel: 0 };
  if (garde) { p.sac = garde.sac; p.bulle = garde.bulle; if (garde.grande) { p.grande = true; p.w = 14; p.h = 30; p.y = pieds - 30; } }
  return p;
}
function nouveauMonde(n, garde) {
  const S = STAGES[n]();
  W = {
    n, theme: S.theme, cols: S.cols, large: S.cols * TILE, grille: S.grille, bosses: {}, t: 0,
    temps: S.temps, tempsMax: S.temps, tempsF: 0,
    score: garde ? garde.score : 0, gemmes: garde ? garde.gemmes : 0, vies: garde ? garde.vies : 5, vaincus: garde ? garde.vaincus : 0,
    listeGemmes: S.gemmes.map(([c, r]) => ({ x: c * 16 + 3, y: r * 16 + 3, pris: false })),
    objets: [], sauts: [], cailloux: [], tirs: [], fragiles: {},
    ressorts: S.ressorts.map(([c, r]) => ({ x: c * 16, y: r * 16, n: 0 })),
    radeaux: S.radeaux.map(m => ({ x: m.c * 16, y: m.r * 16, w: 48, axe: m.axe, a: m.de * 16, b: m.a * 16, v: m.v, dx: 0, dy: 0 })),
    chutes: [], flammes: S.flammes.map(([c, r, d]) => ({ x: c * 16, y: r * 16, d })),
    lanterne: S.lanterne ? { x: S.lanterne[0] * 16, y: S.lanterne[1] * 16, on: false } : null,
    coffre: S.coffre ? { x: S.coffre[0] * 16, y: S.coffre[1] * 16, visible: !S.boss, tombe: 0 } : null,
    recharges: S.recharges ? S.recharges.map(([c, r]) => ({ x: c * 16 + 2, y: r * 16 + 2, t: 0 })) : [],
    decor: S.decor, ennemis: [], boss: null, porte: false, bloque: false, cam: 0, annonce: 0,
    depart: { x: S.depart.c * 16, y: S.depart.r * 16 }, p: null, victoire: null,
  };
  const t0 = W.listeGemmes.length; let c = 0; for (const t of W.grille) if (LETTRE[t] === 'C') c++;
  W.gemmesStage = 0; W.totalGemmes = t0 + c; W.vaincusStage = 0;
  peupler(); W.p = nouvelleAya(W.depart.x, W.depart.y, garde);
  W.cam = 0; W.annonce = 0;
  poussieres = []; textes = [];
  preparerDecor();
}
// Remettre les ennemis et les pièges (au début, et après une vie perdue)
function peupler() {
  const S = STAGES[W.n]();
  W.ennemis = S.ennemis.map((e, i) => {
    const [w, h] = TAILLES[e.type], vole = e.type === 'chauve' || e.type === 'guepe' || e.type === 'aigle';
    const y = vole ? e.r * 16 : e.r * 16 - h;
    return { type: e.type, x: e.c * 16 + 1, y, w, h, vx: e.type === 'chauve' ? -0.5 : e.type === 'aigle' ? -1.3 : -0.45, vy: 0, x0: e.c * 16, y0: y, portee: e.range || 40, t: i * 17, actif: false, mode: 'marche', mt: 0, pv: e.type === 'armure' ? 2 : 1, ko: 0, flash: 0 };
  });
  W.chutes = S.chutes.map(([c, r]) => ({ x: c * 16, y: r * 16, y0: r * 16, vy: 0, mode: 'attend', t: 0 }));
  W.tirs = []; W.cailloux = []; W.sauts = []; W.objets = W.objets.filter(o => o.phase === 2);
  W.boss = S.boss ? nouveauCroco(S.boss) : null; W.bloque = false;
  if (W.porte) { for (let r = 10; r < 14; r++) W.grille[r * W.cols + ARENE - 1] = 46; W.porte = false; }
  W.fragiles = {};
  for (let i = 0; i < S.grille.length; i++) if (LETTRE[S.grille[i]] === '~') W.grille[i] = S.grille[i];
}

const tuile = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= W.cols) ? 46 : W.grille[r * W.cols + c];
const estSolide = (c, r) => (c < 0 || c >= W.cols) ? true : (r < 0 || r >= ROWS) ? false : SOLIDE[W.grille[r * W.cols + c]] === 1;
const porte = (c, r) => { const t = tuile(c, r); return SOLIDE[t] === 1 || DESSUS[t] === 1; };
const touche = (a, b, m = 0) => a.x < b.x + b.w - m && a.x + a.w > b.x + m && a.y < b.y + b.h - m && a.y + a.h > b.y + m;
function dansMur(e) {
  for (let r = Math.floor(e.y / 16); r <= Math.floor((e.y + e.h - 0.01) / 16); r++) for (let c = Math.floor(e.x / 16); c <= Math.floor((e.x + e.w - 0.01) / 16); c++) if (estSolide(c, r)) return true;
  return false;
}

/* ---------- DÉPLACEMENTS ET COLLISIONS ---------- */
function bougerX(e, dx) {
  if (!dx) return false;
  e.x += dx;
  const h = Math.floor(e.y / 16), b = Math.floor((e.y + e.h - 0.01) / 16);
  const c = dx > 0 ? Math.floor((e.x + e.w - 0.01) / 16) : Math.floor(e.x / 16);
  for (let r = h; r <= b; r++) if (estSolide(c, r)) { e.x = dx > 0 ? c * 16 - e.w : (c + 1) * 16; return true; }
  return false;
}
// renvoie 1 = posé sur le sol, -1 = tête cognée (c et r donnent la case), 0 = rien
const choc = { c: 0, r: 0 };
function bougerY(e, dy) {
  if (!dy) return 0;
  e.y += dy;
  const g = Math.floor(e.x / 16), d = Math.floor((e.x + e.w - 0.01) / 16);
  if (dy > 0) {
    const r = Math.floor((e.y + e.h - 0.01) / 16), avant = e.y + e.h - dy;
    for (let c = g; c <= d; c++) { const t = tuile(c, r); if (estSolide(c, r) || (DESSUS[t] && avant <= r * 16 + 0.01)) { e.y = r * 16 - e.h; return 1; } }
    return 0;
  }
  const r = Math.floor(e.y / 16); if (r < 0) return 0;
  let nb = 0, prem = -1; for (let c = g; c <= d; c++) if (estSolide(c, r)) { nb++; if (prem < 0) prem = c; }
  if (!nb) return 0;
  if (e === W.p && nb === 1) { // petit coup de pouce si la tête touche juste un coin
    if (prem === g && g !== d && (g + 1) * 16 - e.x <= 5) { const x = e.x; e.x = (g + 1) * 16; if (!dansMur(e)) return 0; e.x = x; }
    if (prem === d && g !== d && e.x + e.w - d * 16 <= 5) { const x = e.x; e.x = d * 16 - e.w; if (!dansMur(e)) return 0; e.x = x; }
  }
  e.y = (r + 1) * 16;
  const m = Math.floor((e.x + e.w / 2) / 16);
  choc.r = r; choc.c = estSolide(m, r) ? m : prem;
  return -1;
}

/* ---------- POUVOIRS ---------- */
function changerTaille(p, grande) {
  const pieds = p.y + p.h, mil = p.x + p.w / 2;
  p.grande = grande; p.w = grande ? 14 : 10; p.h = grande ? 30 : 18; p.x = mil - p.w / 2; p.y = pieds - p.h;
  if (!dansMur(p)) return;
  const x = p.x, y = p.y;
  for (let dy = 0; dy <= 14; dy++) for (const dx of [0, 1, -1, 2, -2, 3, -3, 4, -4]) { p.x = x + dx; p.y = y + dy; if (!dansMur(p)) return; }
  p.x = x; p.y = y;
}
function gagnerVie(x, y) { W.vies++; jouer('vie'); texte(x, y, '+1 VIE'); }
function ajouterGemme() { W.gemmes++; W.gemmesStage++; W.score += 100; jouer('gemme'); if (W.gemmes % 50 === 0) gagnerVie(W.p.x - 6, W.p.y - 12); }
function prendreObjet(o) {
  const p = W.p; etincelles(o.x + 6, o.y + 6, ['#ffd23f', '#ffffff']);
  if (o.type === 'M') { if (p.grande) { W.score += 1000; texte(o.x, o.y - 8, '1000'); jouer('gemme'); } else { changerTaille(p, true); p.gel = 34; jouer('grandit'); texte(o.x - 18, o.y - 30, 'GRANDE AYA !'); } }
  else if (o.type === 'S') { if (p.sac) { W.score += 1000; texte(o.x, o.y - 8, '1000'); jouer('gemme'); } else { p.sac = true; p.gel = 16; jouer('sac'); texte(o.x - 14, o.y - 18, 'CAILLOUX !'); } }
  else { if (p.bulle) { W.score += 1000; texte(o.x, o.y - 8, '1000'); jouer('gemme'); } else { p.bulle = true; jouer('coeur'); texte(o.x - 14, o.y - 18, 'BOUCLIER'); } }
}
function lancerCaillou(p) {
  if (!p.sac || p.bras > 0 || W.cailloux.length >= 3) return;
  p.bras = 14;
  W.cailloux.push({ x: p.x + p.w / 2 - 3 + p.face * 7, y: p.y + (p.grande ? 9 : 6), w: 6, h: 6, vx: p.face * 3.5 + p.vx * 0.35, vy: -1.5, t: 0 });
  jouer('lance');
}

/* ---------- CAISSES ET PIERRES ---------- */
function taperCase(c, r) {
  const i = r * W.cols + c, t = LETTRE[tuile(c, r)];
  if (!'BCMSHE'.includes(t)) return;
  if (t === 'B' && W.p.grande) {
    W.grille[i] = 46; W.score += 50; jouer('casse'); eclats(c * 16 + 8, r * 16 + 8, ['#b9b4c9', '#8f84ad', '#6a6089'], 14, 3);
  } else {
    W.bosses[i] = 8; jouer('tape');
    if (t === 'C') { W.grille[i] = 69; W.sauts.push({ x: c * 16 + 3, y: r * 16 - 10, vy: -3.4, t: 0 }); ajouterGemme(); }
    else if (t === 'M' || t === 'S' || t === 'H') {
      W.grille[i] = 69; jouer('sort');
      // le pouvoir glisse vers la première colonne libre, puis descend jusqu'au sol
      let tc = c, f = r, libre = false;
      for (const d of [1, -1, 2, -2, 3, -3]) {
        if (estSolide(c + d, r) || estSolide(c + d, r - 1)) continue;
        let q = r + 1; while (q < ROWS && !porte(c + d, q)) q++;
        if (q < ROWS && LETTRE[tuile(c + d, q - 1)] !== '^' && LETTRE[tuile(c + d, q - 1)] !== 'L') { tc = c + d; f = q; libre = true; break; }
      }
      W.objets.push({ type: t, x: c * 16 + 2, y: r * 16, haut: r * 16 - 12, cx: libre ? tc * 16 + 2 : c * 16 + 2, cy: libre ? f * 16 - 14 : r * 16 - 13, phase: 0, t: 0 });
    }
  }
  for (const e of W.ennemis) if (vivant(e) && e.x + e.w > c * 16 && e.x < c * 16 + 16 && Math.abs(e.y + e.h - r * 16) < 3) assommer(e, e.x < c * 16 + 8 ? -1 : 1);
}

/* ---------- PRENDRE UN COUP ---------- */
function blesser(recul) {
  const p = W.p; if (p.inv > 0 || p.mort || p.gel > 0) return;
  if (p.bulle) { p.bulle = false; jouer('bulle'); etincelles(p.x + p.w / 2, p.y + p.h / 2, ['#bff6ff', '#ffffff'], 14); }
  else if (p.grande) { changerTaille(p, false); jouer('retrecit'); }
  else if (p.sac) { p.sac = false; jouer('retrecit'); eclats(p.x + 5, p.y + 8, '#b9b4c9', 6, 2); }
  else return mourir(false);
  p.inv = 110; secousse = 5;
  if (recul) { p.vy = -4.4; p.vx = -p.face * 2; p.sol = false; p.radeau = -1; }
}
function mourir(fosse) {
  const p = W.p; if (p.mort) return;
  p.mort = 1; p.fosse = fosse; p.vy = fosse ? 0 : -5.5; p.vx = 0; p.bulle = p.sac = false; if (p.grande) changerTaille(p, false);
  musique.arreter(); jouer('mort'); secousse = 6;
}
function apresMort() {
  W.vies--;
  if (W.vies <= 0) { etat = 'perdu'; perduT = 0; noterRecord(); return; }
  peupler();
  const d = W.lanterne && W.lanterne.on ? W.lanterne : W.depart;
  W.p = nouvelleAya(d.x, d.y); W.p.inv = 60; W.temps = W.tempsMax; W.tempsF = 0; W.annonce = 90;
  W.cam = clamp(W.p.x - VW / 2, 0, W.large - VW); W.cailloux = [];
  musique.vite = false; musique.lancer(W.theme);
}
function noterRecord() { if (W.score > prefs.record) { prefs.record = W.score; nouveauRecord = true; garder('record', String(W.score)); } }

/* ---------- AYA ---------- */
function bougerAya() {
  const p = W.p, K = TOUCHES;
  if (p.mort) {
    p.mort++;
    if (!p.fosse && p.mort > 24) { p.vy = Math.min(p.vy + 0.3, 7); p.y += p.vy; }
    if (p.mort > (p.fosse ? 70 : 130)) apresMort();
    return;
  }
  if (p.inv > 0) p.inv--; if (p.bras > 0) p.bras--;
  const dir = (K.droite ? 1 : 0) - (K.gauche ? 1 : 0), max = K.courir ? 2.7 : 1.6, gl = p.glace && p.sol;
  if (dir) {
    const v = p.vx * dir;
    if (v < 0) { p.vx += dir * (gl ? 0.07 : p.sol ? 0.25 : 0.12); if (p.sol && Math.abs(p.vx) > 1 && W.t % 3 === 0) poussiere(p.x + p.w / 2, p.y + p.h, 1); }
    else p.vx += dir * (gl ? 0.06 : p.sol ? (K.courir ? 0.14 : 0.1) : 0.09);
    if (p.vx * dir > max) p.vx = dir * Math.max(max, v - 0.06);
    p.face = dir;
  } else p.vx = vers(p.vx, 0, gl ? 0.022 : p.sol ? 0.12 : 0.03);

  if (K.sautAppui) p.tampon = 7; else if (p.tampon > 0) p.tampon--;
  if (p.sol) p.coyote = 6; else if (p.coyote > 0) p.coyote--;
  if (p.tampon > 0 && p.coyote > 0) {
    p.vy = -(5.7 + Math.abs(p.vx) * 0.2); p.sol = false; p.coyote = 0; p.tampon = 0; p.radeau = -1; p.elan = false;
    jouer('saut'); poussiere(p.x + p.w / 2, p.y + p.h, 3);
  }
  if (K.lancerAppui) lancerCaillou(p);
  p.vy = Math.min(p.vy + ((p.vy < 0 && (K.saut || p.elan)) ? 0.22 : 0.42), 7);
  if (p.vy >= 0) p.elan = false;

  if (p.radeau >= 0) { const m = W.radeaux[p.radeau]; bougerX(p, m.dx); p.y = m.y - p.h; }
  if (bougerX(p, p.vx)) p.vx = 0;
  const avant = p.y + p.h, chute = p.vy;
  p.sol = false; const ancien = p.radeau; p.radeau = -1;
  const res = bougerY(p, p.vy);
  if (res === 1) { if (chute > 4) poussiere(p.x + p.w / 2, p.y + p.h, 4); p.vy = 0; p.sol = true; }
  else if (res === -1) { p.vy = 0.5; taperCase(choc.c, choc.r); }
  W.radeaux.forEach((m, i) => {
    if (p.vy >= 0 && p.x + p.w > m.x + 1 && p.x < m.x + m.w - 1 && avant <= m.y + Math.max(1, m.dy + 1) + (i === ancien ? 3 : 0) && p.y + p.h >= m.y) { p.y = m.y - p.h; p.vy = 0; p.sol = true; p.radeau = i; }
  });
  for (const s of W.ressorts) if (p.vy > 0 && p.x + p.w > s.x + 2 && p.x < s.x + 14 && avant <= s.y + 8 && p.y + p.h >= s.y + 6) {
    p.y = s.y + 6 - p.h; p.vy = -8.4; p.elan = true; p.sol = false; p.radeau = -1; s.n = 12; p.suite = 0; jouer('ressort');
  }
  // ce qu'il y a sous les pieds
  if (p.sol) {
    p.suite = 0; p.glace = false;
    const r = Math.floor((p.y + p.h + 1) / 16);
    if (p.radeau < 0) for (let c = Math.floor((p.x + 1) / 16); c <= Math.floor((p.x + p.w - 1.01) / 16); c++) {
      const t = LETTRE[tuile(c, r)];
      if (t === 'I') p.glace = true;
      if (t === '~' && !W.fragiles[r * W.cols + c]) W.fragiles[r * W.cols + c] = 1;
    }
    p.pas += Math.abs(p.vx) * 0.13;
  }
  // piques, lave, flammes
  for (let r = Math.floor(p.y / 16); r <= Math.floor((p.y + p.h - 0.01) / 16); r++) for (let c = Math.floor(p.x / 16); c <= Math.floor((p.x + p.w - 0.01) / 16); c++) {
    const t = LETTRE[tuile(c, r)];
    if (t === '^' && p.x + p.w > c * 16 + 2 && p.x < c * 16 + 14 && p.y + p.h > r * 16 + 7) blesser(true);
    if (t === 'L' && p.y + p.h > r * 16 + 5) { eclats(p.x + 5, r * 16 + 3, ['#ff8a1f', '#ffd23f'], 16, 2); jouer('feu'); return mourir(true); }
  }
  for (const f of W.flammes) if (flammeHaut(f) > 14) { const h = flammeHaut(f); if (p.x + p.w > f.x + 3 && p.x < f.x + 13 && p.y + p.h > f.y + 14 - h && p.y < f.y + 14) blesser(true); }
  if (p.y > VH + 8) mourir(true);
}
// Hauteur d'un jet de flammes selon le temps (0 = éteint)
function flammeHaut(f) { const t = (W.t + f.d) % 190; return t < 100 ? 0 : t < 130 ? 5 : t < 138 ? (t - 130) * 7 : t < 180 ? 54 + Math.sin(t) * 3 : (190 - t) * 5; }

/* ---------- ENNEMIS ---------- */
const vivant = e => e.actif && !e.ko && !e.plat;
const POINTS = [100, 200, 400, 800, 1000, 2000];
function compter(e, pts) { W.vaincus++; W.vaincusStage++; W.score += pts; texte(e.x, e.y - 8, String(pts)); }
function assommer(e, sens) { e.ko = 1; e.vy = -3.6; e.vx = sens * 1.1; compter(e, 200); jouer('ecrase'); }
const COULEUR = { slime: '#ff6fa8', chauve: '#7a56a6', herisson: '#6d4a5c', guepe: '#ffc933', belier: '#f6f0ea', aigle: '#8a5427', neige: '#ffffff', pingouin: '#33427a', armure: '#9aa3c4' };
function toucherEnnemi(e, sens) { // touché par un caillou
  eclats(e.x + e.w / 2, e.y + e.h / 2, COULEUR[e.type], 8, 2);
  if (--e.pv > 0) { e.flash = 10; e.mode = 'marche'; e.vx = -sens * 0.8; e.y -= 1; jouer('touche'); W.score += 100; return; }
  assommer(e, sens);
}
function pietiner(e) {
  const p = W.p;
  p.vy = TOUCHES.saut ? -6.6 : -4.4; p.elan = TOUCHES.saut; p.sol = false; p.radeau = -1; p.suite++;
  eclats(e.x + e.w / 2, e.y + 4, COULEUR[e.type], 10, 2); jouer('ecrase');
  if (--e.pv > 0) { e.flash = 14; e.vx = Math.sign(e.vx || -1) * 0.95; e.y += 0; return; }
  if (e.type === 'chauve' || e.type === 'guepe' || e.type === 'aigle') { e.ko = 1; e.vy = 0.5; e.vx = 0; } else { e.plat = 1; }
  if (p.suite >= 7) { W.vaincus++; W.vaincusStage++; gagnerVie(e.x - 4, e.y - 8); } else compter(e, POINTS[p.suite - 1]);
}
function marcher(e, v, demiTour = true) {
  e.vy = Math.min(e.vy + 0.35, 6);
  let mur = bougerX(e, v);
  if (bougerY(e, e.vy) === 1) {
    e.vy = 0;
    const ax = v < 0 ? e.x - 1 : e.x + e.w + 1, r = Math.floor((e.y + e.h + 2) / 16), c = Math.floor(ax / 16);
    if (v && (!porte(c, r) || LETTRE[tuile(c, r - 1)] === '^')) { mur = true; e.x -= v; }
  }
  if (mur && demiTour) e.vx = -e.vx;
  return mur;
}
function bougerEnnemi(e) {
  const p = W.p, dx = p.x + p.w / 2 - (e.x + e.w / 2), dy = p.y + p.h - (e.y + e.h), vu = !p.mort;
  e.mt++;
  switch (e.type) {
    case 'slime': case 'herisson': case 'armure': marcher(e, e.vx); break;
    case 'chauve':
      e.x += e.vx; if (e.x < e.x0 - e.portee) e.vx = Math.abs(e.vx); else if (e.x > e.x0 + e.portee) e.vx = -Math.abs(e.vx);
      e.y = e.y0 + Math.sin(e.t * 0.05 + e.x0) * 11; break;
    case 'guepe':
      if (e.mode === 'marche') {
        e.x = e.x0 + Math.sin(e.t * 0.022) * 34; e.y = e.y0 + Math.sin(e.t * 0.07) * 6; e.vx = Math.cos(e.t * 0.022) || -1;
        if (vu && e.mt > 90 && Math.abs(dx) < 72 && dy > 10 && dy < 150) { e.mode = 'vise'; e.mt = 0; e.vx = Math.sign(dx) || -1; }
      } else if (e.mode === 'vise') { e.x += Math.sin(e.mt * 1.6) * 0.8; if (e.mt > 26) { const d = Math.hypot(dx, dy - 6) || 1; e.mode = 'pique'; e.mt = 0; e.vx = dx / d * 2.3; e.vy = Math.max(0.9, (dy - 6) / d * 2.3); } }
      else if (e.mode === 'pique') { e.x += e.vx; e.y += e.vy; if (e.mt > 62 || estSolide(Math.floor((e.x + 6) / 16), Math.floor((e.y + e.h + 2) / 16))) { e.mode = 'remonte'; e.mt = 0; } }
      else { const cx = e.x0 + Math.sin(e.t * 0.022) * 34; e.x = vers(e.x, cx, 1.3); e.y = vers(e.y, e.y0, 1.1); e.vx = cx - e.x || -1; if (Math.abs(e.y - e.y0) < 7 && Math.abs(e.x - cx) < 4) { e.mode = 'marche'; e.mt = 0; } }
      break;
    case 'aigle':
      e.x += e.vx;
      if (e.x < e.x0 - 130) e.vx = 1.3; else if (e.x > e.x0 + 60) e.vx = -1.3;
      if (e.mode === 'marche') { e.y = e.y0 + Math.sin(e.t * 0.06) * 4; if (vu && e.mt > 80 && dx * e.vx > 0 && Math.abs(dx) < 92 && dy > 16) { e.mode = 'plonge'; e.mt = 0; e.amp = clamp(dy - 8, 20, 150); } }
      else { e.y = e.y0 + e.amp * Math.sin(Math.min(1, e.mt / 96) * Math.PI); if (e.mt >= 96) { e.mode = 'marche'; e.mt = 0; } }
      break;
    case 'belier':
      if (e.mode === 'marche') { marcher(e, e.vx * 0.8); if (vu && e.mt > 50 && Math.abs(dx) < 135 && Math.abs(dy) < 34) { e.mode = 'gratte'; e.mt = 0; e.vx = Math.sign(dx) * 0.45 || -0.45; } }
      else if (e.mode === 'gratte') { marcher(e, 0); if (e.mt % 7 === 0) poussiere(e.x + e.w / 2 - Math.sign(e.vx) * 8, e.y + e.h, 2); if (e.mt > 34) { e.mode = 'charge'; e.mt = 0; } }
      else if (e.mode === 'charge') { if (e.mt % 4 === 0) poussiere(e.x + e.w / 2, e.y + e.h, 1); if (marcher(e, Math.sign(e.vx) * 2.4, false) || e.mt > 85) { e.mode = 'souffle'; e.mt = 0; } }
      else { marcher(e, 0); if (e.mt > 60) { e.mode = 'marche'; e.mt = 0; e.vx = -e.vx; } }
      break;
    case 'neige':
      marcher(e, 0); if (dx) e.vx = Math.sign(dx) * 0.4;
      if (vu && e.mt > 115 && Math.abs(dx) < 185 && Math.abs(dy) < 90) {
        e.mt = 0; e.bras = 22; jouer('neige');
        W.tirs.push({ type: 'boule', x: e.x + e.w / 2 - 3 + Math.sign(dx) * 7, y: e.y + 5, w: 7, h: 7, vx: clamp(dx / 58, -2.5, 2.5), vy: -2.9, g: 0.11, t: 0 });
      }
      if (e.bras > 0) e.bras--; break;
    case 'pingouin':
      if (e.mode === 'marche') { marcher(e, e.vx * 0.9); if (vu && e.mt > 40 && Math.abs(dx) < 120 && Math.abs(dy) < 28) { e.mode = 'plonge'; e.mt = 0; e.vx = Math.sign(dx) * 0.45 || -0.45; e.vy = -2.2; e.y -= 1; } }
      else if (e.mode === 'plonge') { marcher(e, 0); if (e.mt > 22) { e.mode = 'glisse'; e.mt = 0; e.y += 6; e.h = 9; e.x -= 3; e.w = 17; } }
      else { if (marcher(e, Math.sign(e.vx) * 2.0)) e.mt += 20; if (e.mt > 120) { e.mode = 'marche'; e.mt = 0; e.h = 15; e.w = 11; e.x += 3; e.y -= 6; } }
      break;
  }
}
function bougerEnnemis() {
  const p = W.p;
  for (const e of W.ennemis) {
    if (!e.actif) { if (e.x < W.cam + VW + 24 && e.x > W.cam - 60) e.actif = true; else continue; }
    e.t++; if (e.flash > 0) e.flash--;
    if (e.plat) { e.plat++; continue; }
    if (e.ko) { e.ko++; e.vy = Math.min(e.vy + 0.3, 7); e.x += e.vx; e.y += e.vy; continue; }
    bougerEnnemi(e);
  }
  const sol = W.ennemis.filter(e => vivant(e) && (e.type === 'slime' || e.type === 'herisson'));
  for (let i = 0; i < sol.length; i++) for (let j = i + 1; j < sol.length; j++) if (touche(sol[i], sol[j])) { const [a, b] = sol[i].x < sol[j].x ? [sol[i], sol[j]] : [sol[j], sol[i]]; a.vx = -Math.abs(a.vx); b.vx = Math.abs(b.vx); }
  if (!p.mort && !p.gel) for (const e of W.ennemis) {
    if (!vivant(e) || !touche(p, e, 1)) continue;
    const dessus = p.vy > 0 && p.y + p.h - p.vy <= e.y + 7;
    if (dessus && e.type !== 'herisson') { if (!e.flash) pietiner(e); }
    else if (e.type === 'herisson' && dessus) blesser(true);
    else if (!e.flash) blesser(false);
  }
  W.ennemis = W.ennemis.filter(e => !(e.plat > 28) && e.y < VH + 40);
}

/* ---------- PROJECTILES ---------- */
function bougerTirs() {
  const p = W.p;
  for (const s of W.cailloux) {
    s.t++; s.vy += 0.15; s.x += s.vx; s.y += s.vy;
    const c = Math.floor((s.x + 3) / 16), r = Math.floor((s.y + 3) / 16);
    if (estSolide(c, r) || s.t > 120 || s.y > VH) { s.fin = true; if (s.y < VH) { eclats(s.x + 3, s.y + 3, ['#b9b4c9', '#ffffff'], 5, 1); jouer('caillou'); } continue; }
    for (const e of W.ennemis) if (vivant(e) && !e.flash && touche(s, e)) { s.fin = true; toucherEnnemi(e, Math.sign(s.vx)); break; }
    if (!s.fin && W.boss && W.boss.actif && zonesCroco(W.boss).some(z => touche(s, z))) { s.fin = true; eclats(s.x, s.y, ['#b9b4c9', '#ffffff'], 6, 1); toucherCroco(1); }
    if (!s.fin) for (const t of W.tirs) if (touche(s, t)) { s.fin = t.fin = true; etincelles(t.x + t.w / 2, t.y + t.h / 2, t.type === 'boule' ? ['#ffffff', '#c2dbf4'] : ['#ffd23f', '#ff8a1f']); jouer('caillou'); W.score += 50; }
  }
  for (const t of W.tirs) {
    t.t++; t.vy += t.g; t.x += t.vx; t.y += t.vy;
    if (t.type === 'feu' && t.t % 3 === 0) grain(t.x + t.w / 2, t.y + t.h / 2, alea(-0.3, 0.3), -alea(0.1, 0.6), Math.random() < 0.5 ? '#ff8a1f' : '#ffd23f', 18, 0, 2);
    if (t.fin) continue;
    if (!p.mort && touche(p, t, 1)) { t.fin = true; blesser(false); }
    const c = Math.floor((t.x + t.w / 2) / 16), r = Math.floor((t.y + t.h - 1) / 16);
    if (estSolide(c, r)) { t.fin = true; if (t.type === 'boule') eclats(t.x + 3, t.y + 3, ['#ffffff', '#c2dbf4'], 7, 2); else { eclats(t.x + 6, t.y + 5, ['#ff8a1f', '#ffd23f', '#e8402a'], 10, 2); if (t.g > 0) jouer('feu'); } }
    if (t.t > 300 || t.y > VH + 20 || t.x < W.cam - 60 || t.x > W.cam + VW + 60) t.fin = true;
  }
  W.cailloux = W.cailloux.filter(s => !s.fin); W.tirs = W.tirs.filter(t => !t.fin);
}

/* ---------- LE CROCODILE GORGEFEU ---------- */
const CROC_PV = 26;
function nouveauCroco(b) { return { x: b.c * 16 - 66, y: b.r * 16, face: -1, pv: CROC_PV, mode: 'dort', t: 0, actif: false, gueule: 0, pas: 0, inv: 0, flash: 0, n: 0, tirs: 0, but: 60, fin: 0, tour: 0, pres: 0 }; }
// x = milieu du corps, y = sol. Zones qui font mal : le corps et la tête
function zonesCroco(b) {
  const f = b.face;
  return [{ x: b.x - 42, y: b.y - 44, w: 84, h: 44 }, { x: f < 0 ? b.x - 72 : b.x + 26, y: b.y - 48, w: 46, h: 32 }];
}
function toucherCroco(degats) {
  const b = W.boss; if (!b || b.pv <= 0 || b.inv > 0) return;
  b.pv = Math.max(0, b.pv - degats); b.flash = 8; b.inv = degats > 1 ? 100 : 34;
  jouer('touche'); W.score += 100 * degats;
  if (b.pv <= 0) {
    b.mode = 'ko'; b.t = 0; b.gueule = 2; W.tirs = []; W.score += 5000; texte(b.x - 12, b.y - 70, '5000'); musique.arreter(); jouer('rugit'); secousse = 20; W.vaincus++; W.vaincusStage++;
  }
}
function changerCroco(b, mode) { b.mode = mode; b.t = 0; }
function crache(b, vx, vy, g) {
  const f = b.face;
  W.tirs.push({ type: 'feu', x: b.x + f * 66 - 6, y: b.y - 34, w: 11, h: 9, vx: vx * f, vy, g, t: 0 });
  jouer('boule'); for (let i = 0; i < 6; i++) grain(b.x + f * 66, b.y - 30, f * alea(0.5, 2), alea(-1, 1), i % 2 ? '#ffd23f' : '#ff8a1f', 16, 0, 2);
}
function bougerCroco() {
  const b = W.boss, p = W.p; if (!b) return;
  const G = ARENE * 16, D = (ARENE + 30) * 16;
  if (!b.actif) {
    if (p.x > G + 40 && !p.mort) {
      b.actif = true; changerCroco(b, 'reveil'); W.bloque = true; W.porte = true; for (let r = 10; r < 14; r++) W.grille[r * W.cols + ARENE - 1] = 87;
      jouer('choc'); secousse = 8; musique.lancer('croco');
    }
    return;
  }
  b.t++; if (b.inv > 0) b.inv--; if (b.flash > 0) b.flash--;
  const colere = b.pv <= CROC_PV / 2, dx = p.x + p.w / 2 - b.x;
  switch (b.mode) {
    case 'reveil': b.gueule = b.t > 30 && b.t < 95 ? 2 : b.t > 22 ? 1 : 0; if (b.t === 30) { jouer('rugit'); secousse = 26; } if (b.t > 115) { b.gueule = 0; changerCroco(b, 'marche'); } break;
    case 'marche': {
      b.gueule = 0; const v = colere ? 0.95 : 0.65;
      b.x = clamp(b.x + b.face * v, G + 74, D - 74); b.pas += v * 0.09;
      if (dx * b.face < -20) { if (++b.tour > 34) { b.face = -b.face; b.tour = 0; } } else b.tour = 0;
      if (dx * b.face > 0 && Math.abs(dx) < 118 && p.y > b.y - 50) b.pres++; else b.pres = Math.max(0, b.pres - 1);
      if (b.pres > (colere ? 26 : 40)) { b.pres = 0; changerCroco(b, 'mord'); break; }
      if (b.t > (colere ? 70 : 105)) { b.n++; if (dx * b.face < 0) b.face = -b.face; changerCroco(b, b.n % 3 === 0 ? 'gratte' : 'vise'); }
      break;
    }
    case 'mord': // il recule, ouvre la gueule, puis bondit
      b.gueule = b.t < 36 ? 2 : 0;
      if (b.t < 22) b.x -= b.face * 0.7; else if (b.t < 36) b.x += b.face * 4.4;
      if (b.t === 22) jouer('rugit'); if (b.t === 36) { jouer('choc'); secousse = 5; }
      b.x = clamp(b.x, G + 74, D - 74); if (b.t > 62) changerCroco(b, 'marche'); break;
    case 'vise': b.gueule = b.t > 12 ? 1 : 0; if (b.t % 4 === 0) grain(b.x + b.face * 60 + alea(-6, 6), b.y - 30, 0, -0.5, '#ff8a1f', 16, 0, 2); if (b.t > (colere ? 32 : 42)) { b.tirs = 0; changerCroco(b, 'crache'); } break;
    case 'crache': {
      b.gueule = 2; const nb = colere ? 4 : 3, cad = colere ? 24 : 32;
      if (b.t % cad === 1 && b.tirs < nb) {
        b.tirs++;
        if (b.n % 2 === 1) { // boules droites, au ras du sol ou en hauteur
          crache(b, colere ? 2.5 : 2.1, b.tirs % 2 ? 0.28 : -0.42, 0);
        } else { // boules en cloche qui visent Aya
          const d = clamp(Math.abs(dx) - 60, 30, 330); crache(b, d / 62 * (0.85 + 0.15 * b.tirs), -3.3, 0.115);
        }
      }
      if (b.t > nb * cad + 12) { b.gueule = 0; changerCroco(b, 'marche'); }
      break;
    }
    case 'gratte': b.gueule = 1; b.pas += 0.22; if (b.t % 5 === 0) poussiere(b.x - b.face * 40, b.y, 3); if (b.t > (colere ? 38 : 50)) changerCroco(b, 'charge'); break;
    case 'charge': {
      b.gueule = 1; const v = colere ? 3.5 : 3; b.x += b.face * v; b.pas += 0.3; if (b.t % 3 === 0) poussiere(b.x - b.face * 30, b.y, 2);
      if (b.x < G + 74 || b.x > D - 74) { b.x = clamp(b.x, G + 74, D - 74); secousse = 14; jouer('choc'); changerCroco(b, 'sonne'); }
      break;
    }
    case 'sonne': b.gueule = 1; if (b.t > (colere ? 90 : 120)) { b.gueule = 0; b.face = -b.face; changerCroco(b, 'marche'); } break;
    case 'ko':
      if (b.t < 90 && b.t % 9 === 0) { eclats(b.x + alea(-50, 50), b.y - alea(5, 45), ['#ffd23f', '#ff8a1f', '#ffffff'], 12, 3); jouer('caillou'); secousse = 4; }
      if (b.t === 100) { W.coffre.visible = true; W.coffre.tombe = 1; W.coffre.vy = 0; W.coffre.hy = -30; W.coffre.x = clamp(b.x < G + 240 ? b.x + 130 : b.x - 158, G + 40, D - 70); }
      break;
  }
  const c = W.coffre;
  if (c.tombe === 1) { c.vy += 0.25; c.hy += c.vy; if (c.hy >= c.y) { c.hy = c.y; c.tombe = 2; secousse = 8; jouer('choc'); poussiere(c.x + 14, c.y, 12); } }
  // contact avec Aya
  if (b.mode !== 'ko' && !p.mort) for (const z of zonesCroco(b)) if (touche(p, z, 3)) {
    if (p.vy > 0 && p.y + p.h - p.vy <= z.y + 12) {
      p.vy = TOUCHES.saut ? -7.2 : -5.6; p.elan = TOUCHES.saut; p.sol = false; if (p.x + p.w / 2 < b.x) p.vx = Math.min(p.vx, -2.2); else p.vx = Math.max(p.vx, 2.2);
      eclats(p.x + p.w / 2, z.y + 4, ['#ffd23f', '#ffffff'], 10, 2); jouer('ecrase'); toucherCroco(2);
    } else if (b.inv < 60 || b.mode === 'charge' || b.mode === 'mord') blesser(true);
    break;
  }
  // le sac de cailloux revient sur les planches si Aya n'en a plus
  for (const q of W.recharges) {
    if (b.mode === 'ko') { q.la = false; continue; }
    if (q.la) { if (!p.mort && touche(p, { x: q.x, y: q.y, w: 12, h: 12 })) { q.la = false; q.t = 0; prendreObjet({ type: 'S', x: q.x, y: q.y }); } }
    else if (!p.sac && ++q.t > 150) { q.la = true; etincelles(q.x + 6, q.y + 6, ['#ffd23f', '#ffffff']); }
  }
}

/* ---------- LE RESTE DU MONDE ---------- */
function bougerMonde() {
  const p = W.p;
  for (const m of W.radeaux) {
    const ox = m.x, oy = m.y;
    if (m.axe === 'x') { m.x += m.v; if (m.x < m.a) { m.x = m.a; m.v = Math.abs(m.v); } else if (m.x > m.b) { m.x = m.b; m.v = -Math.abs(m.v); } }
    else { m.y += m.v; if (m.y < m.a) { m.y = m.a; m.v = Math.abs(m.v); } else if (m.y > m.b) { m.y = m.b; m.v = -Math.abs(m.v); } }
    m.dx = m.x - ox; m.dy = m.y - oy;
  }
  for (const s of W.ressorts) if (s.n > 0) s.n--;
  for (const k in W.bosses) if (--W.bosses[k] <= 0) delete W.bosses[k];
  // planches fragiles : elles tremblent, tombent, puis reviennent
  for (const k in W.fragiles) {
    const n = ++W.fragiles[k];
    if (n === 34) { W.grille[k] = 46; eclats((k % W.cols) * 16 + 8, Math.floor(k / W.cols) * 16 + 3, ['#b09a7c', '#8e7a62'], 6, 2); jouer('caillou'); }
    if (n > 230) { W.grille[k] = 126; delete W.fragiles[k]; }
  }
  // rochers et stalactites
  for (const c of W.chutes) {
    if (c.mode === 'attend') { if (Math.abs(p.x + p.w / 2 - c.x - 8) < 30 && p.y > c.y && !p.mort) { c.mode = 'tremble'; c.t = 0; } }
    else if (c.mode === 'tremble') { if (++c.t % 6 === 0) grain(c.x + alea(0, 14), c.y + 4, 0, 0.6, '#e8dcd0', 24, 0.05); if (c.t > 34) { c.mode = 'tombe'; c.vy = 0; } }
    else if (c.mode === 'tombe') {
      c.vy = Math.min(c.vy + 0.24, 5.5); c.y += c.vy;
      const z = { x: c.x + 1, y: c.y, w: 13, h: 16 };
      if (!p.mort && touche(p, z, 2)) blesser(false);
      for (const e of W.ennemis) if (vivant(e) && touche(e, z, 1)) assommer(e, 1);
      if (c.y > VH || (c.y > c.y0 + 12 && porte(Math.floor((c.x + 8) / 16), Math.floor((c.y + 15) / 16)))) {
        c.mode = 'casse'; c.t = 0; if (c.y < VH) { eclats(c.x + 8, c.y + 12, W.theme === 'neige' ? ['#ffffff', '#9fdcf2', '#c2dbf4'] : ['#b0826a', '#7a5450', '#e2b790'], 14, 3); jouer('casse'); secousse = 3; }
      }
    } else if (++c.t > 260) { c.mode = 'attend'; c.y = c.y0; c.t = 0; }
  }
  for (const o of W.objets) {
    o.t++;
    if (o.phase === 0) { o.y = Math.max(o.haut, o.y - 0.6); if (o.y <= o.haut) o.phase = 1; }
    else if (o.phase === 1) { o.x = vers(o.x, o.cx, 0.7); if (Math.abs(o.x - o.cx) < 1) o.y = vers(o.y, o.cy, 0.9); if (o.x === o.cx && o.y === o.cy) o.phase = 2; }
  }
  for (const s of W.sauts) { s.t++; s.y += s.vy; s.vy += 0.22; if (s.t === 24) etincelles(s.x + 5, s.y + 5); }
  W.sauts = W.sauts.filter(s => s.t < 24);
}

function pasDeJeu() {
  const p = W.p; W.t++;
  if (p.gel > 0) { p.gel--; if (W.annonce > 0) W.annonce--; return; } // petite pause quand Aya prend un pouvoir
  bougerMonde(); bougerAya();
  if (etat !== 'jeu' || W.p !== p) return;
  bougerEnnemis(); bougerCroco(); bougerTirs();
  if (!p.mort) {
    for (const g of W.listeGemmes) if (!g.pris && p.x < g.x + 10 && p.x + p.w > g.x && p.y < g.y + 10 && p.y + p.h > g.y) { g.pris = true; ajouterGemme(); etincelles(g.x + 5, g.y + 5); }
    for (const o of W.objets) if (o.phase > 0 && touche(p, { x: o.x, y: o.y, w: 12, h: 12 })) { o.pris = true; prendreObjet(o); break; }
    W.objets = W.objets.filter(o => !o.pris);
    const l = W.lanterne;
    if (l && !l.on && p.x + p.w > l.x + 2 && p.x < l.x + 14) { l.on = true; jouer('lanterne'); texte(l.x - 34, l.y - 52, 'POINT DE REPRISE'); etincelles(l.x + 10, l.y - 20, ['#ffd23f', '#fff2b0']); }
    const c = W.coffre;
    if (c && c.visible && c.tombe !== 1 && p.sol && p.x + p.w > c.x + 1 && p.x < c.x + 27 && Math.abs(p.y + p.h - c.y) < 22) return gagner();
    if (++W.tempsF % 60 === 0 && W.temps > 0) { W.temps--; if (W.temps === 60) { jouer('vite'); musique.vite = true; } if (W.temps === 0) mourir(false); }
  }
  if (W.bloque) W.cam = vers(W.cam, ARENE * 16, 4);
  else if (!p.mort) W.cam = clamp(W.cam + (p.x + p.w / 2 - VW / 2 + p.face * 24 - W.cam) * 0.12, 0, W.large - VW);
  if (W.annonce > 0) W.annonce--;
}

/* ---------- VICTOIRE : la danse d'Aya sous la pluie de pièces d'or ---------- */
function gagner() {
  const p = W.p, c = W.coffre, final = W.n === STAGES.length - 1;
  etat = 'gagne'; musique.arreter(); musique.vite = false; jouer('gagne');
  p.vx = p.vy = 0; p.face = 1; p.bulle = false; p.inv = 0;
  const camFin = clamp(c.x + 14 - VW / 2 - (final ? 0 : 20), 0, W.large - VW);
  W.victoire = { t: 0, final, x0: p.x, y0: p.y, cam0: W.cam, cam: camFin, ax: c.x - 44, sol: c.y, pieces: [], nb: 0, total: 0, fond: new Float32Array(VW), avant: new Float32Array(VW), haut: 0, bonus: false, pret: 0 };
  for (const e of W.ennemis) if (e.actif && !e.ko && !e.plat) eclats(e.x + e.w / 2, e.y + e.h / 2, COULEUR[e.type], 10, 2); // les ennemis disparaissent
  W.ennemis = []; W.tirs = []; W.cailloux = [];
  preparerTas();
}
function nouvellePiece(x, y, vx, vy, devant) { W.victoire.pieces.push({ x, y, vx, vy, devant, r: 0, a: Math.random() * 4 }); W.victoire.total++; }
function pasDeVictoire() {
  const v = W.victoire, p = W.p; v.t++; W.t++;
  W.cam = v.t < 40 ? lerp(v.cam0, v.cam, v.t / 40) : v.cam;
  if (v.t <= 30) { const k = v.t / 30; p.x = lerp(v.x0, v.ax, k); p.y = lerp(v.y0, v.sol - p.h, k) - Math.sin(k * Math.PI) * 26; p.sol = false; }
  else { // Aya saute de joie et monte avec le tas d'or
    const i = clamp(Math.round(v.ax + p.w / 2 - v.cam), 4, VW - 5); v.haut = lerp(v.haut, Math.max(0, (v.fond[i - 4] + v.fond[i] + v.fond[i + 4]) / 3 - 3), 0.08);
    p.x = v.ax; const s = (v.t - 30) % 34; p.y = v.sol - v.haut - p.h - (s < 26 ? Math.sin(s / 26 * Math.PI) * (v.final ? 26 : 20) : 0); p.sol = s >= 26; }
  if (v.t === 36) { jouer('coffre'); etincelles(W.coffre.x + 14, W.coffre.y - 16, ['#ffd23f', '#ffffff'], 20); secousse = 5; }
  const cx = W.coffre.x + 14 - v.cam, fin = v.final ? 520 : 340;
  if (v.t > 38 && v.t < fin - 60) for (let i = 0; i < 2; i++) nouvellePiece(cx + alea(-9, 9), v.sol - 14, alea(-2.6, 2.6), -alea(4, 7.4), Math.random() < 0.25);
  if (v.t > 80 && v.t < fin) for (let i = 0; i < (v.final ? 3 : 2); i++) nouvellePiece(alea(0, VW - 8), -alea(8, 40), alea(-0.3, 0.3), alea(0.5, 2), Math.random() < 0.3);
  if (v.t > 44 && v.t < fin && v.t % 34 === 8) for (let i = 0; i < 8; i++) nouvellePiece(p.x + p.w / 2 - v.cam - 4 + (i % 2 ? 10 : -10), p.y - 2, alea(-1.6, 1.6), -alea(2.5, 4.6), i % 3 === 0); // Aya lance des pièces en l'air
  if (v.t % 5 === 0 && v.t > 50 && v.t < fin + 30) jouer('piece');
  for (const q of v.pieces) {
    q.vy = Math.min(q.vy + 0.16, 5.5); q.x += q.vx; q.y += q.vy; q.a += 0.22;
    if (q.x < 0) { q.x = 0; q.vx = Math.abs(q.vx); } if (q.x > VW - 8) { q.x = VW - 8; q.vx = -Math.abs(q.vx); }
    const H = q.devant ? v.avant : v.fond, i = clamp(Math.round(q.x) + 3, 0, VW - 1), base = v.sol + (q.devant ? 7 : 1);
    if (q.vy > 0 && q.y + 7 >= base - H[i]) {
      if (q.r === 0 && q.vy > 1.6) { q.r = 1; q.vy = -q.vy * 0.36; q.y = base - H[i] - 8; continue; }
      // la pièce roule vers le côté le plus bas, puis se pose
      let k = i; for (let n = 0; n < 14; n++) { const g = Math.max(0, k - 4), d = Math.min(VW - 1, k + 4); if (H[g] < H[k] - 1.5 && H[g] <= H[d]) k = g; else if (H[d] < H[k] - 1.5) k = d; else break; }
      const max = q.devant ? 9 : (v.final ? 58 : 40);
      if (H[k] < max) { for (let j = Math.max(0, k - 3); j <= Math.min(VW - 1, k + 3); j++) H[j] += 1.9 - Math.abs(j - k) * 0.25; }
      poserPiece(k - 4, base - H[k] - 5, q.devant); q.fin = true;
    }
  }
  v.pieces = v.pieces.filter(q => !q.fin);
  if (v.final && v.t > 60 && v.t % 30 === 0 && v.t < 1500) feuArtifice();
  if (v.t > 150 && !v.bonus) {
    if (W.temps > 0) { const d = Math.min(W.temps, 4); W.temps -= d; W.score += d * 20; if (v.t % 3 === 0) jouer('compte'); }
    else { v.bonus = true; noterRecord(); }
  }
  if (v.bonus && v.t > 200) v.pret++;
  if (v.pret > 20 && TOUCHES.ok) {
    if (v.final) allerTitre();
    else commencerStage(W.n + 1, { score: W.score, gemmes: W.gemmes, vies: W.vies, vaincus: W.vaincus, grande: p.grande, sac: p.sac, bulle: false });
  }
}
function feuArtifice() {
  const x = W.cam + alea(50, VW - 50), y = alea(36, 100), cols = [['#ffd23f', '#fff2b0'], ['#7ff3ff', '#ffffff'], ['#ff8fb8', '#ffd1e0'], ['#b9ee88', '#ffffff']][Math.floor(Math.random() * 4)];
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, s = alea(1.1, 2.1); grain(x, y, Math.cos(a) * s, Math.sin(a) * s, cols[i % 2], alea(44, 66), 0.025); }
}

/* ---------- ENCHAÎNEMENT DES ÉCRANS ---------- */
function commencerStage(n, garde) { nouveauRecord = false; nouveauMonde(n, garde); etat = 'carte'; carteT = 0; musique.arreter(); }
function allerTitre() { etat = 'titre'; nouveauMonde(choix); musique.arreter(); }
function basculerPause() {
  if (etat === 'jeu') { etat = 'pause'; musique.arreter(); }
  else if (etat === 'pause') { etat = 'jeu'; musique.lancer(W.boss && W.boss.actif ? 'croco' : W.theme); }
}
function choisir(n) { n = (n + STAGES.length) % STAGES.length; if (n === choix) return; choix = n; nouveauMonde(n); jouer('compte'); }

let dirAvant = 0;
function pas() { // une image de jeu (60 par seconde)
  image++;
  if (secousse > 0) secousse--;
  const dir = (TOUCHES.droite ? 1 : 0) - (TOUCHES.gauche ? 1 : 0);
  if (etat === 'titre') { if (dir && dir !== dirAvant) choisir(choix + dir); W.t++; W.cam = 60 + Math.sin(image * 0.004) * 50; if (TOUCHES.ok) commencerStage(choix); }
  else if (etat === 'carte') { if (++carteT > 130 || (carteT > 25 && TOUCHES.ok)) { etat = 'jeu'; carteT = 0; W.annonce = 60; musique.vite = false; musique.lancer(W.theme); } }
  else if (etat === 'jeu') pasDeJeu();
  else if (etat === 'gagne') pasDeVictoire();
  else if (etat === 'perdu') { if (++perduT > 40 && TOUCHES.ok) commencerStage(W.n); }
  dirAvant = dir;
  if (etat !== 'pause') {
    for (const q of poussieres) { q.vie--; q.vy += q.g; q.x += q.vx + (q.genre === 'flotte' ? Math.sin((q.max - q.vie) * 0.07) * 0.35 : 0); q.y += q.vy; }
    poussieres = poussieres.filter(q => q.vie > 0);
    for (const t of textes) { t.n++; t.y -= 0.5; } textes = textes.filter(t => t.n < 55);
  }
  TOUCHES.sautAppui = TOUCHES.lancerAppui = TOUCHES.ok = false;
}

/* AYA — 3. Décors : cases, arbres, ciels et montagnes de chaque stage */
'use strict';

/* ---------- CASES COMMUNES ---------- */
const CASE = {};
function planche16(p, c) {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let k = c.bois;
    if (y === 5 || y === 10 || hash(x, y * 3) < 0.08) k = c.veine;
    if (c.croix && x > 1 && x < 14 && y > 1 && y < 14) { const d = Math.abs(x - y); if (d === 0) k = c.clair; else if (d === 1) k = c.sombre; }
    if (x <= 1 || y <= 1 || x >= 14 || y >= 14) k = c.cadre;
    if ((x === 1 && y > 0 && y < 15) || (y === 1 && x > 0 && x < 15)) k = c.clair;
    if ((x === 14 && y > 0 && y < 15) || (y === 14 && x > 0 && x < 15)) k = c.sombre;
    if ((x === 2 || x === 13) && (y === 2 || y === 13)) k = c.clou;
    if (x === 0 || y === 0 || x === 15 || y === 15) k = c.trait;
    p(x, y, k);
  }
}
CASE.C = peindre(16, 16, p => planche16(p, { bois: '#c98a45', veine: '#a8672f', clair: '#eab06a', sombre: '#7d4a20', cadre: '#a8672f', clou: '#f6dfa0', trait: '#3d220f', croix: true }));
CASE.E = peindre(16, 16, p => planche16(p, { bois: '#6f5246', veine: '#5b4138', clair: '#86675a', sombre: '#463029', cadre: '#5b4138', clou: '#8f7a6c', trait: '#2a1a16' }));
// Caisses dorées : on voit dessus ce qu'il y a dedans
function caisseDoree(motif) {
  const c = toile(16, 16), g = c.getContext('2d');
  g.drawImage(peindre(16, 16, p => {
    planche16(p, { bois: '#fff0c0', veine: '#f3dc9a', clair: '#fff6cf', sombre: '#a86a1c', cadre: '#f2b93c', clou: '#fffbe0', trait: '#4a2a0c' });
  }), 0, 0);
  g.drawImage(motif, 8 - (motif.width >> 1), 8 - (motif.height >> 1));
  return c;
}
CASE.M = caisseDoree(sprite(["..kkkk..", ".kttttk.", ".koyyok.", "koyoooOk", "kowwwwOk", "kowwwwOk", "koooooOk", ".kkkkkk."], { k: '#4a2408', t: '#d98a3a', y: '#ffe27a', o: '#ffae1f', O: '#d97c10', w: '#fff6e0' }));
CASE.S = caisseDoree(sprite([".kkk....", "kGggk...", "kggbkkk.", ".kkkGggk", "..kGgggk", "..kgggbk", "..kggbbk", "...kkkk."], { k: '#241d33', g: '#b9b4c9', G: '#ffffff', b: '#827b99' }));
CASE.H = caisseDoree(sprite([".kk.kk..", "krrkrRk.", "krrrrRk.", "krrrrRk.", ".krrRk..", "..kRk...", "...k...."], { k: '#4a1030', r: '#ff5c8a', R: '#c2336a' }));

CASE.planche = peindre(16, 16, p => {
  for (let x = 0; x < 16; x++) {
    p(x, 0, '#3d220f'); p(x, 1, '#eab06a');
    for (let y = 2; y < 5; y++) p(x, y, hash(x, y) < 0.15 ? '#a8672f' : '#c98a45');
    p(x, 5, '#7d4a20'); p(x, 6, '#3d220f');
  }
  for (const b of [3, 12]) for (let y = 7; y < 10; y++) { p(b, y, '#3d220f'); p(b + 1, y, y === 9 ? '#3d220f' : '#7d4a20'); }
});
CASE.fragile = peindre(16, 16, p => {
  for (let x = 0; x < 16; x++) {
    if (x === 0 || x === 15) continue;
    p(x, 0, '#3a2e2a'); p(x, 1, '#d8c6a8');
    for (let y = 2; y < 5; y++) p(x, y, (x === 5 + (y & 1) || x === 11 - (y & 1)) ? '#3a2e2a' : hash(x, y) < 0.2 ? '#8e7a62' : '#b09a7c');
    p(x, 5, '#3a2e2a');
  }
  p(4, 6, '#3a2e2a'); p(10, 6, '#3a2e2a');
});
CASE.piques = peindre(16, 16, p => {
  for (let i = 0; i < 4; i++) {
    const x0 = i * 4;
    for (let y = 5; y < 13; y++) {
      const h = Math.floor((y - 5) / 7 * 2 + 0.01);
      for (let d = -h; d <= h; d++) p(x0 + 2 + d, y, Math.abs(d) === h && y > 6 ? '#3b3152' : d < 0 ? '#ffffff' : '#a9a2c2');
    }
    p(x0 + 2, 4, '#ffffff');
  }
  for (let x = 0; x < 16; x++) { p(x, 13, '#3b3152'); p(x, 14, '#6a6385'); p(x, 15, '#3b3152'); }
});
const RESSORT = [0, 1].map(bas => peindre(16, 16, p => {
  const t = bas ? 9 : 3;
  for (let x = 1; x < 15; x++) { p(x, 13, '#9a93b4'); p(x, 14, '#6a6385'); p(x, 15, '#2b2440'); }
  for (let y = t + 3; y < 13; y++) for (let x = 4; x < 12; x++) p(x, y, (y - t) % 2 === 0 ? '#e6e1f2' : (x === 4 || x === 11 ? '#5c5577' : null));
  for (let x = 2; x < 14; x++) { p(x, t, '#5a1020'); p(x, t + 1, x < 7 ? '#ffa3ab' : '#ff5c6c'); p(x, t + 2, '#c22f48'); }
  p(1, t + 1, '#5a1020'); p(14, t + 1, '#5a1020');
}));
const RADEAU = {
  bois: peindre(48, 11, p => {
    for (let x = 0; x < 48; x++) {
      p(x, 0, '#3d220f'); p(x, 1, '#eab06a');
      for (let y = 2; y < 6; y++) p(x, y, x % 12 === 0 ? '#7d4a20' : hash(x, y) < 0.12 ? '#a8672f' : '#c98a45');
      p(x, 6, '#7d4a20'); p(x, 7, '#3d220f');
    }
    for (const e of [0, 1, 2, 45, 46, 47]) for (let y = 0; y < 8; y++) p(e, y, e === 0 || e === 47 || y === 0 || y === 7 ? '#2b2440' : '#9a93b4');
    for (let x = 21; x < 27; x++) { p(x, 8, '#2b2440'); p(x, 9, x === 21 || x === 26 ? '#2b2440' : '#ffd166'); if (x > 21 && x < 26) p(x, 10, '#2b2440'); }
  }),
  glace: peindre(48, 12, p => {
    for (let x = 0; x < 48; x++) {
      const b = 7 + Math.floor(hash(x >> 1, 4) * 5);
      for (let y = 0; y < b; y++) p(x, y, y === 0 || x === 0 || x === 47 || y === b - 1 ? '#3f6f9e' : y < 3 ? '#ffffff' : (x + y) % 11 < 2 ? '#e8fbff' : '#9fdcf2');
    }
  }),
  fer: peindre(48, 11, p => {
    for (let x = 0; x < 48; x++) for (let y = 0; y < 9; y++) p(x, y, y === 0 || y === 8 || x === 0 || x === 47 ? '#1c1830' : y === 1 ? '#b9b2d6' : (x % 8 === 4 && y === 4) ? '#ffd166' : x % 8 === 0 ? '#4a4468' : '#77709a');
  }),
};

/* ---------- PETITS DÉCORS ---------- */
const DECO = {};
function arbre(w, h, tronc, feuilles, pal, tx) {
  const c = toile(w, h), g = c.getContext('2d');
  g.drawImage(peindre(w, h, p => {
    for (let y = tronc; y < h; y++) { const l = y > h - 6 ? 4 : 3; for (let x = tx - l; x < tx + l; x++) p(x, y, x === tx - l || x === tx + l - 1 ? '#2e1a14' : x < tx ? '#9a623c' : '#6b3f26'); }
  }), 0, 0);
  g.drawImage(boules(w, h, feuilles, pal), 0, 0);
  return c;
}
DECO.arbre = arbre(48, 66, 34, [[24, 24, 15], [12, 28, 10], [36, 28, 11], [24, 12, 10], [14, 16, 9], [34, 16, 9]], { base: '#5dbb4e', ombre: '#2f8a48', clair: '#b8ec72', trait: '#1d4a30' }, 24);
{ const g = DECO.arbre.getContext('2d'); for (const [x, y] of [[14, 26], [22, 16], [33, 22], [27, 31], [38, 30], [12, 17]]) { g.fillStyle = '#7a1f24'; g.fillRect(x - 1, y - 1, 5, 5); g.fillStyle = '#ff5548'; g.fillRect(x, y, 3, 3); g.fillStyle = '#ffd0c0'; g.fillRect(x, y, 1, 1); } }
DECO.buisson = boules(34, 17, [[8, 11, 6], [17, 9, 8], [26, 11, 6]], { base: '#4fae58', ombre: '#2c7d4c', clair: '#a6e07a', trait: '#1d4a30' });
DECO.caillou = boules(14, 9, [[5, 6, 4], [9, 6, 4]], { base: '#a59db8', ombre: '#736b8c', clair: '#d3cce2', trait: '#3b3152' });
DECO.tournesol = peindre(12, 26, p => {
  for (let y = 10; y < 26; y++) { p(5, y, '#2f8a48'); p(6, y, '#1d5a38'); }
  for (const [x, y] of [[2, 17], [3, 18], [4, 18], [9, 20], [8, 21], [7, 21]]) p(x, y, '#5dbb4e');
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const d = Math.hypot(x - 5.5, y - 5.5), a = Math.atan2(y - 5.5, x - 5.5); if (d < 2.8) p(x, y, '#6b3a1c'); else if (d < 4.6 + Math.cos(a * 8) * 0.9) p(x, y, d > 4.4 ? '#e89a1a' : '#ffd23f'); }
});
DECO.cloture = peindre(32, 14, p => {
  for (const x of [2, 15, 28]) for (let y = 0; y < 14; y++) { p(x - 1, y || 1, '#5a3a20'); p(x, y, y ? '#fff3dc' : '#5a3a20'); p(x + 1, y, y ? '#e0c9a4' : '#5a3a20'); p(x + 2, y || 1, '#5a3a20'); }
  for (const r of [3, 8]) for (let x = 0; x < 32; x++) { if ([1, 2, 3, 4, 14, 15, 16, 17, 27, 28, 29, 30].includes(x)) continue; p(x, r, '#5a3a20'); p(x, r + 1, '#fff3dc'); p(x, r + 2, '#5a3a20'); }
});
DECO.panneau = peindre(18, 22, p => {
  for (let y = 9; y < 22; y++) { p(8, y, '#3d220f'); p(9, y, '#a8672f'); p(10, y, '#3d220f'); }
  for (let y = 1; y < 11; y++) for (let x = 1; x < 17; x++) p(x, y, x === 1 || y === 1 || x === 16 || y === 10 ? '#3d220f' : y === 5 ? '#a8672f' : '#c98a45');
  for (let x = 4; x < 11; x++) p(x, 5, '#fff1d6');
  for (const [x, y] of [[11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [12, 4], [12, 5], [12, 6], [13, 5]]) p(x, y, '#fff1d6');
});
function sapin(neige) {
  return peindre(36, 62, p => {
    for (let y = 50; y < 62; y++) for (let x = 15; x < 21; x++) p(x, y, x === 15 || x === 20 ? '#2e1a14' : x < 18 ? '#8a5836' : '#5f3a24');
    for (const [y0, h, l] of [[2, 18, 9], [14, 20, 13], [30, 22, 16]]) for (let y = 0; y < h; y++) {
      const m = Math.round(y / h * l + (y % 4 === 3 ? 1 : 0));
      for (let d = -m; d <= m; d++) {
        const bord = Math.abs(d) === m || y === h - 1;
        let c = d > m * 0.25 ? '#1f5a4a' : d < -m * 0.4 ? '#4fa678' : '#2f7a5c';
        if (neige && (y < 5 || (y > h - 6 && hash(d + 40, y0) < 0.8) || Math.abs(d) > m - 3)) c = d > m * 0.2 ? '#bcd6f0' : '#ffffff';
        p(18 + d, y0 + y, bord ? (neige ? '#46668f' : '#123a34') : c);
      }
    }
  });
}
DECO.sapin = sapin(false);
DECO.sapinNeige = sapin(true);
DECO.rocher = boules(34, 24, [[11, 15, 9], [22, 14, 10], [17, 10, 8]], { base: '#b0826a', ombre: '#7a5450', clair: '#e2b790', trait: '#46303a' });
DECO.fanions = peindre(64, 40, p => {
  for (const x of [1, 61]) for (let y = 0; y < 40; y++) { p(x, y, '#5a3a28'); p(x + 1, y, '#8a5f40'); }
  const cols = ['#e2405a', '#ffd23f', '#3fa7e0', '#ffffff', '#4fbf6a'];
  for (let x = 3; x < 61; x++) { const y = Math.round(3 + 9 * Math.sin((x - 2) / 59 * Math.PI)); p(x, y, '#5a3a28'); }
  for (let i = 0; i < 7; i++) { const x = 6 + i * 8, y0 = Math.round(3 + 9 * Math.sin((x + 1) / 59 * Math.PI)) + 1; for (let y = 0; y < 7; y++) for (let d = 0; d < 6 - (y > 4 ? (y - 4) * 2 : 0); d++) p(x + d + (y > 4 ? y - 4 : 0), y0 + y, d === 5 ? melange(cols[i % 5], '#2a1a30', 0.3) : cols[i % 5]); }
});
DECO.cristal = peindre(22, 24, p => {
  for (const [cx, h, l] of [[6, 14, 3], [12, 23, 4], [17, 11, 3]]) for (let y = 0; y < h; y++) { const m = y < l ? y : l; for (let d = -m; d <= m; d++) p(cx + d, 24 - h + y, Math.abs(d) === m ? '#3f6f9e' : d < 0 ? '#e8fbff' : '#8fd2ee'); }
});
DECO.congere = boules(40, 14, [[9, 12, 7], [20, 9, 8], [31, 12, 7]], { base: '#f4faff', ombre: '#c3dbf2', clair: '#ffffff', trait: '#8fb3d8' });
DECO.torche = peindre(10, 20, p => { for (let y = 8; y < 20; y++) for (let x = 3; x < 7; x++) p(x, y, x === 3 || x === 6 || y === 19 ? '#1c1220' : '#8a5836'); for (let x = 1; x < 9; x++) { p(x, 8, '#1c1220'); p(x, 9, '#b9b2d6'); p(x, 10, '#1c1220'); } });
DECO.banniere = peindre(22, 54, p => {
  for (let y = 0; y < 54; y++) for (let x = 0; x < 22; x++) {
    const bas = 44 + Math.abs(x - 10.5) * 0.9; if (y > bas) continue;
    const bord = x === 0 || x === 21 || y > bas - 1.2;
    p(x, y, y < 3 ? (y === 1 ? '#ffd23f' : '#7a4206') : bord ? '#5a0f26' : x < 3 || x > 18 ? '#ffd23f' : y % 6 === 0 && x % 6 === 0 ? '#8f1f3c' : '#b52a4a');
  }
  // empreinte de crocodile
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if (Math.hypot(x - 4.5, y - 5) < 4) p(6 + x, 22 + y, '#ffd23f');
  for (const [x, y] of [[6, 16], [10, 14], [14, 16]]) for (let q = 0; q < 5; q++) { p(x, y + q, '#ffd23f'); p(x + 1, y + q, '#ffd23f'); }
});
DECO.tonneau = peindre(16, 20, p => { for (let y = 0; y < 20; y++) { const m = 6 + Math.round(1.8 * Math.sin(y / 19 * Math.PI)); for (let d = -m; d < m; d++) p(8 + d, y, d === -m || d === m - 1 || y === 0 || y === 19 ? '#2e180c' : y === 4 || y === 5 || y === 14 || y === 15 ? '#8d87a6' : (d + 8) % 4 === 0 ? '#7c431c' : d < 0 ? '#c07a40' : '#9a5a2c'); } });
const LANTERNE = [0, 1].map(on => peindre(14, 32, p => {
  for (let y = 4; y < 32; y++) { p(3, y, '#2b1a2f'); p(4, y, '#a86a48'); p(5, y, '#6e4430'); p(6, y, '#2b1a2f'); }
  for (let x = 3; x < 12; x++) { p(x, 3, '#2b1a2f'); p(x, 4, '#6e4430'); }
  p(10, 5, '#2b1a2f');
  for (let y = 6; y < 16; y++) for (let x = 7; x < 14; x++) p(x, y, x === 7 || x === 13 || y === 6 || y === 15 ? '#2b1a2f' : y === 7 ? '#6a4a3a' : on ? (y > 8 && y < 14 && x > 8 && x < 12 ? '#fffbe0' : '#ffd23f') : '#5d5a78');
}));
// Pièges qui tombent
const PIEGE_CHUTE = {
  montagne: boules(18, 17, [[9, 8, 8], [6, 10, 6], [12, 9, 6]], { base: '#b0826a', ombre: '#7a5450', clair: '#e2b790', trait: '#46303a' }),
  neige: peindre(12, 22, p => { for (let y = 0; y < 22; y++) { const m = Math.max(0, Math.round(5 * (1 - y / 21))); for (let d = -m; d <= m; d++) p(6 + d, y, Math.abs(d) === m ? '#3f6f9e' : d < 0 ? '#ffffff' : '#9fdcf2'); } }),
};

/* ---------- THÈMES DES STAGES ---------- */
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
function ciel(pal, expo) {
  return peindre(VW, VH, p => {
    for (let y = 0; y < VH; y++) {
      const t = Math.pow(y / (VH - 1), expo) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(t)), f = t - i;
      for (let x = 0; x < VW; x++) p(x, y, f > (BAYER[y & 3][x & 3] + 0.5) / 16 ? pal[i + 1] : pal[i]);
    }
  });
}
function disque(r, a, b) { return peindre(r * 2 + 2, r * 2 + 2, p => { for (let y = 0; y < r * 2 + 2; y++) for (let x = 0; x < r * 2 + 2; x++) { const d = Math.hypot(x - r - 0.5, y - r - 0.5); if (d < r) p(x, y, d < r - 4 ? a : b); } }); }
const TAU = Math.PI * 2;
// Collines rondes qui se répètent sans coupure
function collines(w, H, c1, c2, c3, arbres) {
  return peindre(w, VH, p => {
    for (let x = 0; x < w; x++) { const h = Math.round(H(x)), jour = H(x + 1) > H(x); for (let y = h; y < VH; y++) p(x, y, y < h + 2 ? c1 : (y < h + 10 && (jour || ((x + y) & 1))) ? c2 : (y > h + 40 && ((x + y) & 1) && y % 3 === 0) ? c2 : c3); }
    if (arbres) for (let i = 0; i < arbres.n; i++) {
      const x = Math.round(i * w / arbres.n + hash(i, 3) * 16), y = Math.round(H(x)) + 3;
      if (arbres.rond) { const r = 5 + Math.floor(hash(i, 5) * 5); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) p(((x + dx) % w + w) % w, y - r - 3 + dy, dx + dy < -r * 0.5 ? arbres.clair : arbres.col); for (let q = 0; q < 4; q++) p(x % w, y - 3 + q, arbres.col); }
      else { const h = Math.round(16 + hash(i, 4) * 16); for (let dy = 0; dy < h; dy++) { const m = Math.floor(dy / h * 6 + (dy % 4 === 3 ? 1 : 0)); for (let d = -m; d <= m; d++) p(((x + d) % w + w) % w, y - h + dy, arbres.clair && (dy < 4 || Math.abs(d) >= m - 1) ? arbres.clair : arbres.col); } }
    }
  });
}
// Montagnes pointues avec un sommet enneigé
function pics(w, liste, cJour, cOmbre, cNeige, cNeigeO) {
  return peindre(w, VH, p => {
    for (const [cx, sommet, pente] of liste) for (let y = sommet; y < VH; y++) {
      const m = Math.round((y - sommet) * pente), arete = Math.round((y - sommet) * 0.12 + 3 * Math.sin(y * 0.35));
      for (let d = -m; d <= m; d++) {
        const x = ((cx + d) % w + w) % w;
        const neige = y - sommet < 26 + 8 * Math.sin(d * 0.6) + 5 * Math.sin(d * 0.23 + cx);
        const jour = d < arete + (hash(d, y >> 2) < 0.12 ? 3 : 0);
        p(x, y, neige ? (jour ? cNeige : cNeigeO) : jour ? cJour : cOmbre);
      }
    }
  });
}
const NUAGE = pal => [
  boules(64, 22, [[13, 14, 8], [27, 10, 10], [43, 12, 9], [54, 15, 6]], pal),
  boules(44, 16, [[10, 10, 6], [22, 8, 7], [33, 10, 6]], pal),
  boules(30, 12, [[8, 8, 5], [17, 6, 6], [24, 8, 4]], pal),
];

const THEMES = {
  prairie: {
    nom: 'LA PRAIRIE', sol: 'terre', radeau: 'bois', particules: 'pollen',
    terre: ['#a5673c', '#b87848', '#8f5632'], fond: '#6a3b22', caillou: '#d39a68',
    herbe: ['#d4f77e', '#7fd350', '#3f9a48'], bordHerbe: '#2f7a40', fleurs: ['#ffffff', '#ffd23f', '#ff7fae', '#a98cff'],
    faire() {
      return {
        ciel: ciel(['#3fa9e8', '#5cbcf0', '#84d1f5', '#b0e3f6', '#dcf3ee', '#fff3cf'], 1.05),
        astre: { img: disque(24, '#fffbe0', '#ffe79a'), x: 372, y: 34, par: 0.02 },
        nuages: NUAGE({ base: '#ffffff', ombre: '#cfe6f7', clair: '#ffffff', trait: null }),
        couches: [
          { par: 0.1, img: collines(960, x => 158 + 18 * Math.sin(TAU * 2 * x / 960 + 0.5) + 10 * Math.sin(TAU * 5 * x / 960 + 1.3), '#b5e3cf', '#9fd6c4', '#8ecab9') },
          { par: 0.26, img: collines(720, x => 190 + 13 * Math.sin(TAU * 3 * x / 720) + 6 * Math.sin(TAU * 7 * x / 720 + 2), '#a8e07e', '#86cf74', '#6fbe6c', { n: 16, rond: true, col: '#4d9f5c', clair: '#7cc866' }) },
        ],
      };
    },
  },
  montagne: {
    nom: 'LA MONTAGNE', sol: 'terre', radeau: 'bois', particules: 'vent',
    terre: ['#a8735e', '#ba8468', '#8c5b52'], fond: '#573642', caillou: '#dba981', strates: true,
    herbe: ['#f3e08a', '#c9b34e', '#8a8a3e'], bordHerbe: '#6a5a34', fleurs: ['#ffffff', '#ffb347', '#d98cff'],
    faire() {
      return {
        ciel: ciel(['#5a78d6', '#8b93e4', '#c3a4df', '#f2b5c0', '#ffd0a0', '#ffe9b8'], 0.95),
        astre: { img: disque(30, '#fff6cf', '#ffdf9a'), x: 96, y: 92, par: 0.02 },
        nuages: NUAGE({ base: '#fff0ea', ombre: '#efc2cb', clair: '#ffffff', trait: null }),
        couches: [
          { par: 0.08, img: pics(960, [[90, 92, 0.95], [260, 62, 0.85], [430, 104, 1], [600, 74, 0.9], [770, 96, 0.95], [890, 70, 0.8]], '#a58fc4', '#8573ae', '#fff6f4', '#d5c8ea') },
          { par: 0.2, img: pics(800, [[60, 142, 1.1], [200, 118, 0.9], [350, 150, 1.2], [500, 124, 1], [660, 138, 1.1], [760, 156, 1.2]], '#b5789a', '#8d5a86', '#ffe9e2', '#dcb4c8') },
          { par: 0.36, img: collines(640, x => 206 + 10 * Math.sin(TAU * 3 * x / 640) + 6 * Math.sin(TAU * 7 * x / 640 + 2), '#8d6a86', '#7a5878', '#6c4c6c', { n: 20, col: '#553c5e' }) },
        ],
      };
    },
  },
  neige: {
    nom: 'LA NEIGE', sol: 'terre', radeau: 'glace', particules: 'neige',
    terre: ['#6f86b4', '#7d95c2', '#6076a4'], fond: '#3f5080', caillou: '#a9c0e2', neige: true,
    herbe: ['#ffffff', '#f4faff', '#c3dbf2'], bordHerbe: '#a9c8e8', fleurs: null,
    faire() {
      return {
        ciel: ciel(['#4f6fc0', '#6f90d6', '#97b4e6', '#c0d3f0', '#e6e4f4', '#ffe6e6'], 0.9),
        astre: { img: disque(20, '#ffffff', '#eaf2ff'), x: 330, y: 40, par: 0.02 },
        aurore: true,
        nuages: NUAGE({ base: '#eef5ff', ombre: '#c6d8f0', clair: '#ffffff', trait: null }),
        couches: [
          { par: 0.09, img: pics(960, [[70, 100, 1], [220, 70, 0.9], [390, 110, 1.1], [540, 80, 0.95], [700, 100, 1], [860, 74, 0.85]], '#a9c1e6', '#8aa5d4', '#ffffff', '#d3e2f7') },
          { par: 0.26, img: collines(720, x => 192 + 12 * Math.sin(TAU * 2 * x / 720 + 1) + 7 * Math.sin(TAU * 5 * x / 720), '#ffffff', '#e3eefb', '#cfdff4', { n: 24, col: '#6b8dbb', clair: '#f4faff' }) },
        ],
      };
    },
  },
  chateau: {
    nom: 'LE CHÂTEAU', sol: 'dalle', radeau: 'fer', particules: 'braise',
    faire() {
      const mur = peindre(480, VH, p => {
        for (let y = 0; y < VH; y++) for (let x = 0; x < 480; x++) {
          const r = Math.floor(y / 12), dx = (x + (r & 1 ? 12 : 0)) % 480, b = Math.floor(dx / 24), px = dx % 24, py = y % 12;
          const n = hash(b + 7, r);
          let c = n < 0.25 ? '#5a4c7c' : n > 0.85 ? '#6e5f94' : '#645588';
          if (px === 0 || py === 0) c = '#463a66'; else if (py === 1) c = '#78699f';
          p(x, y, c);
        }
        for (const cx of [80, 320]) { // grandes fenêtres avec la lune
          for (let y = 44; y < 150; y++) for (let x = -24; x <= 24; x++) {
            const arc = y < 70 ? Math.sqrt(Math.max(0, 1 - ((70 - y) / 26) ** 2)) * 24 : 24;
            if (Math.abs(x) > arc) continue;
            const bord = Math.abs(x) > arc - 4 || y > 145 || y < 48;
            const t = (y - 44) / 106;
            let c = t < 0.33 ? '#33408c' : t < 0.66 ? '#4c62b4' : '#7f97d8';
            if (hash(cx + x, y) > 0.99) c = '#ffffff';
            if (cx === 320 && Math.hypot(x + 4, y - 80) < 11) c = '#fff6cf';
            if (Math.abs(x) < 1 || y === 100 || y === 101) c = '#2f2650';
            p(cx + x, y, bord ? (Math.abs(x) > arc - 1.5 ? '#2f2650' : '#8d7fb4') : c);
          }
        }
        for (const cx of [200, 440]) for (let y = 0; y < VH; y++) { // colonnes
          const large = y < 26 || y > 208 ? 17 : 12;
          for (let d = -large; d <= large; d++) { const k = d / large; p(cx + d, y, Math.abs(d) === large ? '#2f2650' : y === 25 || y === 209 ? '#2f2650' : k < -0.5 ? '#a597cc' : k < 0.25 ? '#8475ae' : '#64568e'); }
        }
      });
      return { ciel: null, couches: [{ par: 0.45, img: mur }], nuages: null };
    },
  },
};

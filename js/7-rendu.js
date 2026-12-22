/* AYA — 7. Le dessin de chaque image */
'use strict';

const ecran = document.getElementById('jeu');
const ctx = ecran.getContext('2d');
ctx.imageSmoothingEnabled = false;
const PETIT = '8px Silkscreen, "Courier New", monospace';
const MOYEN = '700 20px "Pixelify Sans", "Courier New", monospace';
const GRAND = '700 34px "Pixelify Sans", "Courier New", monospace';
const GEANT = '700 72px "Pixelify Sans", "Courier New", monospace';
let tactile = false;

const themesPrets = {};
let decorFixe = null, tasFond = null, tasAvant = null, torches = [];
const NUAGES = [[60, 34, 0.06, 0], [380, 62, 0.035, 1], [640, 30, 0.07, 2], [900, 74, 0.03, 0], [1180, 44, 0.05, 1]];

/* ---------- PRÉPARER LE DÉCOR D'UN STAGE (dessiné une seule fois) ---------- */
function preparerDecor() {
  const th = THEMES[W.theme];
  if (!themesPrets[W.theme]) themesPrets[W.theme] = th.faire();
  const c = decorFixe = toile(W.large, VH), g = c.getContext('2d'), G = W.grille;
  torches = [];
  const est = (x, y, t) => x >= 0 && x < W.cols && y >= 0 && y < ROWS && LETTRE[G[y * W.cols + x]] === t;
  const solHaut = col => { for (let r = 2; r < ROWS; r++) if ('GI'.includes(LETTRE[G[r * W.cols + col]]) && !'GIW'.includes(LETTRE[G[(r - 1) * W.cols + col]])) return r; return ROWS; };
  for (const [nom, col, haut] of W.decor) {
    const img = DECO[nom]; if (haut != null) { g.drawImage(img, col * 16 + 8 - (img.width >> 1), haut * 16); if (nom === 'torche') torches.push([col * 16 + 8, haut * 16 + 6]); continue; }
    const y = solHaut(col) * 16; if (y < VH) g.drawImage(img, col * 16 + 8 - (img.width >> 1), y - img.height + 2);
  }
  // trous : on assombrit le bas pour bien voir le vide
  if (W.theme !== 'chateau') for (let k = 0; k < W.cols; k++) { let vide = true; for (let r = 14; r < ROWS; r++) if ('GIW'.includes(LETTRE[G[r * W.cols + k]])) vide = false; if (vide) { const gr = g.createLinearGradient(0, 196, 0, VH); gr.addColorStop(0, 'rgba(24,16,44,0)'); gr.addColorStop(1, 'rgba(24,16,44,0.8)'); g.fillStyle = gr; g.fillRect(k * 16, 196, 16, VH - 196); } }
  const im = g.getImageData(0, 0, W.large, VH), d = im.data;
  const put = (x, y, col) => { if (x < 0 || y < 0 || x >= W.large || y >= VH) return; const [r, v, b] = rgb(col), i = (y * W.large + x) * 4; d[i] = r; d[i + 1] = v; d[i + 2] = b; d[i + 3] = 255; };
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < W.cols; k++) {
    const t = LETTRE[G[r * W.cols + k]];
    if (t !== 'G' && t !== 'I' && t !== 'W') continue;
    const haut = !est(k, r - 1, t) && r > 0, bas = r < ROWS - 1 && !est(k, r + 1, t), ga = k > 0 && !est(k - 1, r, t), dr = k < W.cols - 1 && !est(k + 1, r, t);
    for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) {
      const X = k * 16 + px, Y = r * 16 + py; let col;
      if (t === 'I') { // glace
        const l = (X + Y * 2) % 37; col = l < 3 ? '#f2fdff' : l < 6 ? '#c8f0fb' : hash(X >> 1, Y >> 1) < 0.1 ? '#86c8e6' : '#9fdcf2';
        if (haut && py < 3) col = py === 0 ? '#ffffff' : '#e8fbff'; if ((ga && px === 0) || (dr && px === 15) || (bas && py === 15)) col = '#3f6f9e';
      } else if (t === 'W' || th.sol === 'dalle') { // pierre taillée
        const pal = W.theme === 'chateau' ? ['#8d82ab', '#7c7199', '#b3a9cf', '#574c74', '#2a2140'] : W.theme === 'neige' ? ['#7d95c2', '#6c84b2', '#a9c0e2', '#4f6596', '#2f3f6a'] : ['#a07060', '#8c5e54', '#c99a7c', '#6a4448', '#3f2834'];
        const L = 32, rg = Math.floor(Y / 8), bx = (X + (rg & 1 ? 16 : 0)) % L, by = Y % 8, bn = Math.floor((X + (rg & 1 ? 16 : 0)) / L);
        col = hash(bn, rg) < 0.3 ? pal[1] : pal[0]; if (hash(X, Y) < 0.05) col = pal[1];
        if (bx === 0 || by === 0) col = pal[3]; else if (by === 1 || bx === 1) col = pal[2];
        if (haut && py < 4) col = py === 0 ? '#e6def8' : py === 3 ? pal[4] : pal[2]; if (haut && t === 'W' && W.theme !== 'chateau' && py < 4) col = pal[2];
        if ((ga && px === 0) || (dr && px === 15) || (bas && py === 15)) col = pal[4];
        if (W.theme === 'neige' && t === 'W' && bas && py > 11 && hash(X, 5) < 0.6) col = '#ffffff';
      } else { // terre + herbe (ou neige)
        const n = hash(X >> 1, Y >> 1); col = n < 0.33 ? th.terre[2] : n < 0.8 ? th.terre[0] : th.terre[1];
        if (th.strates) { const s = (Y + Math.round(3 * Math.sin(X * 0.06))) % 22; if (s < 2) col = th.fond; else if (s < 4) col = th.caillou; }
        else if (hash(X >> 2, Y >> 2) < 0.06) col = ((X & 3) === 0 || (Y & 3) === 3) ? th.fond : th.caillou;
        if (haut) {
          const e = (th.neige ? 6 : 4) + (hash(X >> 1, 1) < 0.4 ? 1 : 0) + (hash(X >> 2, 2) < 0.35 ? (th.neige ? 3 : 1) : 0);
          if (py === 0) col = th.herbe[0]; else if (py < e - 1) col = th.herbe[1]; else if (py === e - 1) col = th.herbe[2]; else if (py === e) col = th.fond;
        }
        if ((ga && px === 0) || (dr && px === 15)) col = haut && py < 6 ? th.bordHerbe : th.fond;
        if (bas && (py === 15 || (py === 14 && hash(X, 3) < 0.35))) col = th.fond;
      }
      put(X, Y, col);
    }
    if (t === 'G' && haut && th.sol === 'terre' && !th.neige) for (let px = 0; px < 16; px++) {
      const X = k * 16 + px, y0 = r * 16;
      if (hash(X, 5) < 0.32) put(X, y0 - 1, th.herbe[1]); if (hash(X, 6) < 0.1) { put(X, y0 - 1, th.herbe[1]); put(X, y0 - 2, th.herbe[0]); }
      if (px === 6 && th.fleurs && hash(k, 9) < 0.4) { const f = th.fleurs[Math.floor(hash(k, 11) * th.fleurs.length)]; put(X, y0 - 1, th.herbe[2]); put(X, y0 - 2, th.herbe[2]); put(X - 1, y0 - 3, f); put(X + 1, y0 - 3, f); put(X, y0 - 4, f); put(X, y0 - 3, '#ffb03a'); }
    }
    if (bas && t === 'G' && th.sol === 'terre') for (let px = 1; px < 15; px++) { const X = k * 16 + px; if (hash(X, 8) < 0.16) for (let q = 0; q < 1 + Math.floor(hash(X, 9) * 3); q++) put(X, r * 16 + 16 + q, th.fond); }
  }
  g.putImageData(im, 0, 0);
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < W.cols; k++) { const t = LETTRE[G[r * W.cols + k]]; if (t === '=') g.drawImage(CASE.planche, k * 16, r * 16); else if (t === '^') g.drawImage(CASE.piques, k * 16, r * 16); }
}
function preparerTas() { tasFond = toile(VW, VH); tasAvant = toile(VW, VH); }
function poserPiece(x, y, devant) { if (MUET) return; const g = (devant ? tasAvant : tasFond).getContext('2d'); g.drawImage(IMG.piece[Math.floor(Math.random() * 2)], Math.round(x), Math.round(y)); }

/* ---------- TEXTES ET CADRES ---------- */
function ecrire(t, x, y, col = '#ffffff', align = 'left', font = PETIT, ombre = '#1b1226') {
  ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'top';
  if (ombre) { ctx.fillStyle = ombre; const e = font === GEANT ? 4 : font === GRAND ? 2 : 1; for (const [dx, dy] of font === PETIT ? [[1, 1]] : [[e, e], [-1, 0], [1, 0], [0, -1], [0, e]]) ctx.fillText(t, x + dx, y + dy); }
  ctx.fillStyle = col; ctx.fillText(t, x, y);
}
function cadre(x, y, w, h, bord = '#ffd23f') {
  ctx.fillStyle = 'rgba(27,18,38,0.88)'; ctx.fillRect(x + 2, y, w - 4, h); ctx.fillRect(x, y + 2, w, h - 4);
  ctx.fillStyle = bord; ctx.fillRect(x + 2, y, w - 4, 2); ctx.fillRect(x + 2, y + h - 2, w - 4, 2); ctx.fillRect(x, y + 2, 2, h - 4); ctx.fillRect(x + w - 2, y + 2, 2, h - 4);
}
function repeter(img, dec) { let x = -Math.round(((dec % img.width) + img.width) % img.width); while (x < VW) { ctx.drawImage(img, x, 0); x += img.width; } }
function lueur(x, y, r, coul) { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, coul); g.addColorStop(1, coul.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

/* ---------- AYA ---------- */
function dessinerAya(cx) {
  const p = W.p; if (!p) return;
  if (p.inv > 0 && !p.mort && (image >> 2) % 2) return;
  let grande = p.grande; if (p.gel > 0 && !(p.gel < 17 && !p.grande)) grande = p.grande && ((p.gel >> 2) % 2 === 0 || p.gel < 8);
  const jeu = AYA[p.sac ? 1 : 0][grande ? 'grande' : 'petite'];
  let pose = 'repos', sens = p.face > 0 ? 0 : 1;
  if (p.mort) pose = 'aie';
  else if (etat === 'gagne') { pose = W.victoire.t < 31 ? 'saut' : 'joie'; if (pose === 'joie') sens = Math.floor((W.victoire.t - 30) / 34) % 2; }
  else if (p.bras > 0) pose = 'lancer';
  else if (!p.sol) pose = 'saut';
  else if (Math.abs(p.vx) > 0.15) pose = ['course1', 'course2', 'course3', 'course2'][Math.floor(p.pas) % 4];
  else if (image % 190 < 7) pose = 'clin';
  const img = jeu[pose][sens], x = Math.round(p.x + p.w / 2 - img.width / 2 - cx), y = Math.round(p.y + p.h - img.height);
  if (p.mort && !p.fosse) { ctx.save(); ctx.translate(x + 8, y + 10); ctx.rotate(Math.min(p.mort * 0.08, Math.PI)); ctx.drawImage(img, -8, -10); ctx.restore(); }
  else if (!(p.mort && p.fosse)) ctx.drawImage(img, x, y);
  if (p.bulle && !p.mort) { ctx.globalAlpha = 0.75 + 0.25 * Math.sin(image * 0.15); const t = p.grande ? 48 : 34; ctx.drawImage(IMG.bulle, Math.round(p.x + p.w / 2 - t / 2 - cx), Math.round(p.y + p.h / 2 - t / 2), t, t); ctx.globalAlpha = 1; }
}

/* ---------- ENNEMIS ---------- */
function dessinerEnnemi(e, cx) {
  let img, dy = 0; const d = e.vx > 0 ? 0 : 1, b = (e.t >> 3) & 1;
  switch (e.type) {
    case 'slime': case 'herisson': img = IMG[e.type][d]; dy = b; break;
    case 'chauve': case 'guepe': case 'aigle': img = IMG[e.type][e.type === 'guepe' ? (e.t >> 1) & 1 : e.mode === 'plonge' && e.mt < 48 ? 1 : b][d]; break;
    case 'belier': img = IMG.belier[e.mode === 'charge' ? (e.t >> 2) & 1 : e.mode === 'marche' ? (e.t >> 4) & 1 : 0][d]; if (e.mode === 'gratte') dy = (e.t >> 2) & 1; break;
    case 'neige': img = IMG.neige[e.bras > 0 ? 1 : 0][d]; if (e.mt > 95) dy = (e.t >> 1) & 1; break;
    case 'pingouin': img = IMG.pingouin[e.mode === 'glisse' ? 1 : 0][d]; if (e.mode === 'marche') dy = b; break;
    case 'armure': img = (e.pv > 1 ? IMG.armure : IMG.armure2)[(e.t >> 4) & 1][d]; break;
  }
  if (e.flash > 0 && (e.flash >> 1) % 2) img = silhouette(img, '#ffffff');
  const x = Math.round(e.x + e.w / 2 - img.width / 2 - cx), y = Math.round(e.y + e.h - img.height) + (e.type === 'aigle' ? 4 : e.type === 'guepe' ? 1 : 0);
  if (e.plat) { const k = Math.max(0.28, 1 - e.plat * 0.2), h = Math.round(img.height * k); ctx.drawImage(img, x - 2, Math.round(e.y + e.h) - h, img.width + 4, h); return; }
  if (e.ko) { ctx.save(); ctx.translate(x, y + img.height); ctx.scale(1, -1); ctx.drawImage(img, 0, 0); ctx.restore(); return; }
  ctx.drawImage(img, x, y - dy);
  if (e.mode === 'gratte' || e.mode === 'vise') ecrire('!', x + img.width / 2, y - 11, '#ffd23f', 'center');
  if (e.type === 'belier' && e.mode === 'souffle') for (let i = 0; i < 3; i++) { const a = image * 0.1 + i * 2.1; ctx.fillStyle = '#ffd23f'; ctx.fillRect(Math.round(x + img.width / 2 + Math.cos(a) * 9), Math.round(y - 4 + Math.sin(a) * 3), 2, 2); }
}
function dessinerCroco(cx) {
  const b = W.boss; if (!b) return;
  const colere = b.pv <= CROC_PV / 2, etatC = b.mode === 'sonne' || b.mode === 'ko' ? 'sonne' : '';
  let img = dessinCroc(b.gueule, Math.floor(b.pas) % 4, colere, etatC)[b.face > 0 ? 0 : 1];
  if (b.flash > 0 && (b.flash >> 1) % 2) img = silhouette(img, '#fff4d0');
  const tremble = b.mode === 'gratte' || b.mode === 'vise' || (b.mode === 'mord' && b.t < 22) ? ((image >> 1) & 1) : 0;
  const x = Math.round(b.x - CROC_W / 2 - cx) + tremble, y = b.y - CROC_H + 1 + (b.mode === 'marche' ? (Math.floor(b.pas * 2) & 1) : 0);
  if (b.gueule === 2 && b.mode !== 'ko') lueur(b.x + b.face * 50 - cx, b.y - 32, 46, 'rgba(255,150,40,0.45)');
  if (b.mode === 'ko') { const k = clamp(b.t / 110, 0, 1); ctx.save(); ctx.globalAlpha = b.t > 170 ? clamp(1 - (b.t - 170) / 60, 0, 1) : 1; if (ctx.globalAlpha > 0) { const h = Math.round(CROC_H * (1 - 0.32 * k)); ctx.drawImage(img, x, b.y - h + 1, CROC_W, h); } ctx.restore(); if (b.t > 230) return; }
  else ctx.drawImage(img, x, y);
  if (etatC) for (let i = 0; i < 4; i++) { const a = image * 0.09 + i * TAU / 4, sx = Math.round(b.x + b.face * 34 - cx + Math.cos(a) * 20), sy = Math.round(b.y - 66 + Math.sin(a) * 5); ctx.fillStyle = '#ffd23f'; ctx.fillRect(sx - 2, sy, 5, 1); ctx.fillRect(sx, sy - 2, 1, 5); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, 1, 1); }
}

/* ---------- FOND ---------- */
function dessinerFond(cx) {
  const f = themesPrets[W.theme];
  if (f.ciel) ctx.drawImage(f.ciel, 0, 0);
  if (f.aurore) for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.16; ctx.fillStyle = ['#8affd0', '#a0c8ff', '#e0a8ff'][i]; for (let x = 0; x < VW; x += 4) { const y = 34 + i * 13 + Math.sin(x * 0.018 + image * 0.006 + i) * 12; ctx.fillRect(x, Math.round(y), 4, 20 + Math.round(8 * Math.sin(x * 0.05 + i * 2 + image * 0.01))); } } ctx.globalAlpha = 1;
  if (f.astre) ctx.drawImage(f.astre.img, Math.round(f.astre.x - cx * f.astre.par), f.astre.y);
  if (f.couches.length > 1) repeter(f.couches[0].img, cx * f.couches[0].par);
  if (f.nuages) for (const [x0, y, v, k] of NUAGES) { const x = (((x0 - cx * 0.16 - image * v) % 1400) + 1400) % 1400 - 160; ctx.drawImage(f.nuages[k], Math.round(x), y); }
  for (let i = f.couches.length > 1 ? 1 : 0; i < f.couches.length; i++) repeter(f.couches[i].img, cx * f.couches[i].par);
}
function ambiance(cx) { // pollen, vent, neige, braises
  if (MUET || etat === 'pause') return;
  const g = THEMES[W.theme].particules, r = Math.random();
  if (g === 'pollen' && image % 14 === 0) grain(cx + r * VW, alea(120, 220), alea(-0.3, 0.1), alea(-0.15, 0.1), r < 0.5 ? '#fff6c0' : '#ffffff', 200, 0, 1, 'flotte');
  if (g === 'vent' && image % 7 === 0) grain(cx + VW + 8, alea(40, 230), -alea(1.6, 3), alea(0.05, 0.4), ['#ffe0a0', '#d98a5a', '#fff2dc'][image % 3], 230, 0, r < 0.4 ? 2 : 1, 'flotte');
  if (g === 'neige' && image % 2 === 0) grain(cx + alea(-20, VW + 60), -4, alea(-0.7, -0.1), alea(0.5, 1.3), '#ffffff', 330, 0, r < 0.35 ? 2 : 1, 'flotte');
  if (g === 'braise' && image % 9 === 0) grain(cx + r * VW, VH + 2, alea(-0.2, 0.2), -alea(0.4, 0.9), r < 0.5 ? '#ff8a1f' : '#ffd23f', 200, 0, 1, 'flotte');
}

/* ---------- TOUTE L'IMAGE ---------- */
function dessiner() {
  if (etat === 'carte') return dessinerCarte();
  const s = secousse > 0 ? Math.min(4, secousse * 0.4) : 0;
  const cx = Math.round(W.cam + (s ? Math.sin(image * 2.1) * s : 0));
  ambiance(cx); dessinerFond(cx);
  ctx.save(); if (s) ctx.translate(0, Math.round(Math.cos(image * 2.7) * s * 0.7));
  ctx.drawImage(decorFixe, -cx, 0);
  // torches et lave
  for (const [x, y] of torches) { const X = x - cx; if (X < -40 || X > VW + 40) continue; lueur(X, y, 34 + Math.sin(image * 0.2 + x) * 3, 'rgba(255,170,70,0.34)'); for (let i = 0; i < 7; i++) { const h = (image * 0.35 + i * 3.1 + x) % 11; ctx.fillStyle = h < 4 ? '#fff2b0' : h < 7 ? '#ffd23f' : '#ff8a1f'; const t = h < 7 ? 3 : 2; ctx.fillRect(Math.round(X - 1 + Math.sin(i * 2.4 + image * 0.1) * (3 - h * 0.2)), Math.round(y - h), t, t); } }
  const c0 = Math.max(0, Math.floor(cx / 16)), c1 = Math.min(W.cols - 1, c0 + 31);
  for (let r = 0; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
    const t = LETTRE[W.grille[r * W.cols + c]], X = c * 16 - cx, Y = r * 16;
    if (t === 'L') {
      const haut = LETTRE[tuile(c, r - 1)] !== 'L';
      ctx.fillStyle = '#d8381f'; ctx.fillRect(X, Y, 16, 16);
      for (let x = 0; x < 16; x += 2) { const v = Math.sin((c * 16 + x) * 0.13 + image * 0.05) * 2 + Math.sin((c * 16 + x) * 0.31 - image * 0.03); if (haut) { const h = Math.round(3 + v); ctx.fillStyle = '#ff8a1f'; ctx.fillRect(X + x, Y + h - 2, 2, 7); ctx.fillStyle = '#ffd23f'; ctx.fillRect(X + x, Y + h - 2, 2, 2); } }
      if (hash(c * 3 + (image >> 5), r) < 0.2) { ctx.fillStyle = '#ff8a1f'; ctx.fillRect(X + 4, Y + 9, 5, 2); }
      if (haut) { const gr = ctx.createLinearGradient(0, Y - 34, 0, Y); gr.addColorStop(0, 'rgba(255,120,40,0)'); gr.addColorStop(1, 'rgba(255,120,40,0.4)'); ctx.fillStyle = gr; ctx.fillRect(X, Y - 34, 16, 35); }
      continue;
    }
    const b = W.bosses[r * W.cols + c] || 0;
    if (t === 'B') { ctx.drawImage(PIERRE(), X, Y - [0, 1, 2, 3, 4, 5, 4, 3, 2][b]); continue; }
    if (CASE[t]) {
      ctx.drawImage(CASE[t], X, Y - [0, 1, 2, 3, 4, 5, 4, 3, 2][b]);
      if (t !== 'C' && t !== 'E') { const h = (image + c * 13) % 90; if (h < 12) { ctx.fillStyle = '#ffffff'; ctx.fillRect(X + 3 + (h >> 1), Y + 1, 1, 3); ctx.fillRect(X + 2 + (h >> 1), Y + 2, 3, 1); } }
    } else if (t === '~') { const n = W.fragiles[r * W.cols + c]; ctx.drawImage(CASE.fragile, X + (n ? (image & 1) * 2 - 1 : 0), Y); }
    else if (t === 'W' && W.porte && c === ARENE - 1 && r >= 10) { ctx.fillStyle = '#1c1830'; ctx.fillRect(X, Y, 16, 16); ctx.fillStyle = '#9a93b4'; for (const q of [2, 7, 12]) ctx.fillRect(X + q, Y, 2, 16); ctx.fillStyle = '#6a6385'; ctx.fillRect(X, Y + 6, 16, 2); }
  }
  for (const c of W.chutes) if (c.mode !== 'casse') { const img = PIEGE_CHUTE[W.theme] || PIEGE_CHUTE.montagne; ctx.drawImage(img, Math.round(c.x + 8 - img.width / 2 - cx) + (c.mode === 'tremble' ? (image & 1) * 2 - 1 : 0), Math.round(c.y)); }
  for (const f of W.flammes) {
    const X = f.x - cx; if (X < -20 || X > VW + 4) continue; const h = flammeHaut(f), y = f.y + 14;
    ctx.fillStyle = '#2a2140'; ctx.fillRect(X + 1, y, 14, 2); ctx.fillStyle = '#9a93b4'; for (let i = 0; i < 4; i++) ctx.fillRect(X + 2 + i * 3, y, 2, 1);
    if (h > 0) { if (h > 14) lueur(X + 8, y - h / 2, 40, 'rgba(255,140,40,0.35)'); for (let q = 0; q < h; q += 2) { const k = q / h, l = Math.max(1, Math.round((h > 14 ? 5.5 : 3) * (1 - k * 0.55) + Math.sin(q * 0.5 - image * 0.5) * 1.5)); for (const [m, col] of [[1, '#e8402a'], [0.72, '#ff8a1f'], [0.42, '#ffd23f'], [0.18, '#fffbe0']]) { const L = Math.round(l * m); if (L > 0) { ctx.fillStyle = col; ctx.fillRect(X + 8 - L, Math.round(y - q - 2), L * 2, 2); } } } }
  }
  for (const m of W.radeaux) ctx.drawImage(RADEAU[THEMES[W.theme].radeau], Math.round(m.x - cx), Math.round(m.y));
  for (const r of W.ressorts) ctx.drawImage(RESSORT[r.n > 6 ? 1 : 0], r.x - cx, r.y);
  if (W.lanterne) { const l = W.lanterne; if (l.on) lueur(l.x + 10 - cx, l.y - 19, 28 + Math.sin(image * 0.2) * 2, 'rgba(255,214,110,0.6)'); ctx.drawImage(LANTERNE[l.on ? 1 : 0], l.x - cx, l.y - 30); }
  if (etat === 'gagne') ctx.drawImage(tasFond, W.victoire.cam - cx, 0);
  if (W.coffre && W.coffre.visible) { const c = W.coffre, ouvert = etat === 'gagne' && W.victoire.t > 36, img = IMG.coffre[ouvert ? 1 : 0], y = (c.tombe === 1 ? c.hy : c.y) - img.height - (ouvert ? Math.min(W.victoire.haut, 14) : 0); if (!ouvert) lueur(c.x + 14 - cx, y + 10, 30 + Math.sin(image * 0.08) * 4, 'rgba(255,220,90,0.4)'); else lueur(c.x + 14 - cx, y + 6, 60, 'rgba(255,225,110,0.55)'); ctx.drawImage(img, Math.round(c.x - cx), Math.round(y)); }
  const LG = [10, 8, 6, 2, 6, 8];
  for (const g of W.listeGemmes) if (!g.pris) { const X = Math.round(g.x - cx); if (X < -12 || X > VW + 2) continue; const w = LG[Math.floor(image / 7 + g.x / 40) % 6]; ctx.drawImage(IMG.gemme, X + (10 - w) / 2, g.y + Math.round(Math.sin(image * 0.06 + g.x)), w, 10); }
  for (const s of W.sauts) { const w = LG[(s.t >> 2) % 6]; ctx.drawImage(IMG.gemme, Math.round(s.x - cx + (10 - w) / 2), Math.round(s.y), w, 10); }
  const OBJ = { M: IMG.miel, S: IMG.sac, H: IMG.coeur };
  for (const o of W.objets) { if (o.phase) lueur(o.x + 6 - cx, o.y + 6, 15, 'rgba(255,240,150,0.5)'); ctx.drawImage(OBJ[o.type], Math.round(o.x - cx), Math.round(o.y + (o.phase === 2 ? Math.sin(o.t * 0.1) * 1.5 : 0))); }
  for (const q of W.recharges) if (q.la) { lueur(q.x + 6 - cx, q.y + 6, 15, 'rgba(255,240,150,0.5)'); ctx.drawImage(IMG.sac, q.x - cx, Math.round(q.y + Math.sin(image * 0.1) * 1.5)); }
  dessinerCroco(cx);
  for (const e of W.ennemis) if ((e.actif || etat === 'titre') && e.x > cx - 40 && e.x < cx + VW + 20) dessinerEnnemi(e, cx);
  for (const t of W.tirs) { if (t.type === 'feu') lueur(t.x + 5 - cx, t.y + 4, 18, 'rgba(255,150,40,0.5)'); const img = t.type === 'feu' ? IMG.feu[(t.t >> 2) & 1][t.vx > 0 ? 0 : 1] : IMG.boule; ctx.drawImage(img, Math.round(t.x - cx), Math.round(t.y)); }
  dessinerAya(cx);
  for (const s of W.cailloux) ctx.drawImage(IMG.caillou, Math.round(s.x - cx), Math.round(s.y));
  if (etat === 'gagne') dessinerPieces(cx);
  for (const q of poussieres) { const x = Math.round(q.x - cx); if (x < -4 || x > VW + 4) continue; ctx.globalAlpha = q.genre === 'flotte' ? Math.min(0.9, q.vie / 40) : clamp(q.vie / q.max * 1.6, 0, 1); ctx.fillStyle = q.col; ctx.fillRect(x, Math.round(q.y), q.taille, q.taille); }
  ctx.globalAlpha = 1;
  for (const t of textes) ecrire(t.t, Math.round(t.x - cx), Math.round(t.y), '#fff2b0');
  ctx.restore();
  if (etat !== 'titre') dessinerBandeau();
  dessinerPanneaux();
}
let pierre = null; const PIERRE = () => pierre || (pierre = peindre(16, 16, p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const n = hash(x * 7 + 1, y * 13 + 3); let c = n < 0.12 ? '#a39ab8' : n > 0.93 ? '#cbc4dc' : '#b7aecb'; if (y === 8 || (y < 8 && x === 9) || (y > 8 && x === 5)) c = '#6d6288'; if (x === 1 || y === 1) c = '#e4deef'; if (x === 14 || y === 14) c = '#857a9e'; if (!x || !y || x === 15 || y === 15) c = '#3b3152'; p(x, y, c); } }));
function dessinerPieces(cx) {
  const v = W.victoire;
  for (const q of v.pieces) ctx.drawImage(IMG.piece[Math.floor(q.a) % 4], Math.round(q.x + v.cam - cx), Math.round(q.y));
  ctx.drawImage(tasAvant, v.cam - cx, 0);
  for (let i = 0; i < 9; i++) { const k = (image + i * 17) % 60; if (k > 14 || v.t < 90) continue; const x = Math.floor(hash(i, Math.floor((image + i * 17) / 60)) * VW), y = v.sol - 2 - Math.floor(v.fond[x] * hash(x, i)); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x, y - 2, 1, 5); }
}

/* ---------- BANDEAU DU HAUT ---------- */
function dessinerBandeau() {
  ctx.fillStyle = 'rgba(27,18,38,0.62)'; ctx.fillRect(0, 0, VW, 22);
  ecrire('AYA', 10, 3, '#ffd23f'); ecrire(zeros(W.score, 6), 10, 12);
  ctx.drawImage(IMG.gemme, 88, 6); ecrire('x' + zeros(W.gemmes, 2), 101, 8);
  ctx.drawImage(ICONE_AYA, 144, 5); ecrire('x' + W.vies, 163, 8);
  const p = W.p; // les pouvoirs actifs
  [[p.grande, IMG.miel], [p.sac, IMG.sac], [p.bulle, IMG.coeur]].forEach(([on, img], i) => { ctx.fillStyle = on ? '#ffd23f' : 'rgba(255,255,255,0.18)'; ctx.fillRect(204 + i * 22, 2, 18, 18); ctx.fillStyle = on ? '#4a3560' : '#241a33'; ctx.fillRect(205 + i * 22, 3, 16, 16); ctx.globalAlpha = on ? 1 : 0.28; ctx.drawImage(img, 213 + i * 22 - (img.width >> 1), 11 - (img.height >> 1)); ctx.globalAlpha = 1; });
  ecrire('STAGE ' + (W.n + 1), 290, 3, '#ffd23f'); ecrire(THEMES[W.theme].nom, 290, 12);
  ecrire('TEMPS', 424, 3, '#ffd23f'); ecrire(zeros(W.temps, 3), 424, 12, W.temps <= 60 && etat === 'jeu' && (image >> 4) % 2 ? '#ff8f8f' : '#ffffff');
  const b = W.boss;
  if (b && b.actif && b.mode !== 'ko') { ecrire('GORGEFEU', VW / 2, 28, '#ffffff', 'center'); ctx.fillStyle = '#1b1226'; ctx.fillRect(140, 39, 200, 9); ctx.fillStyle = '#4a2140'; ctx.fillRect(142, 41, 196, 5); ctx.fillStyle = b.pv <= CROC_PV / 2 ? '#ff5a2a' : '#5fd07a'; ctx.fillRect(142, 41, Math.round(196 * b.pv / CROC_PV), 5); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(142, 41, Math.round(196 * b.pv / CROC_PV), 1); }
}

/* ---------- ÉCRANS ---------- */
const CASES_TITRE = STAGES.map((_, i) => ({ x: 46 + i * 98, y: 176, w: 94, h: 50 }));
const NOMS = ['PRAIRIE', 'MONTAGNE', 'NEIGE', 'CHÂTEAU'];
const vignettes = {};
function vignette(i) { // petite image de chaque stage
  if (vignettes[i]) return vignettes[i];
  const th = ['prairie', 'montagne', 'neige', 'chateau'][i]; if (!themesPrets[th]) themesPrets[th] = THEMES[th].faire();
  const f = themesPrets[th], c = toile(90, 30), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (f.ciel) g.drawImage(f.ciel, 0, 40, 90, 30, 0, 0, 90, 30); f.couches.forEach((l, k) => g.drawImage(l.img, 60, i === 3 ? 60 : 80, 270, 90 + (i === 3 ? 0 : 50), 0, 0, 90, 30));
  if (i === 3) g.drawImage(dessinCroc(2, 0, false, '')[1], 10, 0, 70, 36);
  return (vignettes[i] = c);
}
function dessinerCarte() {
  const n = W.n, th = THEMES[W.theme];
  ctx.fillStyle = '#1b1226'; ctx.fillRect(0, 0, VW, VH);
  const f = themesPrets[W.theme]; ctx.save(); ctx.beginPath(); ctx.rect(0, 86, VW, 104); ctx.clip(); ctx.translate(0, -30); if (f.ciel) ctx.drawImage(f.ciel, 0, 0); f.couches.forEach(l => repeter(l.img, 80 + carteT * (0.4 + l.par))); ctx.restore();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 84, VW, 2); ctx.fillRect(0, 190, VW, 2);
  ecrire('STAGE ' + (n + 1) + ' / ' + STAGES.length, VW / 2, 34, '#ffd23f', 'center', MOYEN); ecrire(th.nom, VW / 2, 54, '#ffffff', 'center', MOYEN);
  const p = W.p, jeu = AYA[p.sac ? 1 : 0][p.grande ? 'grande' : 'petite'], img = jeu[['course1', 'course2', 'course3', 'course2'][(carteT >> 3) % 4]][0], x = Math.round(lerp(-20, VW * 0.62, Math.min(1, carteT / 120)));
  ctx.drawImage(img, x, 188 - img.height);
  if (n === 3) { ctx.globalAlpha = 1; ctx.drawImage(dessinCroc((carteT >> 4) % 3, 0, false, '')[1], 330, 188 - CROC_H); }
  ctx.drawImage(ICONE_AYA, VW / 2 - 20, 208); ecrire('x ' + W.vies, VW / 2 + 2, 211, '#ffffff');
  ecrire(['SAUTE, RAMASSE LE MIEL ET LES CAILLOUX !', 'ATTENTION AUX BÉLIERS ET AUX ROCHERS !', 'LA GLACE, ÇA GLISSE !', 'LE CROCODILE GORGEFEU T\'ATTEND AU FOND…'][n], VW / 2, 234, '#cdbfe0', 'center');
}
function dessinerPanneaux() {
  const clig = (image >> 5) % 2 === 0;
  if (etat === 'titre') {
    { const gr = ctx.createLinearGradient(0, 90, 0, 170); gr.addColorStop(0, 'rgba(27,18,38,0.1)'); gr.addColorStop(1, 'rgba(27,18,38,0.82)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); }
    ecrire('AYA', 228, 22, '#ffd23f', 'center', GEANT, '#7a2a4a');
    const joie = AYA[(image >> 8) % 2].grande.joie[(image >> 5) % 2]; ctx.drawImage(joie, 318, 62 - Math.round(Math.abs(Math.sin(image * 0.098)) * 9));
    if (clig) ecrire(tactile ? 'TOUCHE UN STAGE POUR JOUER' : 'ENTRÉE POUR JOUER', VW / 2, 128, '#ffd23f', 'center');
    ecrire('CHOISIS TON STAGE', VW / 2, 154, '#ffffff', 'center');
    CASES_TITRE.forEach((c, i) => { const on = i === choix; cadre(c.x, c.y - (on ? 3 : 0), c.w, c.h, on ? '#ffd23f' : '#6b5a86'); ctx.drawImage(vignette(i), c.x + 2, c.y + 2 - (on ? 3 : 0)); ecrire((i + 1) + ' ' + NOMS[i], c.x + c.w / 2, c.y + 36 - (on ? 3 : 0), on ? '#ffd23f' : '#ffffff', 'center'); });
    if (prefs.record > 0) ecrire('RECORD ' + zeros(prefs.record, 6), VW / 2, 240, '#fff2b0', 'center');
  } else if (etat === 'pause') {
    ctx.fillStyle = 'rgba(27,18,38,0.55)'; ctx.fillRect(0, 0, VW, VH); cadre(160, 100, 160, 58); ecrire('PAUSE', VW / 2, 110, '#ffd23f', 'center', MOYEN); ecrire(tactile ? 'TOUCHE POUR REPRENDRE' : 'P POUR REPRENDRE', VW / 2, 138, '#cdbfe0', 'center');
  } else if (etat === 'perdu') {
    ctx.fillStyle = 'rgba(27,18,38,' + Math.min(0.72, perduT / 40) + ')'; ctx.fillRect(0, 0, VW, VH); cadre(110, 78, 260, 104, '#ff8f8f'); ecrire('PARTIE TERMINÉE', VW / 2, 90, '#ff8f8f', 'center', MOYEN); ecrire('SCORE ' + zeros(W.score, 6), VW / 2, 120, '#ffffff', 'center'); if (nouveauRecord) ecrire('NOUVEAU RECORD !', VW / 2, 134, '#ffd23f', 'center'); if (perduT > 40 && clig) ecrire(tactile ? 'TOUCHE POUR RECOMMENCER LE STAGE' : 'ENTRÉE POUR RECOMMENCER LE STAGE', VW / 2, 158, '#fff2b0', 'center');
  } else if (etat === 'gagne') {
    const v = W.victoire; if (v.t < 40) return;
    const y = Math.round(lerp(-40, 30, Math.min(1, (v.t - 40) / 16)));
    ecrire(v.final ? 'AYA A GAGNÉ !' : 'BRAVO AYA !', VW / 2, y, '#ffd23f', 'center', GRAND, '#7a2a4a');
    if (v.t > 60) { cadre(VW / 2 - 68, 67, 136, 17, '#a8701a'); ctx.drawImage(IMG.piece[(image >> 2) % 4], VW / 2 - 60, 71); ecrire(v.total + ' PIÈCES D\'OR', VW / 2 - 46, 71, '#ffffff'); }
    if (v.t > 150) {
      cadre(120, 87, 240, v.final ? 64 : 58);
      [['GEMMES', W.gemmesStage + ' / ' + W.totalGemmes], ['ENNEMIS VAINCUS', String(W.vaincusStage)], ['SCORE', zeros(W.score, 6)]].forEach(([a, b], i) => { ecrire(a, 134, 93 + i * 12, '#cdbfe0'); ecrire(b, 346, 93 + i * 12, '#ffffff', 'right'); });
      if (nouveauRecord && v.final) ecrire('NOUVEAU RECORD !', VW / 2, 128, '#ffd23f', 'center');
      if (v.pret > 20 && clig) ecrire(v.final ? (tactile ? 'FIN — TOUCHE L\'ÉCRAN' : 'FIN — ENTRÉE') : (tactile ? 'TOUCHE POUR LE STAGE SUIVANT' : 'ENTRÉE : STAGE SUIVANT'), VW / 2, v.final ? 138 : 130, '#fff2b0', 'center');
    }
  } else if (etat === 'jeu' && W.annonce > 0 && !W.p.mort) { ctx.globalAlpha = Math.min(1, W.annonce / 20); ecrire(W.t < 80 ? 'C\'EST PARTI !' : 'VIES x' + W.vies, VW / 2, 60, '#ffffff', 'center', MOYEN); ctx.globalAlpha = 1; }
}

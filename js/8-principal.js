/* AYA — 8. Clavier, écran tactile, boutons et boucle du jeu */
'use strict';

const CLAVIER = { arrowleft: 'gauche', q: 'gauche', a: 'gauche', arrowright: 'droite', d: 'droite', ' ': 'saut', arrowup: 'saut', z: 'saut', w: 'saut', shift: 'courir', x: 'courir', c: 'lancer', f: 'lancer', e: 'lancer' };
const enfonce = {}, doigts = {};
function majTouches() { for (const k of ['gauche', 'droite', 'saut', 'courir', 'lancer']) TOUCHES[k] = !!(enfonce[k] || doigts[k]); }
function appuyer(k) { if (k === 'saut') { TOUCHES.sautAppui = true; TOUCHES.ok = true; } if (k === 'lancer') TOUCHES.lancerAppui = true; }

window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = (e.key || '').toLowerCase(), a = CLAVIER[k];
  if (e.target.closest && e.target.closest('button') && (k === ' ' || k === 'enter')) return; // laisser marcher les boutons
  if (a) { e.preventDefault(); if (!e.repeat) appuyer(a); enfonce[a] = true; majTouches(); allumerSon(); }
  if (k === 'enter' && !e.repeat) { e.preventDefault(); TOUCHES.ok = true; allumerSon(); }
  if ((k === 'p' || k === 'escape') && !e.repeat) { basculerPause(); majBoutons(); }
});
window.addEventListener('keyup', e => { const a = CLAVIER[(e.key || '').toLowerCase()]; if (a) { enfonce[a] = false; majTouches(); } });
function perduDeVue() { for (const k in enfonce) enfonce[k] = false; for (const k in doigts) doigts[k] = false; majTouches(); if (etat === 'jeu') { basculerPause(); majBoutons(); } }
window.addEventListener('blur', perduDeVue);
document.addEventListener('visibilitychange', () => { if (document.hidden) perduDeVue(); });

function modeTactile() { if (!tactile) { tactile = true; document.body.classList.add('tactile'); } }
try { if (matchMedia('(pointer: coarse)').matches) modeTactile(); } catch (e) { /* rien */ }
window.addEventListener('touchstart', modeTactile, { passive: true });
document.querySelectorAll('#manette button').forEach(b => {
  const k = b.dataset.k, fin = () => { doigts[k] = false; b.classList.remove('on'); majTouches(); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); allumerSon(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* rien */ } doigts[k] = true; b.classList.add('on'); appuyer(k); majTouches(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, fin);
  b.addEventListener('contextmenu', e => e.preventDefault());
});
ecran.addEventListener('pointerdown', e => {
  allumerSon(); try { ecran.focus({ preventScroll: true }); } catch (_) { /* rien */ }
  if (etat === 'titre') {
    const r = ecran.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
    const i = CASES_TITRE.findIndex(c => x >= c.x && x < c.x + c.w && y >= c.y - 4 && y < c.y + c.h);
    if (i >= 0) { choisir(i); TOUCHES.ok = true; } else if (y < 150) TOUCHES.ok = true;
  } else if (etat === 'pause') { basculerPause(); majBoutons(); }
  else if (etat !== 'jeu') TOUCHES.ok = true;
});

const $ = id => document.getElementById(id);
function majBoutons() {
  $('bSons').textContent = 'Sons : ' + (prefs.sons ? 'oui' : 'non'); $('bSons').setAttribute('aria-pressed', String(prefs.sons));
  $('bMusique').textContent = 'Musique : ' + (prefs.musique ? 'oui' : 'non'); $('bMusique').setAttribute('aria-pressed', String(prefs.musique));
  $('bPause').textContent = etat === 'pause' ? 'Reprendre' : 'Pause';
}
$('bPause').addEventListener('click', () => { basculerPause(); majBoutons(); ecran.focus({ preventScroll: true }); });
$('bStages').addEventListener('click', () => { if (W) choix = W.n; allerTitre(); majBoutons(); ecran.focus({ preventScroll: true }); });
$('bSons').addEventListener('click', () => { prefs.sons = !prefs.sons; garder('sons', prefs.sons ? '1' : '0'); allumerSon(); majBoutons(); });
$('bMusique').addEventListener('click', () => { prefs.musique = !prefs.musique; garder('musique', prefs.musique ? '1' : '0'); allumerSon(); if (prefs.musique && etat === 'jeu') musique.lancer(W.boss && W.boss.actif ? 'croco' : W.theme); else musique.arreter(); majBoutons(); });
const scene = $('scene');
if (!(document.fullscreenEnabled && scene.requestFullscreen)) $('bPlein').hidden = true;
$('bPlein').addEventListener('click', () => { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else scene.requestFullscreen().then(() => ecran.focus({ preventScroll: true })).catch(() => {}); } catch (e) { /* rien */ } });
document.addEventListener('fullscreenchange', () => { $('bPlein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });

/* ---------- LA BOUCLE : 60 pas par seconde ---------- */
let avant = performance.now(), reste = 0, boucleActive = true;
function boucle(t) {
  requestAnimationFrame(boucle);
  const dt = Math.min(0.25, (t - avant) / 1000); avant = t;
  if (!boucleActive) return;
  reste += dt;
  let n = 0; const e0 = etat;
  while (reste >= 1 / 60 && n < 5) { pas(); reste -= 1 / 60; n++; }
  if (n === 5) reste = 0;
  if (n) dessiner();
  if (e0 !== etat) majBoutons();
}
function demarrer(garde) { // garde : si la page se met à jour pendant une partie, on revient au même stage
  nouveauMonde(0); majBoutons();
  if (garde && garde.stage != null) { choix = garde.stage; commencerStage(garde.stage, garde); }
  requestAnimationFrame(boucle);
}
if (document.fonts && document.fonts.load) for (const f of [PETIT, MOYEN, GEANT]) document.fonts.load(f).catch(() => {});
const chaud = window.claude && window.claude.hot;
if (chaud && chaud.snapshot) chaud.snapshot(() => (etat === 'jeu' || etat === 'pause' || etat === 'carte') ? { stage: W.n, score: W.score, gemmes: W.gemmes, vies: W.vies, vaincus: W.vaincus, grande: W.p.grande, sac: W.p.sac, bulle: false } : {});
if (chaud && chaud.ready) chaud.ready(demarrer); else demarrer(chaud && chaud.data);

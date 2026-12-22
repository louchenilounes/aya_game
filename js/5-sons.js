/* AYA — 5. Sons et musiques (fabriqués par le navigateur, aucun fichier audio) */
'use strict';

const prefs = { sons: true, musique: true, record: 0 };
try {
  prefs.sons = localStorage.getItem('aya.sons') !== '0';
  prefs.musique = localStorage.getItem('aya.musique') !== '0';
  prefs.record = parseInt(localStorage.getItem('aya.record') || '0', 10) || 0;
} catch (e) { /* stockage bloqué : tant pis */ }
function garder(cle, v) { try { localStorage.setItem('aya.' + cle, v); } catch (e) { /* rien */ } }

const son = { ctx: null, sortie: null, effets: null, mus: null, bruit: null };
function allumerSon() {
  try {
    if (!son.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = son.ctx = new AC();
      son.sortie = c.createGain(); son.sortie.gain.value = 0.55; son.sortie.connect(c.destination);
      son.effets = c.createGain(); son.effets.gain.value = 0.7; son.effets.connect(son.sortie);
      son.mus = c.createGain(); son.mus.gain.value = 0.32; son.mus.connect(son.sortie);
      const b = son.bruit = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (son.ctx.state === 'suspended') son.ctx.resume();
  } catch (e) { /* pas de son */ }
}
function note(type, f0, f1, duree, vol, quand = 0, vers) {
  const c = son.ctx; if (!c) return;
  const t = c.currentTime + Math.max(0, quand), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + duree);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + duree);
  o.connect(g); g.connect(vers || son.effets); o.start(t); o.stop(t + duree + 0.03);
}
function souffle(duree, vol, quand = 0, freq = 1800, vers) {
  const c = son.ctx; if (!c || !son.bruit) return;
  const t = c.currentTime + Math.max(0, quand), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = son.bruit; f.type = 'bandpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + duree);
  s.connect(f); f.connect(g); g.connect(vers || son.effets); s.start(t); s.stop(t + duree + 0.02);
}
const suite = (type, notes, ecart, duree, vol) => notes.forEach((f, i) => f && note(type, f, 0, duree, vol, i * ecart));

const EFFETS = {
  saut: () => note('square', 330, 680, 0.14, 0.14),
  gemme: () => { note('triangle', 1175, 0, 0.07, 0.26); note('triangle', 1568, 0, 0.14, 0.26, 0.06); },
  ecrase: () => { note('square', 240, 70, 0.12, 0.2); souffle(0.08, 0.25, 0, 900); },
  tape: () => note('triangle', 150, 80, 0.1, 0.4),
  casse: () => { souffle(0.16, 0.45, 0, 700); note('square', 180, 60, 0.12, 0.16); },
  sort: () => suite('triangle', [392, 523, 659, 784], 0.05, 0.09, 0.22),
  grandit: () => { note('sawtooth', 160, 640, 0.5, 0.12); suite('square', [392, 494, 587, 784, 988], 0.08, 0.12, 0.11); },
  sac: () => suite('square', [587, 740, 880, 1175, 880, 1175], 0.05, 0.08, 0.12),
  coeur: () => suite('square', [523, 659, 784, 1047, 1319], 0.06, 0.09, 0.12),
  lance: () => { note('triangle', 520, 220, 0.09, 0.25); souffle(0.05, 0.14, 0, 2600); },
  caillou: () => { note('triangle', 260, 120, 0.06, 0.25); souffle(0.05, 0.22, 0, 1600); },
  bulle: () => { note('sine', 900, 260, 0.18, 0.35); souffle(0.1, 0.15, 0, 3000); },
  retrecit: () => note('sawtooth', 620, 130, 0.35, 0.14),
  mort: () => suite('square', [659, 622, 587, 523, 440, 349], 0.12, 0.14, 0.14),
  ressort: () => note('sine', 170, 900, 0.32, 0.4),
  lanterne: () => { note('triangle', 784, 0, 0.1, 0.28); note('triangle', 1175, 0, 0.22, 0.28, 0.1); },
  vie: () => suite('square', [784, 988, 1175, 1568, 1319, 1568], 0.07, 0.08, 0.12),
  compte: () => note('square', 1500, 0, 0.025, 0.06),
  vite: () => suite('square', [880, 0, 880, 0, 1175], 0.08, 0.08, 0.12),
  boule: () => { souffle(0.35, 0.35, 0, 600); note('sawtooth', 300, 90, 0.3, 0.12); },
  neige: () => souffle(0.12, 0.2, 0, 1200),
  rugit: () => { note('sawtooth', 130, 55, 0.9, 0.3); note('square', 92, 48, 0.9, 0.16); souffle(0.8, 0.3, 0, 300); },
  touche: () => { note('square', 320, 90, 0.16, 0.24); souffle(0.12, 0.3, 0, 800); },
  choc: () => { souffle(0.4, 0.6, 0, 160); note('sine', 90, 34, 0.35, 0.6); },
  coffre: () => suite('triangle', [262, 330, 392, 523, 659, 784, 1047], 0.05, 0.14, 0.24),
  piece: () => { const f = 1400 + Math.random() * 900; note('triangle', f, f * 1.3, 0.07, 0.09); },
  gagne: () => { [[523, 0], [523, 0.14], [659, 0.28], [784, 0.42], [659, 0.6], [784, 0.74], [1047, 0.9], [988, 1.2], [1047, 1.36], [1319, 1.54]].forEach(([f, q], i) => { note('square', f, 0, i === 9 ? 0.8 : 0.17, 0.13, q); note('triangle', f / 2, 0, 0.2, 0.2, q); }); },
  feu: () => souffle(0.4, 0.2, 0, 480),
};
let MUET = false; // le robot de test joue sans bruit
function jouer(nom) { if (!MUET && prefs.sons && son.ctx) EFFETS[nom](); }

/* ---------- MUSIQUES : 64 pas de mélodie, 8 notes de basse ---------- */
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const MUSIQUES = {
  prairie: { bpm: 138, onde: 'square', vol: 0.07, rythme: 1, basse: [50, 47, 43, 45, 50, 47, 43, 45], air: [
    69, 0, 66, 69, 71, 69, 66, 64, 62, 0, 66, 0, 71, 0, 69, 0, 67, 71, 74, 0, 71, 0, 67, 69, 69, 0, 73, 0, 76, 74, 73, 0,
    74, 0, 73, 74, 76, 74, 69, 66, 71, 0, 69, 66, 64, 0, 66, 0, 67, 0, 71, 74, 76, 0, 74, 71, 73, 0, 69, 0, 62, 0, 0, 0] },
  montagne: { bpm: 122, onde: 'sawtooth', vol: 0.05, rythme: 2, basse: [45, 43, 45, 40, 41, 45, 43, 45], air: [
    69, 0, 72, 74, 76, 0, 74, 72, 74, 0, 72, 69, 67, 0, 0, 0, 69, 0, 72, 74, 76, 79, 81, 0, 79, 0, 76, 74, 76, 0, 0, 0,
    81, 0, 79, 76, 74, 0, 76, 0, 72, 74, 76, 74, 72, 0, 69, 0, 67, 0, 69, 72, 74, 0, 72, 69, 67, 64, 67, 0, 69, 0, 0, 0] },
  neige: { bpm: 112, onde: 'triangle', vol: 0.16, rythme: 0, basse: [43, 50, 40, 47, 48, 50, 40, 43], air: [
    79, 0, 74, 0, 83, 0, 81, 79, 78, 0, 74, 0, 81, 0, 0, 0, 76, 0, 71, 0, 79, 0, 78, 76, 74, 0, 0, 0, 71, 0, 74, 0,
    72, 0, 76, 0, 79, 0, 84, 83, 81, 0, 78, 0, 74, 0, 0, 0, 76, 79, 0, 78, 0, 74, 71, 0, 79, 0, 0, 0, 0, 0, 0, 0] },
  chateau: { bpm: 104, onde: 'square', vol: 0.06, rythme: 2, basse: [48, 48, 46, 46, 44, 43, 48, 43], air: [
    60, 0, 63, 0, 67, 0, 66, 0, 67, 0, 63, 0, 60, 0, 0, 0, 58, 0, 62, 0, 65, 0, 64, 0, 65, 0, 62, 0, 58, 0, 0, 0,
    56, 0, 60, 0, 63, 0, 68, 0, 67, 0, 65, 63, 62, 0, 0, 0, 60, 63, 67, 72, 71, 0, 67, 0, 59, 0, 62, 0, 60, 0, 0, 0] },
  croco: { bpm: 172, onde: 'sawtooth', vol: 0.055, rythme: 2, basse: [40, 40, 40, 38, 45, 43, 40, 47], air: [
    64, 64, 0, 64, 67, 0, 64, 0, 70, 0, 69, 0, 67, 0, 0, 0, 64, 64, 0, 64, 67, 0, 71, 0, 74, 0, 73, 0, 71, 0, 0, 0,
    72, 0, 71, 72, 0, 69, 0, 0, 70, 0, 69, 70, 0, 67, 0, 0, 64, 67, 70, 67, 64, 67, 70, 73, 76, 0, 75, 0, 71, 0, 0, 0] },
};
const musique = {
  horloge: null, pas: 0, suivant: 0, vite: false, air: null,
  lancer(nom) {
    this.arreter(); this.air = nom;
    if (!son.ctx || !prefs.musique) return;
    this.pas = 0; this.suivant = son.ctx.currentTime + 0.1; this.horloge = setInterval(() => this.tic(), 25);
  },
  arreter() { if (this.horloge) { clearInterval(this.horloge); this.horloge = null; } },
  tic() {
    const c = son.ctx, m = MUSIQUES[this.air]; if (!c || !m) return;
    const d = 60 / (m.bpm * (this.vite ? 1.25 : 1)) / 2;
    if (this.suivant < c.currentTime - 0.3) this.suivant = c.currentTime + 0.05;
    while (this.suivant < c.currentTime + 0.12) {
      const i = this.pas, t = this.suivant - c.currentTime, s = i % 8, b = m.basse[i >> 3];
      if (m.air[i]) note(m.onde, midi(m.air[i]), 0, d * (m.rythme ? 0.95 : 2.4), m.vol, t, son.mus);
      const saut = [0, null, 12, null, 0, null, 7, null][s];
      if (saut !== null) note('triangle', midi(b + saut), 0, d * 0.95, 0.2, t, son.mus);
      if (m.rythme && s % 2 === 1) souffle(0.03, 0.05, t, 7000, son.mus);
      if (m.rythme === 2 && s % 4 === 0) { note('sine', 120, 45, 0.12, 0.3, t, son.mus); }
      if (m.rythme === 2 && s % 4 === 2) souffle(0.07, 0.12, t, 1900, son.mus);
      this.suivant += d; this.pas = (i + 1) % 64;
    }
  },
};

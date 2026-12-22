/* AYA — 4. Les 4 stages
   Les colonnes vont de 0 à la fin du stage, les rangées de 0 (en haut) à 16 (en bas).
   Cases : G sol · I glace · W mur solide · B pierre (Grande Aya la casse) · C caisse à gemme
           M caisse au miel · S caisse aux cailloux · H caisse au cœur · E caisse vide
           = planche · ~ planche fragile · ^ piques · L lave                                    */
'use strict';

function outilsStage(cols) {
  const s = { cols, grille: new Uint8Array(cols * ROWS).fill(46), gemmes: [], ennemis: [], ressorts: [], radeaux: [], chutes: [], flammes: [], decor: [], depart: { c: 3, r: 14 } };
  const set = (c, r, t) => { if (c >= 0 && c < cols && r >= 0 && r < ROWS) s.grille[r * cols + c] = t.charCodeAt(0); };
  return {
    s, set,
    bloc: (a, b, haut, bas = 16, t = 'G') => { for (let c = a; c <= b; c++) for (let r = haut; r <= bas; r++) set(c, r, t); },
    ligne: (a, b, r, t) => { for (let c = a; c <= b; c++) set(c, r, t); },
    gemmes: (a, b, r, pas = 1) => { for (let c = a; c <= b; c += pas) s.gemmes.push([c, r]); },
    gemme: (...l) => l.forEach(([c, r]) => s.gemmes.push([c, r])),
    ennemi: (type, c, r, opt = {}) => s.ennemis.push({ type, c, r, ...opt }),
    ressort: (c, r) => s.ressorts.push([c, r]),
    radeau: (c, r, axe, de, a, v = 0.7) => s.radeaux.push({ c, r, axe, de, a, v }),
    chute: (...l) => l.forEach(([c, r]) => s.chutes.push([c, r])),
    flamme: (c, r, decal) => s.flammes.push([c, r, decal]),
    deco: (nom, ...cs) => cs.forEach(c => s.decor.push(Array.isArray(c) ? [nom, c[0], c[1]] : [nom, c])),
    lanterne: (c, r) => { s.lanterne = [c, r]; },
    coffre: (c, r) => { s.coffre = [c, r]; },
  };
}

/* ========== STAGE 1 : LA PRAIRIE ========== */
function stagePrairie() {
  const o = outilsStage(200);
  o.bloc(0, 24, 14);
  o.gemme([7, 12], [8, 11], [9, 10], [10, 10], [11, 11], [12, 12]);
  o.set(15, 10, 'C'); o.set(16, 10, 'M'); o.set(17, 10, 'C');
  o.ennemi('slime', 21, 14);
  o.bloc(28, 46, 14); o.bloc(34, 39, 12);
  o.gemme([25, 11], [26, 10], [27, 11]);
  o.ennemi('slime', 32, 14); o.gemmes(35, 38, 11); o.ennemi('herisson', 44, 14);
  o.ligne(41, 44, 10, '='); o.gemmes(41, 44, 9);
  o.bloc(50, 75, 14);
  o.set(53, 10, 'C'); o.set(54, 10, 'S'); o.set(55, 10, 'C');
  o.ennemi('slime', 60, 14); o.ennemi('herisson', 63, 14); o.ennemi('slime', 67, 14);
  o.ligne(66, 71, 9, 'B'); o.gemmes(66, 71, 8); o.ennemi('guepe', 73, 7);
  // le ruisseau et son radeau
  o.radeau(77, 13, 'x', 76.5, 81.5); o.gemmes(78, 82, 9, 2);
  o.bloc(85, 108, 14); o.lanterne(87, 14);
  o.bloc(91, 99, 11); o.bloc(95, 99, 8); o.set(97, 4, 'H');
  o.gemme([92, 10], [93, 10], [95, 7], [99, 7]); o.ennemi('slime', 94, 11);
  o.ressort(103, 13); o.ligne(105, 112, 5, '='); o.gemmes(105, 112, 4);
  o.ennemi('herisson', 107, 14);
  o.bloc(109, 119, 14); o.ennemi('slime', 113, 14); o.ennemi('guepe', 116, 8);
  // les îles volantes
  o.bloc(122, 125, 12, 13); o.bloc(129, 131, 10, 11); o.bloc(135, 138, 11, 12);
  o.gemme([123, 11], [124, 11], [127, 8], [130, 8], [133, 8], [136, 9], [137, 9]); o.ennemi('slime', 137, 11); o.ennemi('guepe', 131, 5);
  o.bloc(141, 168, 14);
  o.ligne(148, 150, 13, '^'); o.ligne(147, 151, 11, '='); o.gemmes(148, 150, 10);
  o.set(156, 10, 'C'); o.set(157, 10, 'M'); o.set(158, 10, 'C');
  o.ennemi('slime', 155, 14); o.ennemi('slime', 159, 14); o.ennemi('herisson', 164, 14);
  o.gemme([169, 11], [170, 10], [171, 11]);
  o.bloc(172, 199, 14); o.bloc(176, 180, 11); o.gemmes(176, 180, 10);
  o.ennemi('slime', 183, 14); o.ennemi('guepe', 180, 6);
  o.coffre(191, 14);
  o.deco('arbre', 1, 19, 30, 51, 72, 88, 118, 143, 166, 174, 197); o.deco('buisson', 6, 23, 42, 57, 86, 110, 152, 186);
  o.deco('tournesol', 11, 12, 13, 36, 58, 59, 92, 93, 114, 115, 145, 161, 178, 187, 188); o.deco('caillou', 29, 65, 101, 124, 167); o.deco('cloture', 8, 61, 153, 194); o.deco('panneau', 4, 184);
  return { ...o.s, theme: 'prairie', temps: 300 };
}

/* ========== STAGE 2 : LA MONTAGNE ========== */
function stageMontagne() {
  const o = outilsStage(212);
  o.bloc(0, 17, 14); o.gemmes(7, 11, 11);
  o.ennemi('belier', 14, 14);
  o.bloc(18, 25, 12); o.bloc(26, 34, 10); o.gemmes(19, 23, 11, 2); o.ennemi('herisson', 31, 10);
  o.set(28, 6, 'C'); o.set(29, 6, 'S'); o.set(30, 6, 'C');
  o.gemme([35, 8], [36, 7], [37, 8]);
  o.bloc(38, 48, 9); o.ligne(39, 47, 0, 'W'); o.ligne(40, 46, 1, 'W'); o.chute([41, 2], [45, 2]); o.gemmes(40, 46, 8, 2);
  // le pont fragile
  o.ligne(49, 57, 9, '~'); o.gemmes(50, 56, 7, 2); o.ennemi('aigle', 54, 3);
  o.bloc(58, 72, 10); o.set(61, 6, 'M'); o.set(62, 6, 'C'); o.ennemi('belier', 68, 10);
  o.bloc(73, 77, 12);
  // le monte-charge
  o.radeau(79, 12, 'y', 6, 12.5, 0.6); o.gemme([80, 4], [80, 7], [80, 10]);
  o.bloc(83, 97, 7); o.lanterne(85, 7); o.gemmes(88, 94, 6, 2); o.ennemi('herisson', 91, 7); o.ennemi('aigle', 95, 1);
  // la descente
  o.ligne(100, 102, 9, '='); o.ligne(105, 107, 11, '~'); o.ligne(110, 112, 10, '='); o.gemme([101, 8], [106, 10], [111, 9]);
  o.bloc(115, 134, 12); o.set(118, 8, 'S'); o.set(119, 8, 'C'); o.ennemi('belier', 128, 12); o.ligne(120, 133, 0, 'W'); o.ligne(121, 132, 1, 'W'); o.chute([122, 2], [126, 2], [131, 2]);
  o.ennemi('guepe', 121, 5);
  // les colonnes de pierre
  o.bloc(138, 139, 10); o.bloc(143, 144, 8); o.bloc(148, 149, 10); o.bloc(153, 154, 7);
  o.gemme([138, 9], [139, 9], [143, 7], [144, 7], [148, 9], [149, 9], [153, 6], [154, 6]); o.ennemi('aigle', 146, 3);
  // la grotte
  o.bloc(158, 176, 9); o.bloc(160, 174, 0, 3, 'W'); o.chute([164, 4], [168, 4], [172, 4]); o.ennemi('chauve', 166, 6, { range: 34 });
  o.ligne(169, 170, 8, '^'); o.gemmes(161, 166, 8); o.set(163, 5, 'H');
  o.bloc(177, 186, 12); o.ennemi('herisson', 181, 12); o.ennemi('belier', 184, 12);
  o.gemme([187, 10], [188, 9], [189, 10]);
  o.bloc(190, 211, 13); o.gemmes(193, 197, 12); o.coffre(203, 13);
  o.deco('sapin', 1, 9, 20, 33, 59, 71, 84, 96, 116, 133, 178, 191, 209); o.deco('rocher', 5, 24, 47, 66, 75, 93, 124, 185, 198); o.deco('caillou', 12, 39, 64, 87, 130, 160, 194); o.deco('fanions', 41, 88, 117); o.deco('panneau', 4, 196);
  return { ...o.s, theme: 'montagne', temps: 320 };
}

/* ========== STAGE 3 : LA NEIGE ========== */
function stageNeige() {
  const o = outilsStage(210);
  o.bloc(0, 21, 14); o.set(10, 10, 'C'); o.set(11, 10, 'S'); o.set(12, 10, 'C'); o.ennemi('pingouin', 17, 14);
  // le lac gelé
  o.bloc(22, 33, 14, 16, 'I'); o.bloc(37, 48, 14, 16, 'I'); o.gemmes(24, 32, 13, 2); o.gemme([34, 11], [35, 10], [36, 11]);
  o.ennemi('pingouin', 30, 14); o.ennemi('pingouin', 43, 14); o.ligne(39, 43, 10, '='); o.gemmes(39, 43, 9);
  o.bloc(49, 64, 12); o.ennemi('neige', 55, 12); o.set(52, 8, 'M'); o.set(53, 8, 'C'); o.ennemi('neige', 62, 12);
  // les piliers de glace
  o.bloc(67, 69, 11, 16, 'I'); o.bloc(73, 75, 9, 16, 'I'); o.bloc(79, 81, 11, 16, 'I'); o.gemme([67, 10], [68, 10], [69, 10], [73, 8], [74, 8], [75, 8], [79, 10], [80, 10], [81, 10]);
  o.ennemi('chauve', 77, 5, { range: 40 });
  // la caverne aux stalactites
  o.bloc(84, 108, 14); o.bloc(88, 105, 0, 7, 'W'); o.lanterne(86, 14);
  o.chute([90, 8], [93, 8], [96, 8], [99, 8], [102, 8]); o.ennemi('pingouin', 101, 14); o.gemmes(90, 104, 13, 2); o.ennemi('herisson', 96, 14);
  // les plaques de glace flottantes
  o.radeau(110, 13, 'x', 109.5, 114.5); o.radeau(119, 11, 'x', 118, 123, 0.8); o.gemmes(112, 116, 9, 2); o.gemmes(119, 125, 7, 2);
  o.bloc(127, 144, 13); o.ennemi('neige', 134, 13); o.set(130, 9, 'S'); o.set(131, 9, 'H'); o.ressort(138, 12); o.ligne(140, 146, 5, '='); o.gemmes(140, 146, 4); o.ennemi('pingouin', 142, 13);
  // l'escalier de glace
  o.bloc(148, 151, 11, 16, 'I'); o.bloc(155, 158, 9, 16, 'I'); o.bloc(162, 165, 7, 16, 'I'); o.gemmes(149, 150, 10); o.gemmes(156, 157, 8); o.gemmes(163, 164, 6); o.ennemi('aigle', 160, 2);
  o.ligne(168, 174, 10, '~'); o.gemmes(168, 174, 8, 2);
  o.bloc(177, 209, 13); o.ennemi('neige', 183, 13); o.ennemi('pingouin', 188, 13); o.set(181, 9, 'C'); o.set(180, 9, 'M'); o.ennemi('neige', 193, 13);
  o.gemmes(195, 198, 12); o.coffre(202, 13);
  o.deco('sapinNeige', 1, 8, 19, 50, 64, 85, 107, 128, 143, 179, 191, 207); o.deco('congere', 5, 14, 58, 132, 186, 197); o.deco('cristal', 25, 41, 68, 91, 103, 149, 163, 205); o.deco('panneau', 4, 195);
  return { ...o.s, theme: 'neige', temps: 320 };
}

/* ========== STAGE 4 : LE CHÂTEAU ========== */
const ARENE = 118; // première colonne de la salle du crocodile
function stageChateau() {
  const o = outilsStage(ARENE + 34);
  o.ligne(0, ARENE + 33, 0, 'W'); o.ligne(0, ARENE + 33, 1, 'W');
  o.bloc(0, 18, 14); o.set(8, 10, 'C'); o.set(9, 10, 'S'); o.set(10, 10, 'M'); o.ennemi('armure', 15, 14);
  o.bloc(19, 23, 15, 16, 'L'); o.ligne(20, 22, 11, '='); o.gemmes(20, 22, 10);
  o.bloc(24, 44, 14); o.flamme(27, 13, 0); o.flamme(32, 13, 90); o.flamme(37, 13, 45); o.ennemi('chauve', 30, 7, { range: 44 }); o.gemmes(29, 30, 12); o.gemmes(34, 35, 12); o.ennemi('armure', 42, 14);
  o.bloc(45, 54, 11); o.ennemi('armure', 51, 11); o.set(48, 7, 'C'); o.set(49, 7, 'C');
  o.bloc(55, 67, 15, 16, 'L'); o.radeau(56, 11, 'x', 55.5, 59.5); o.radeau(64, 10, 'y', 7, 13, 0.6); o.gemme([57, 8], [59, 8], [61, 7], [65, 5]);
  o.bloc(68, 82, 12); o.flamme(72, 11, 20); o.ligne(76, 77, 11, '^'); o.ligne(75, 78, 9, '='); o.gemmes(75, 78, 8); o.ennemi('armure', 80, 12); o.ennemi('chauve', 74, 5, { range: 40 });
  o.bloc(83, 93, 15, 16, 'L'); o.ligne(84, 92, 11, '~'); o.gemmes(85, 91, 9, 2); o.ennemi('chauve', 88, 6, { range: 30 });
  o.bloc(94, ARENE + 33, 14); o.lanterne(96, 14); o.set(100, 10, 'M'); o.set(102, 10, 'S'); o.set(104, 10, 'H'); o.ennemi('armure', 110, 14);
  // porte de la salle du trône
  o.bloc(ARENE - 2, ARENE - 1, 2, 9, 'W'); o.bloc(ARENE + 30, ARENE + 33, 2, 13, 'W');
  // la salle du crocodile
  o.ligne(ARENE + 4, ARENE + 7, 10, '='); o.ligne(ARENE + 22, ARENE + 25, 10, '='); o.ligne(ARENE + 12, ARENE + 17, 7, '=');
  o.s.recharges = [[ARENE + 5, 9], [ARENE + 24, 9]];
  o.s.boss = { c: ARENE + 23, r: 14 };
  o.s.coffre = [ARENE + 15, 14];
  o.deco('torche', [5, 9], [25, 8], [35, 8], [47, 5], [70, 7], [81, 7], [98, 8], [108, 8], [ARENE + 2, 6], [ARENE + 10, 6], [ARENE + 19, 6], [ARENE + 27, 6]);
  o.deco('banniere', [12, 3], [39, 3], [79, 3], [106, 3], [ARENE + 6, 2], [ARENE + 22, 2]); o.deco('tonneau', 2, 17, 43, 69, 95, 113);
  return { ...o.s, theme: 'chateau', temps: 400 };
}

const STAGES = [stagePrairie, stageMontagne, stageNeige, stageChateau];

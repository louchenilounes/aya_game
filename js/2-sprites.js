/* AYA — 2. Dessins : Aya, ennemis, objets */
'use strict';

/* ---------- AYA : couleurs ---------- */
const PAL_AYA = {
  k: '#1b1226',                                   // contour
  h: '#2d2340', H: '#66579a',                     // cheveux noirs + reflet
  f: '#ff4f6d', y: '#ffe08a',                     // fleur rouge
  s: '#e0a274', c: '#f0806f',                     // peau + joues
  w: '#ffffff', e: '#3a2015', m: '#a83248',       // yeux, bouche
  d: '#ffbe3c', D: '#dc8a1c', g: '#ffbe3c',       // robe jaune (g = place du sac)
  l: '#fff3e0', b: '#22a69a',                     // collants, bottes
};
const PAL_AYA_SAC = { ...PAL_AYA, g: '#8a4f2a', d: '#ff8f5a', D: '#cf5a36' }; // avec les cailloux : robe corail + sac brun

/* ---------- PETITE AYA (16 x 20) ---------- */
const P_TETE = [
  "....kkkkkkkk....",
  "..kkhhhhhhhhkk..",
  ".khhhHHHhhhhhhk.",
  ".khhHhhhhhhhhhhk",
  "khhhhhhhhhhhhhhk",
  "khffhhhsshhsshhk",
  "kfyffhssssssssk.",
  "khffhhsswesswek.",
  "khhhhhsseesseek.",
  "khhhhhscsssscsk.",
  "khhhhkhssmmssk..",
  "khhhk.kksssskk..",
];
const P_TETE_CLIN = P_TETE.map((l, i) => i === 7 ? "khffhhssssssssk." : i === 8 ? "khhhhhsskksskkk." : l);
const P_TETE_AIE = P_TETE.map((l, i) => i === 7 ? "khffhhskksskksk." : i === 8 ? "khhhhhsskksskkk." : i === 10 ? "khhhhkhsmmmmsk.." : l);
const P_CORPS = {
  repos: [
    "khhhk.kddddk....",
    ".khk.kdddddDk...",
    "..k.ksdddgDsk...",
    "....kkddggDkk...",
    "....kdddddDDk...",
    ".....kllkllk....",
    ".....kbbkbbbk...",
    ".....kkkkkkkk...",
  ],
  course1: [
    "khhhk.kddddk....",
    "khhk.kdddddDsk..",
    ".kk.ksdddgDksk..",
    "....kkddggDkk...",
    "...kkdddddDDk...",
    "..kbllk.kkllkk..",
    "..kbbk...klbbk..",
    "...kk.....kkkk..",
  ],
  course2: [
    "khhhk.kddddk....",
    ".khk.kdddddDk...",
    "..k..kdsdgDDk...",
    "....kkdsggDkk...",
    "....kdddddDDk...",
    ".....kkllkk.....",
    "......kbbbk.....",
    "......kkkkk.....",
  ],
  course3: [
    "khhhk.kddddk....",
    "khhk.kdddddDk...",
    ".kkksddddgDDk...",
    "...ksdddggDkk...",
    "....kdddddDDk...",
    "...kllkkkllk....",
    "..kbbk..kbbbk...",
    "..kkk...kkkk....",
  ],
  saut: [
    "khhhk.kddddkksk.",
    "khhk.kdddddDsk..",
    ".k..kddddgDkk...",
    "...ksdddggDk....",
    "...kkdddddDDk...",
    "....kllkkllk....",
    "....kbbk.kbbk...",
    ".....kk...kk....",
  ],
  lancer: [
    "khhhk.kddddk....",
    ".khk.kdddddDkkk.",
    "..k.kddddgDssssk",
    "....kkddggDkkkk.",
    "....kdddddDDk...",
    ".....kllkllk....",
    ".....kbbkbbbk...",
    ".....kkkkkkkk...",
  ],
};
const P_JOIE = [
  "......kkkkkkkk......",
  "....kkhhhhhhhhkk....",
  "...khhhHHHHhhhhhk...",
  ".kkkhhHhhhhhhhffkkk.",
  "ksskhhhhhhhhhfyfkssk",
  "ksskhhsshhsshhffkssk",
  "kDskhsssssssssshksDk",
  ".kdkhsskssssksshkdk.",
  ".kddhsksksskskshddk.",
  "..kdhcsssssssschdk..",
  "..kkhhssmmmmsshhkk..",
  "..khhhkssmmsskhhhk..",
  "..khhhkddddddkhhhk..",
  "...khkddddddddkhk...",
  "....kkddddddddkk....",
  ".....kddddddddk.....",
  "....kddddddddddk....",
  "....kDDDDDDDDDDk....",
  ".....kllk..kllk.....",
  "....kbbbk..kbbbk....",
  "....kkkkk..kkkkk....",
];

/* ---------- GRANDE AYA (20 x 32) ---------- */
const G_TETE = [
  "......kkkkkkkk......",
  "....kkhhhhhhhhkk....",
  "...khhhhHHHHhhhhk...",
  "..khhhHHHhhhhhhhhk..",
  ".khhhHHhhhhhhhhhhhk.",
  ".khhhHhhhhhhhhhhhhk.",
  "khhhhhhhhhhhhhhhhhhk",
  "khhffhhhhhshhhhshhhk",
  "khffffhhhssshhsssshk",
  "khfyyfhhsssssssssssk",
  "khffffhhsswessswesk.",
  "khhffhhhsseessseesk.",
  "khhhhhhhsseessseesk.",
  "khhhhhhsccsssssccsk.",
  "khhhhhkhsssmmmsssk..",
  "khhhhhk.kkssssskk...",
];
const G_TETE_CLIN = G_TETE.map((l, i) => i === 10 ? "khffffhhsssssssssss." .slice(0, 18) + "k." : i === 11 ? "khhffhhhsssssssssk.." .slice(0, 17) + "sk." : i === 12 ? "khhhhhhhsskkssskksk." : l);
const G_TORSE = {
  repos: [
    "khhhhhk..kkssskk....",
    "khhhhk..kddddddk....",
    "khhhhk.kddddddddk...",
    ".khhk.kdddddddddDk..",
    ".khhk.kdkdddddgDkdk.",
    "..kk..kskddddggDksk.",
    "......kskddddggDksk.",
    ".......kkddddddDkk..",
    ".......kdddddddDDk..",
    "......kddddddddDDDk.",
    "......kkDDDDDDDDDkk.",
  ],
  avant: [
    "khhhhhk..kkssskk....",
    "khhhhk..kddddddk....",
    "khhhhk.kddddddddk...",
    "khhhk.kdddddddddDk..",
    "khhk..kdkddddgDkddk.",
    ".kk..ksk.kdddggDkssk",
    ".....kk..kdddggDkkk.",
    ".......kkddddddDk...",
    ".......kdddddddDDk..",
    "......kddddddddDDDk.",
    "......kkDDDDDDDDDkk.",
  ],
  arriere: [
    "khhhhhk..kkssskk....",
    "khhhhk..kddddddk....",
    "khhhhk.kddddddddk...",
    "khhhk.kdddddddddDk..",
    "khhk...kdkdddgDdk...",
    ".kk....kskddggDDk...",
    ".......kskddggDDk...",
    ".......kkddddddDk...",
    ".......kdddddddDDk..",
    "......kddddddddDDDk.",
    "......kkDDDDDDDDDkk.",
  ],
  saut: [
    "khhhhhk..kkssskk.kk.",
    "khhhhk..kddddddkkssk",
    "khhhhk.kddddddddkssk",
    "khhhk.kdddddddddDdk.",
    "khhk..kdkdddddgDkk..",
    ".kk..kskdddddggDk...",
    ".....kkkdddddggDk...",
    ".......kkddddddDk...",
    ".......kdddddddDDk..",
    "......kddddddddDDDk.",
    "......kkDDDDDDDDDkk.",
  ],
  lancer: [
    "khhhhhk..kkssskk....",
    "khhhhk..kddddddk....",
    "khhhhk.kddddddddk...",
    ".khhk.kdddddddddDkkk",
    ".khhk.kdkdddddgDdssk",
    "..kk..kskddddggDkkk.",
    "......kskddddggDk...",
    ".......kkddddddDk...",
    ".......kdddddddDDk..",
    "......kddddddddDDDk.",
    "......kkDDDDDDDDDkk.",
  ],
};
const G_JAMBES = {
  repos: ["........kllkkllk....", "........kllk.kllk...", "........kbbk.kbbk...", "........kbbbkkbbbk..", "........kkkkkkkkkk.."],
  ecart: [".......kllkkkllk....", "......kllk...kllk...", ".....kbbk.....kbbk..", ".....kbbbk....kbbbk.", ".....kkkkk....kkkkk."],
  passe: [".........kllllk.....", ".........kllklk.....", ".........kbbkbk.....", ".........kbbbbbk....", ".........kkkkkkk...."],
  saut:  [".......kllkkkllk....", ".......kllk..kllk...", "......kbbk...kbbk...", "......kbbk....kkk...", ".......kk..........."],
};
const G_JOIE = [
  "........kkkkkkkk........",
  "......kkhhhhhhhhkk......",
  ".....khhhHHHHhhhhhk.....",
  "....khhhHHhhhhhhhhhk....",
  ".kk.khhHhhhhhhhhffhk.kk.",
  "ksskkhhhhhhhhhhffffkkssk",
  "ksskkhhhhhhhhhhfyyfkkssk",
  "ksskkhhhsshhsshffffkkssk",
  "kdskkhhssssssssshffkksdk",
  ".kddkhsssssssssssshkddk.",
  ".kddkhssksssssskss" + "hkddk.",
  "..kddhskskssssksks" + "hddk..",
  "...kdhccssssssss" + "cchdk...",
  "...kkhhsssmmmmssshhkk...",
  "...khhhksssmmssskhhhk...",
  "...khhhkkksssskkkhhhk...",
  "...khhhkddddddddkhhhk...",
  "...khhkddddddddddkhhk...",
  "....kkddddddddddddkk....",
  "......kddddddddddk......",
  "......kddddddddddk......",
  "......kddddddddddk......",
  ".....kddddddddddddk.....",
  ".....kddddddddddddk.....",
  "....kDDDDDDDDDDDDDDk....",
  "....kkkkkkkkkkkkkkkk....",
  "......kllk....kllk......",
  "......kllk....kllk......",
  "......kllk....kllk......",
  "......kbbk....kbbk......",
  ".....kbbbk....kbbbk.....",
  ".....kkkkk....kkkkk.....",
];

// AYA[sac ? 1 : 0][taille][pose] = [vers la droite, vers la gauche]
const AYA = [PAL_AYA, PAL_AYA_SAC].map(pal => {
  const S = l => deuxSens(sprite(l, pal));
  const petite = {}, grande = {};
  for (const k in P_CORPS) petite[k] = S(P_TETE.concat(P_CORPS[k]));
  petite.clin = S(P_TETE_CLIN.concat(P_CORPS.repos));
  petite.aie = S(P_TETE_AIE.concat(P_CORPS.saut));
  petite.joie = S(P_JOIE);
  const gr = (t, j, tete = G_TETE) => S(tete.concat(G_TORSE[t], G_JAMBES[j]));
  grande.repos = gr('repos', 'repos'); grande.clin = gr('repos', 'repos', G_TETE_CLIN);
  grande.course1 = gr('avant', 'ecart'); grande.course2 = gr('repos', 'passe'); grande.course3 = gr('arriere', 'ecart');
  grande.saut = gr('saut', 'saut'); grande.lancer = gr('lancer', 'repos'); grande.aie = grande.saut;
  grande.joie = S(G_JOIE);
  return { petite, grande };
});
const ICONE_AYA = sprite(P_TETE, PAL_AYA);

/* ---------- ENNEMIS ---------- */
const IMG = {};
IMG.slime = deuxSens(sprite([
  "................",
  ".....kkkkkk.....",
  "...kkppppppkk...",
  "..kpPPpppppppk..",
  ".kpPPpppppppppk.",
  ".kpwwkppwwkpppk.",
  "kppwkkppwkkppppk",
  "kppppppppppppppk",
  "kpppmmmmpppppppk",
  "kqpppppppppppqqk",
  ".kqqqqqqqqqqqqk.",
  "..kkkkkkkkkkkk..",
], { k: '#3a1430', p: '#ff6fa8', P: '#ffd0e2', q: '#c23f78', w: '#ffffff', m: '#7a1f4a' }), true);

const PAL_CHAUVE = { k: '#22152e', b: '#7a56a6', y: '#ffd166', f: '#ffffff' };
IMG.chauve = [[
  "k..............k", "kk............kk", "kbk...k..k...kbk", "kbbk..kkkk..kbbk", ".kbbkkbbbbkkbbk.",
  "..kbbbybbybbbk..", "...kkbbbbbbkk...", ".....kbffbk.....", "......kkkk......", "................",
], [
  "................", "................", "......k..k......", "......kkkk......", "....kkbbbbkk....",
  "..kkbbybbybbkk..", ".kbbbbbbbbbbbbk.", "kbbk.kbffbk.kbbk", "kbk...kkkk...kbk", "k..............k",
]].map(l => deuxSens(sprite(l, PAL_CHAUVE)));

IMG.herisson = deuxSens(sprite([
  "......k..k..k.....",
  ".....kPkkPkkPk.k..",
  "...kkqPqqPqqPqkPk.",
  "..kkqqPqqPqqPqqqk.",
  ".kffkqqPqqPqqPqqqk",
  ".kfffkqqqPqqPqqPqk",
  "kfwefffkqqqPqqPqqk",
  "nffefffkqqqqqqqqqk",
  "kfffffffkkqqqqqkk.",
  ".kkcffffffffffffk.",
  "...kffkkkkkkffk...",
  "...kkk......kkk...",
], { k: '#2a1a24', q: '#6d4a5c', P: '#ffe9c9', f: '#f0c08a', w: '#ffffff', e: '#1b1226', n: '#d8405a', c: '#e88a70' }), true);

const PAL_GUEPE = { k: '#2a1a10', y: '#ffc933', w: '#d9f6ff' };
IMG.guepe = [[
  ".......kkkk.....", "......kwwwwk.kk.", "......kwwwwkkwwk", ".......kwwwkwwk.", "..kkkkkkkwkkwk..",
  ".kyyykyykyykyk..", "kywkyyykyykyyykk", "kykkyyykyykyyyk.", ".kyyyykyykyyykk.", "..kkkkkyykyykk..", ".....k.kkkkk....",
], [
  "................", "................", "..........kkkk..", ".......kkkwwwwk.", "..kkkkkwwwwwwk..",
  ".kyyykykwwwkkk..", "kywkyyykkkkyyykk", "kykkyyykyykyyyk.", ".kyyyykyykyyykk.", "..kkkkkyykyykk..", ".....k.kkkkk....",
]].map(l => deuxSens(sprite(l, PAL_GUEPE), true));

const BELIER_HAUT = [
  "....kkkkk.................",
  "...kooooOkkkkkkkkkk.......",
  "..koOkkkoOkwwwwwwwwkk.....",
  "..kokffkkoOkwwWwwwwwwkk...",
  ".kffkffkkoOkwwwwwWwwwwwk..",
  ".kfffffkoOkwwwWwwwwwwwwwk.",
  "kffeffffkkwwwwwwwwWwwwwwkk",
  "kffeffffkwwWwwwwwwwwwwWwwk",
  "knfffffkwwwwwwwWwwwwwwwwwk",
  ".kkffffkwwwwwwwwwwwwWwwwkk",
  "...kkkkkwwwwWwwwwwwwwwwwk.",
  "........kwwwwwwwwwWwwwwwk.",
  "........kkWWWWWWWWWWWWWk..",
];
const PAL_BELIER = { k: '#2a2030', o: '#d9b27a', O: '#a97f49', w: '#f6f0ea', W: '#cfc3cc', f: '#6b5566', e: '#ffd166', n: '#e98f8f', g: '#3a2c38' };
IMG.belier = [[
  ".........kkkffkkkkkffkk...", "..........kffk...kffk.....", "..........kffk...kffk.....", "..........kggk...kggk.....", "..........kkkk...kkkk.....",
], [
  ".........kkffkkkkkkkffk...", "........kffk.......kffk...", "........kffk........kffk..", ".......kggk.........kggk..", ".......kkkk.........kkkk..",
]].map(j => deuxSens(sprite(BELIER_HAUT.concat(j), PAL_BELIER), true));

const PAL_AIGLE = { k: '#241408', b: '#8a5427', B: '#5f3716', w: '#fff6e6', y: '#ffbf3a', e: '#1b1226' };
IMG.aigle = [[
  "..............kkk..kkk....", ".............kbbbkkbbbk...", "............kbbBbkbbBbk...", "...........kbbBbbbbBbk....",
  "...kkkk...kbbbBbbbBbbk....", "..kwwwwkkkbbbbbbbBbbk.....", ".kwwewwwwbbbbbbbbbbbkkkk..", "yyywwwwwwbbbbbbbbbbbbbwwk.",
  ".yykwwwkbbbbbbbbbbbbbbwwwk", "....kkkkkkbbbbbbbkkkkkkkk.", ".........kkyykkyyk........", "..........kyk..kyk........", "", "",
], [
  "", "", "", "...kkkk...................", "..kwwwwkkkkkkkkkkk........", ".kwwewwwwbbbbbbbbbbkkkkk..", "yyywwwwwwbbbBbbbbbbbbbwwk.",
  ".yykwwwkbbbbBbbBbbbbbbwwwk", "....kkkkbbbbbBbbBbkkkkkkk.", ".......kbbbBbbbBbbk.......", "........kbbBbbbBbk........", ".........kbbBbbbk.........",
  "..........kkbbkk..........", "............kk............",
]].map(l => deuxSens(sprite(l, PAL_AIGLE), true));

const PAL_NEIGE = { k: '#2a3556', w: '#ffffff', W: '#b9d2ee', o: '#ff8a2a', r: '#4a6cff', p: '#5a3a78', t: '#6b4630' };
const NEIGE = [
  "......kkkkkk......",
  "......kppppk......",
  "......kppppk......",
  "....kkkkkkkkkk....",
  "....kwwwwwwwwk....",
  "...kwkwwwwkwwWk...",
  "...kwwkwwkwwwWk...",
  "..oookwwwwwwwWk...",
  "...kwwwwwwwwWWk...",
  "....kwkkkkwwWk....",
  "....kkrrrrrrkk....",
  "...krrrrrrrrrrk...",
  "t.kwwrrwwwwwwWWk.t",
  ".tkwwrrwwkwwwwWWkt",
  "tkwwwkwwwwwwwwWWkt",
  "kwwwwwwwwkwwwwwWWk",
  "kwwwwwwwwwwwwwwWWk",
  "kwwwwwwwwkwwwwWWWk",
  "kwwwwwwwwwwwwWWWWk",
  ".kwwwwwwwwwwWWWWk.",
  "..kWWWWWWWWWWWWk..",
  "...kkkkkkkkkkkk...",
];
const NEIGE_LANCE = NEIGE.map((l, i) => i === 7 ? "t.oookwwwwwwwWk...".slice(0, 2) + "oookwwwwwwwWk..." : i === 9 ? "....kwkkkkwwWk....".replace('wkkkkw', 'kkkkkk') : l);
IMG.neige = [deuxSens(sprite(NEIGE, PAL_NEIGE), true), deuxSens(sprite(NEIGE_LANCE, PAL_NEIGE), true)];

const PAL_PINGOUIN = { k: '#141a30', b: '#33427a', w: '#ffffff', e: '#141a30', o: '#ff9a2e' };
IMG.pingouin = [deuxSens(sprite([
  "....kkkkkk....", "...kbbbbbbk...", "..kbbbbbbbbk..", "..kwwbbbbbbk..", ".kwewwbbbbbbk.", "oowwwwbbbbbbk.", ".okwwwbbbbbbk.",
  "..kwwwwbbbbbbk", ".kwwwwwwbbkbbk", ".kwwwwwwbbkbbk", ".kwwwwwwwbkbbk", ".kwwwwwwwbbkk.", ".kwwwwwwwbbk..", "..kwwwwwbbk...", "..koookkoook..", "...kkk..kkk...",
], PAL_PINGOUIN), true), deuxSens(sprite([
  ".....kkkk...........", "...kkbbbbkkkkkkk....", "..kbbbbbbbbbbbbbkk..", "..kwwbbbbkkbbbbbbbkk", ".kwewwbbbbbkkbbbbook", "oowwwwwbbbbbbbbbkkk.",
  ".okwwwwwwwwwwwwwk...", "..kkwwwwwwwwwwwk....", "....kkkkkkkkkkk.....",
], PAL_PINGOUIN), true)];

const PAL_ARMURE = { k: '#171426', a: '#9aa3c4', A: '#dfe6ff', v: '#ff5ad0', r: '#e2405a', s: '#4a6cff', S: '#ffd166' };
const ARMURE_CASQUE = [
  ".........krrk.....", "........krrrrk....", ".....kkkkkrrk.....", "....kaaaaakkk.....", "...kaAAaaaaak.....", "...kaAaaaaaak.....",
  "...kkkkkkkaak.....", "...kvkvvkkaak.....", "...kkkkkkkaak.....", "....kaaaaaak......",
];
const ARMURE_SANS = ["", "", "", "", "", "", "", "....vv.vv.........", ".....v..v.........", "....kkkkkkkk......"];
const ARMURE_CORPS = [
  "..kkkkkkkkkkkk....", ".kssssskaaaaaak...", ".ksSsSskaAaaakak..", ".kssSsskaAaaakak..", ".ksSsSskaaaaakak..", ".kssssskaaaaakkk..", "..ksssk.kkkkkk....",
];
const ARMURE_J = [[
  "...ksk.kaaaaaak...", "....k..kaakkaak...", ".......kaak.kaak..", ".......kaak.kaak..", "......kaaak.kaaak.", "......kkkkk.kkkkk.",
], [
  "...ksk..kaaaaak...", "....k...kaaaaak...", ".........kaaak....", ".........kaaak....", "........kaaaaak...", "........kkkkkkk...",
]];
IMG.armure = ARMURE_J.map(j => deuxSens(sprite(ARMURE_CASQUE.concat(ARMURE_CORPS, j), PAL_ARMURE), true));
IMG.armure2 = ARMURE_J.map(j => deuxSens(sprite(ARMURE_SANS.concat(ARMURE_CORPS, j), PAL_ARMURE), true));

/* ---------- OBJETS ---------- */
IMG.gemme = sprite([
  "....kk....", "...kwgk...", "..kwggGk..", ".kwgggGGk.", "kwggggGGGk", "kgggggGGGk", ".kgggGGGk.", "..kggGGk..", "...kgGk...", "....kk....",
], { k: '#173a52', w: '#ffffff', g: '#7ff3ff', G: '#28a9c8' });
IMG.coeur = sprite([
  "..kk...kk...", ".kwrk.krrk..", "kwrrrkrrrRk.", "kwrrrrrrrRk.", "krrrrrrrRRk.", ".krrrrrRRk..", "..krrrRRk...", "...krRRk....", "....kRk.....", ".....k......",
], { k: '#4a1030', r: '#ff5c8a', R: '#c2336a', w: '#ffd1e0' });
IMG.miel = sprite([
  "...kkkkkk...", "..kttttttk..", "...kkkkkk...", "..koyyyyok..", ".kobyyyyook.", "kobbooyoooOk", "kobooooooOOk", "koowwwwwwoOk", "koowkwkwwoOk", "koowwwwwwoOk", ".koooooooOk.", "..kkkkkkkk..",
], { k: '#4a2408', t: '#d98a3a', y: '#ffe27a', b: '#fff0b8', o: '#ffae1f', O: '#d97c10', w: '#fff6e0' });
IMG.sac = sprite([
  "....k..k....", "...kbkkbk...", "...kyyyyk...", "....kbbk....", "..kkbbbbkk..", ".kbBbbbbbbk.", "kbBbbggbbbbk", "kbbbgGggbbbk", "kbbbggggbbbk", "kbbbbggbbbbk", ".kbbbbbbbbk.", "..kkkkkkkk..",
], { k: '#2e180c', b: '#a8683a', B: '#d39a63', y: '#ffd166', g: '#b9b4c9', G: '#f2f0fa' });
IMG.caillou = sprite([".kkkk.", "kGggbk", "kggggk", "kgggbk", "kbgbbk", ".kkkk."], { k: '#241d33', g: '#b9b4c9', G: '#ffffff', b: '#827b99' });
IMG.boule = sprite(["..kkk..", ".kwwwk.", "kwwwwWk", "kwwwwWk", "kwwwWWk", ".kWWWk.", "..kkk.."], { k: '#4a6a9a', w: '#ffffff', W: '#c2dbf4' });
IMG.feu = [[
  "....rrrrr...", "..rroooorrr.", ".rooyyyoorrr", "rooywwyyoorr", "royywwwyyoor", "rooywwyyoorr", ".rooyyyoorrr", "..rroooorrr.", "....rrrrr...",
], [
  "...rrrr..rr.", ".rrooorrrr..", ".royyyoooorr", "royywwyyoor.", "roywwwwyyoor", "royywwyyoor.", ".royyyoooorr", ".rrooorrrr..", "...rrrr..rr.",
]].map(l => deuxSens(sprite(l, { r: '#e8402a', o: '#ff8a1f', y: '#ffd23f', w: '#fffbe0' }), true));
IMG.piece = [
  [".kkkkkk.", "kyyyyyok", "kywyyyok", "kywyOyok", "kywyOyok", "kywyyyok", "kyyyyook", ".kkkkkk."],
  ["..kkkk..", ".kyyyok.", ".kwyyok.", ".kwyOok.", ".kwyOok.", ".kwyyok.", ".kyyook.", "..kkkk.."],
  ["...kk...", "..kyok..", "..kwok..", "..kwok..", "..kwok..", "..kwok..", "..kyok..", "...kk..."],
  ["..kkkk..", ".koyyyk.", ".koyywk.", ".koOywk.", ".koOywk.", ".koyywk.", ".kooyyk.", "..kkkk.."],
].map(l => sprite(l, { k: '#7a4206', y: '#ffd23f', w: '#fffbd0', o: '#f29a14', O: '#e08a0c' }));

// Coffre au trésor
const PAL_COFFRE = { k: '#2e180c', b: '#a8602c', B: '#7c431c', l: '#cf8a48', g: '#ffd23f', G: '#d8961a', w: '#fff3b0', n: '#1a0e08' };
IMG.coffre = [sprite([
  "....kkkkkkkkkkkkkkkkkkkk....",
  "..kkglllllllllllllllllgkkk..",
  ".kbbgbbbbbbbbbbbbbbbbbbgbbk.",
  "kllbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbBBk",
  "kBBBGBBBBBBkggggkBBBBBBGBBBk",
  "kkkkkkkkkkkkgwwgkkkkkkkkkkkk",
  "kgggggggggggggkgggggggggggGk",
  "kkkkkkkkkkkkgkkgkkkkkkkkkkkk",
  "kbbbgbbbbbbkGggGkbbbbbbgbbBk",
  "kbbbgbbbbbbbkkkkbbbbbbbgbbBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kBBBGBBBBBBBBBBBBBBBBBBGBBBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kBBBGBBBBBBBBBBBBBBBBBBGBBBk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkk",
], PAL_COFFRE), sprite([
  "...kkkkkkkkkkkkkkkkkkkkkk...",
  "..kgllllllllllllllllllllgk..",
  ".kbgbbbbbbbbbbbbbbbbbbbbgbk.",
  ".kbgbbbbbbbbbbbbbbbbbbbbgbk.",
  ".kBGBBBBBBBBBBBBBBBBBBBBGBk.",
  ".kkkkkkkkkkkkkkkkkkkkkkkkkk.",
  ".knnnnnnnnnnnnnnnnnnnnnnnnk.",
  ".knnnngwgnngggnnggwgnnnnnnk.",
  ".knnggggggwggggwggggggggnnk.",
  "kkggwggggggggggggggwgggggGkk",
  "kgggggggggggggggggggggggggGk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "kbbbgbbbbbbkGggGkbbbbbbgbbBk",
  "kbbbgbbbbbbbkkkkbbbbbbbgbbBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kBBBGBBBBBBBBBBBBBBBBBBGBBBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kbbbgbbbbbbbbbbbbbbbbbbgbbBk",
  "kBBBGBBBBBBBBBBBBBBBBBBGBBBk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkk",
], PAL_COFFRE)];

IMG.bulle = peindre(48, 48, p => {
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    const d = Math.hypot(x - 23.5, y - 23.5);
    if (Math.abs(d - 20) < 0.7) p(x, y, '#bff6ff', 230);
    else if (d < 20) p(x, y, '#7fe8ff', 38);
    if (Math.abs(d - 16) < 0.7 && x < 17 && y < 17) p(x, y, '#ffffff', 220);
  }
});

/* ---------- LE CROCODILE : GORGEFEU ---------- */
// Dessiné avec des formes : gueule (3 ouvertures), pattes (4 positions), 2 couleurs (normal / en colère)
const CROC_W = 146, CROC_H = 74;
const cacheCroc = {};
function dessinCroc(gueule, pas, colere, etat) {
  const cle = gueule + '|' + pas + '|' + colere + '|' + etat;
  if (cacheCroc[cle]) return cacheCroc[cle];
  const K = 1.18, OY = 8;
  const pal = colere
    ? { base: '#8a4a3a', ombre: '#5c2a2c', clair: '#c47a52', ventre: '#e8c27a', ventreO: '#b98a4e' }
    : { base: '#3f9468', ombre: '#256348', clair: '#74c98a', ventre: '#e6dc98', ventreO: '#b9a965' };
  const TR = '#0f1f1c';
  const img = peindre(CROC_W, CROC_H, p => {
    const pts = l => l.map(([x, y]) => [x * K + 2, y * K + OY]);
    const forme = (l, col, opt = {}) => {
      const P = pts(l), dans = dansPoly(P);
      const xs = P.map(q => q[0]), ys = P.map(q => q[1]);
      const x0 = Math.floor(Math.min(...xs)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1, y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const X = x + 0.5, Y = y + 0.5;
        if (!dans(X, Y)) continue;
        const bord = !dans(X - 1, Y) || !dans(X + 1, Y) || !dans(X, Y - 1) || !dans(X, Y + 1);
        const k = (y - y0) / Math.max(1, y1 - y0);
        let c = col.base;
        if (col.clair && k < 0.24) c = col.clair; else if (col.clair && k < 0.34 && ((x + y) & 1)) c = col.clair;
        if (col.ombre && k > 0.72) c = col.ombre; else if (col.ombre && k > 0.6 && ((x + y) & 1)) c = col.ombre;
        if (opt.ecailles && k > 0.2 && k < 0.7 && (y % 5 === 0 && (x + (y % 10 ? 0 : 4)) % 8 < 3)) c = col.ombre;
        if (bord) c = TR;
        p(x, y, c);
      }
    };
    const peau = { base: pal.base, ombre: pal.ombre, clair: pal.clair };
    const loin = { base: pal.ombre, ombre: melange(pal.ombre, '#000000', 0.3) };
    const patte = (x, dx, haut, large, col) => {
      forme([[x, haut], [x + large, haut], [x + large - 1 + dx * 0.5, 47], [x + large - 1 + dx, 54.5], [x - 5 + dx, 54.5], [x - 4 + dx, 51], [x + 1 + dx * 0.5, 47]], col);
      for (let i = 0; i < 3; i++) { const cx = (x - 4 + dx + i * 3.4) * K + 2, cy = 54 * K + OY - 1; p(cx, cy, '#fff6da'); p(cx + 1, cy, '#fff6da'); p(cx, cy - 1, '#fff6da'); }
    };
    const D = [[0, 0], [4, -4], [0, 0], [-4, 4]][pas];
    // queue
    forme([[86, 20], [98, 25], [106, 24], [111, 17], [113, 7], [117, 3], [120, 12], [118, 25], [110, 36], [98, 41], [86, 42]], peau, { ecailles: true });
    for (const [x, y] of [[96, 22], [104, 21], [109, 14]]) forme([[x - 3, y + 4], [x + 1, y - 4], [x + 4, y + 4]], { base: '#ff8a2a', clair: '#ffd166', ombre: '#d8481f' });
    // pattes du fond
    patte(54, D[1], 34, 9, loin); patte(90, D[0], 34, 10, loin);
    // corps
    forme([[34, 20], [46, 13], [62, 10], [80, 13], [94, 21], [98, 32], [90, 42], [76, 45], [50, 45], [38, 41], [32, 32]], peau, { ecailles: true });
    forme([[40, 38], [52, 40], [76, 40], [90, 37], [86, 43], [76, 45.5], [50, 45.5], [40, 42]], { base: pal.ventre, ombre: pal.ventreO });
    // épines de braise sur le dos
    for (const [x, y] of [[48, 13], [57, 11], [66, 11], [75, 13], [84, 16]]) forme([[x - 4, y + 2], [x, y - 8], [x + 5, y + 2]], { base: '#ff8a2a', clair: '#ffd166', ombre: '#d8481f' });
    // pattes de devant
    patte(43, D[0], 33, 10, peau); patte(80, D[1], 31, 13, peau);
    // gueule
    const ouv = [0, 0.24, 0.5][gueule];
    const piv = [42, 29];
    const tourne = (l, a) => l.map(([x, y]) => { const dx = x - piv[0], dy = y - piv[1]; return [piv[0] + dx * Math.cos(a) - dy * Math.sin(a), piv[1] + dx * Math.sin(a) + dy * Math.cos(a)]; });
    const bas = tourne([[2, 30.5], [40, 31], [46, 36], [38, 42], [22, 40], [6, 37], [1, 34]], -ouv * 0.38);
    const haut = tourne([[48, 15], [40, 9], [32, 7], [27, 12], [16, 17], [8, 15], [2, 17], [0, 23], [1, 29], [6, 31], [40, 31], [48, 27]], ouv * 0.62);
    if (gueule) forme([tourne([[4, 29]], ouv * 0.5)[0], [44, 24], [46, 36], tourne([[4, 32]], -ouv * 0.3)[0]], { base: gueule === 2 ? '#ff9a2a' : '#c23a2a', clair: '#7a1f24', ombre: '#ffd23f' });
    forme(bas, { base: pal.base, ombre: pal.ventre, clair: null });
    for (let i = 0; i < 6; i++) { const t = tourne([[6 + i * 5.6, 31]], -ouv * 0.38)[0]; const x = t[0] * K + 2, y = t[1] * K + OY; if (gueule) for (let q = 0; q < 4; q++) { p(x, y - q, '#fffdf0'); if (q < 2) p(x + 1, y - q, '#d8ccb0'); } }
    forme(haut, peau, { ecailles: true });
    for (let i = 0; i < 7; i++) { const t = tourne([[4 + i * 5.4, 30.5]], ouv * 0.62)[0]; const x = t[0] * K + 2, y = t[1] * K + OY; for (let q = 0; q < 4; q++) { p(x, y + q, '#fffdf0'); if (q < 3) p(x + 1, y + q, '#fffdf0'); if (q < 2) p(x + 2, y + q, '#d8ccb0'); } }
    // narine + œil
    const n = tourne([[5, 18]], ouv * 0.62)[0], nx = n[0] * K + 2, ny = n[1] * K + OY;
    p(nx, ny, TR); p(nx + 1, ny, TR); p(nx + 2, ny, TR); p(nx + 1, ny + 1, '#ff8a2a');
    const o = tourne([[35, 13]], ouv * 0.62)[0], ox = Math.round(o[0] * K + 2), oy = Math.round(o[1] * K + OY);
    if (etat === 'sonne') { for (let i = -3; i <= 3; i++) { p(ox + i, oy + i, TR); p(ox + i, oy - i, TR); p(ox + i + 1, oy + i, TR); p(ox + i + 1, oy - i, TR); } }
    else {
      for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const d = (x / 5) ** 2 + (y / 4) ** 2; if (d <= 1) p(ox + x, oy + y, d > 0.62 ? TR : '#ffe14a'); }
      for (let y = -3; y <= 3; y++) { p(ox - 1, oy + y, '#a81e1e'); p(ox - 2, oy + y, Math.abs(y) < 2 ? '#a81e1e' : '#ffe14a'); }
      for (let i = -7; i <= 4; i++) { p(ox + i, oy - 5 - Math.round(i * 0.45), TR); p(ox + i, oy - 4 - Math.round(i * 0.45), TR); }
    }
  });
  return (cacheCroc[cle] = deuxSens(img, true));
}

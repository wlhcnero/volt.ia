// Ported verbatim from the VOLT Coach IA prototype (Claude Design handoff).

export const MEALS = [
  {
    id: 'pdj', label: 'PETIT-DÉJEUNER', time: '07:30', share: .24, pshare: .27, cf: .50, ff: .25,
    alts: [
      {
        t: 'Bowl skyr, avoine & myrtilles', d: "Skyr 300 g · flocons d'avoine 80 g · myrtilles · miel",
        ing: [{ n: 'Skyr nature', q: 300, u: 'g' }, { n: "Flocons d'avoine", q: 80, u: 'g' }, { n: 'Myrtilles', q: 125, u: 'g' }, { n: 'Miel', q: 1, u: 'cuillère' }],
      },
      {
        t: 'Omelette 4 œufs, pain complet', d: '4 œufs · 2 tranches de pain complet · ½ avocat',
        ing: [{ n: 'Œufs', q: 4, u: 'pièce' }, { n: 'Pain complet', q: 2, u: 'tranche' }, { n: 'Avocat', q: 0.5, u: 'pièce' }],
      },
      {
        t: 'Porridge whey & banane', d: 'Avoine 90 g · whey 30 g · banane · beurre de cacahuète',
        ing: [{ n: "Flocons d'avoine", q: 90, u: 'g' }, { n: 'Whey protéine', q: 30, u: 'g' }, { n: 'Banane', q: 1, u: 'pièce' }, { n: 'Beurre de cacahuète', q: 1, u: 'cuillère' }],
      },
    ],
  },
  {
    id: 'dej', label: 'DÉJEUNER', time: '12:30', share: .31, pshare: .33, cf: .42, ff: .30,
    alts: [
      {
        t: 'Poulet, riz basmati & brocolis', d: "Filet de poulet 180 g · riz 120 g · brocolis · huile d'olive",
        ing: [{ n: 'Filet de poulet', q: 180, u: 'g' }, { n: 'Riz basmati', q: 120, u: 'g' }, { n: 'Brocolis', q: 150, u: 'g' }, { n: "Huile d'olive", q: 1, u: 'cuillère' }],
      },
      {
        t: 'Bœuf 5 %, patates douces', d: 'Bœuf haché 200 g · patate douce 300 g · haricots verts',
        ing: [{ n: 'Bœuf haché 5 %', q: 200, u: 'g' }, { n: 'Patate douce', q: 300, u: 'g' }, { n: 'Haricots verts', q: 150, u: 'g' }],
      },
      {
        t: 'Pâtes complètes au thon', d: 'Pâtes 130 g · thon 160 g · sauce tomate · parmesan',
        ing: [{ n: 'Pâtes complètes', q: 130, u: 'g' }, { n: 'Thon (boîte)', q: 160, u: 'g' }, { n: 'Sauce tomate', q: 100, u: 'g' }, { n: 'Parmesan', q: 20, u: 'g' }],
      },
    ],
  },
  {
    id: 'col', label: 'COLLATION', time: '16:30', share: .14, pshare: .17, cf: .40, ff: .25,
    alts: [
      {
        t: 'Shake whey & banane', d: "Whey 40 g · banane · lait d'amande 250 ml",
        ing: [{ n: 'Whey protéine', q: 40, u: 'g' }, { n: 'Banane', q: 1, u: 'pièce' }, { n: "Lait d'amande", q: 250, u: 'ml' }],
      },
      {
        t: 'Fromage blanc, amandes & miel', d: 'Fromage blanc 250 g · amandes 30 g · miel',
        ing: [{ n: 'Fromage blanc', q: 250, u: 'g' }, { n: 'Amandes', q: 30, u: 'g' }, { n: 'Miel', q: 1, u: 'cuillère' }],
      },
      {
        t: 'Wrap dinde & crudités', d: 'Tortilla complète · blanc de dinde 100 g · crudités',
        ing: [{ n: 'Tortilla complète', q: 1, u: 'pièce' }, { n: 'Blanc de dinde', q: 100, u: 'g' }, { n: 'Crudités (carotte, concombre)', q: 150, u: 'g' }],
      },
    ],
  },
  {
    id: 'din', label: 'DÎNER', time: '20:00', share: .31, pshare: .23, cf: .30, ff: .36,
    alts: [
      {
        t: 'Saumon, patate douce & épinards', d: 'Pavé de saumon 180 g · patate douce 250 g · épinards',
        ing: [{ n: 'Pavé de saumon', q: 180, u: 'g' }, { n: 'Patate douce', q: 250, u: 'g' }, { n: 'Épinards frais', q: 150, u: 'g' }],
      },
      {
        t: 'Tofu sauté, quinoa & légumes', d: 'Tofu ferme 200 g · quinoa 90 g · légumes wok',
        ing: [{ n: 'Tofu ferme', q: 200, u: 'g' }, { n: 'Quinoa', q: 90, u: 'g' }, { n: 'Légumes wok (poivron, carotte, chou)', q: 200, u: 'g' }],
      },
      {
        t: 'Cabillaud, semoule & courgettes', d: 'Cabillaud 220 g · semoule 90 g · courgettes rôties',
        ing: [{ n: 'Cabillaud', q: 220, u: 'g' }, { n: 'Semoule', q: 90, u: 'g' }, { n: 'Courgettes', q: 200, u: 'g' }],
      },
    ],
  },
];

export const EXOS = [
  { id: 'dc', name: 'Développé couché', sets: 4, reps: 8, load: '60 kg', kg: 60, rest: 90 },
  { id: 'di', name: 'Développé incliné haltères', sets: 3, reps: 10, load: '2 × 22 kg', kg: 44, rest: 90 },
  { id: 'dm', name: 'Développé militaire', sets: 4, reps: 8, load: '40 kg', kg: 40, rest: 90 },
  { id: 'el', name: 'Élévations latérales', sets: 4, reps: 12, load: '2 × 10 kg', kg: 20, rest: 60 },
  { id: 'dp', name: 'Dips lestés', sets: 3, reps: 10, load: '+ 10 kg', kg: 100, rest: 90 },
  { id: 'tr', name: 'Extensions triceps poulie', sets: 3, reps: 12, load: '25 kg', kg: 25, rest: 60 },
];

export const REPLIES = {
  seance: "Ok, on compresse. Version 30 min : superset développé couché + élévations latérales, 3 séries par exercice, repos 60 s. Tu gardes 85 % du volume — largement de quoi progresser.",
  cuisine: "Pas de souci. Dîner express (10 min) : omelette 4 œufs, pain complet, skyr en dessert — 720 kcal, 48 g de protéines. Tes macros du jour restent dans la cible.",
  fatigue: "Noté, on lève le pied. Ce soir : volume réduit de 20 %, repos allongés à 2 min. Vise 8 h de sommeil, on réévalue demain matin.",
  default: "C'est noté, je l'intègre à ton plan de la semaine. Tu veux que j'ajuste plutôt la séance de ce soir ou le plan repas ?",
};

// Honest day-one greeting: no invented progress history.
export const INITIAL_CHAT = [
  { mine: false, text: "Salut, je suis ton coach VOLT ⚡ Ton programme et ton plan nutrition du jour sont prêts. Dis-moi comment tu te sens, ce que tu as sous la main ou ce qui te bloque — je m'adapte à toi." },
];

export const CHIPS = [
  { label: 'Adapte ma séance', key: 'seance' },
  { label: "J'ai pas le temps de cuisiner", key: 'cuisine' },
  { label: 'Je me sens fatigué', key: 'fatigue' },
];

export const GOALS = [
  { id: 'perte', title: 'Perte de gras', sub: 'Déficit maîtrisé, muscle préservé' },
  { id: 'maintien', title: 'Maintien', sub: 'Stabiliser ton poids, gagner en force' },
  { id: 'masse', title: 'Prise de masse', sub: 'Surplus propre, +0,25 kg / semaine' },
];

export const ACTS = [
  { id: 'leger', title: 'Léger', sub: '1–2 séances / semaine, travail assis' },
  { id: 'modere', title: 'Modéré', sub: '3–4 séances / semaine' },
  { id: 'intense', title: 'Intense', sub: '5+ séances / semaine, métier actif' },
];

export const GOAL_NAME = { perte: 'Perte de gras', maintien: 'Maintien', masse: 'Prise de masse' };
export const GOAL_SUB = {
  perte: '−0,5 kg / semaine · déficit 450 kcal',
  maintien: 'Stabilisation · maintenance calorique',
  masse: '+0,25 kg / semaine · surplus 350 kcal',
};
export const WEIGHT_DELTA = { perte: '−0,6 kg / sem', masse: '+0,3 kg / sem', maintien: '+0,1 kg / sem' };

export const WEIGHT_OFFSETS = {
  perte: [2.0, 1.7, 1.8, 1.4, 1.1, 1.2, 0.6, 0],
  masse: [-1.6, -1.4, -1.5, -1.1, -0.8, -0.9, -0.4, 0],
  maintien: [0.4, 0.1, -0.2, 0.3, 0, -0.3, 0.2, 0],
};

export const GEN_STEP_LABELS = (fmt, T) => [
  'Analyse de ton profil',
  'Besoins : ' + fmt(T.kcal) + ' kcal · ' + T.prot + ' g de protéines',
  'Programme : 4 séances / semaine · push-pull-legs',
  'Plan repas généré pour 7 jours',
];

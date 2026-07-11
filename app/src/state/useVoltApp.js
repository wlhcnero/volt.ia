import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MEALS, EXOS, REPLIES, INITIAL_CHAT, CHIPS, GOALS, ACTS,
  GOAL_NAME, GOAL_SUB, WEIGHT_DELTA, WEIGHT_OFFSETS,
} from '../data/content';
import { supabase } from '../lib/supabase';

export const AC = 'var(--ac,#C8FF3B)';
const RING_CIRC = 502.7;
const REST_CIRC = 226.2;
const TRAINING_DAYS = [0, 1, 3, 4]; // Lun, Mar, Jeu, Ven

export function fmt(n) {
  return n.toLocaleString('fr-FR');
}
export function w1(n) {
  return n.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Post-workout calorie bonus, scaled to the volume actually validated today —
// a bigger/heavier completed session raises the target (and, via the carb
// formula below, mostly lands as extra carbs), which then flows straight
// into the meal-plan amounts since those are computed as a share of T.kcal.
function workoutBonus(done) {
  const completedVolume = EXOS.filter((e) => done[e.id]).reduce((a, e) => a + e.sets * e.reps * e.kg, 0);
  if (!completedVolume) return 0;
  return Math.min(450, Math.round(completedVolume * 0.028 / 10) * 10);
}

function targets(state) {
  const bmr = 10 * state.poids + 6.25 * state.taille - 5 * state.age + 5;
  const AF = { leger: 1.375, modere: 1.55, intense: 1.725 };
  const ADJ = { perte: -450, maintien: 0, masse: 350 };
  const obj = state.objectif || 'maintien';
  const act = state.activite || 'modere';
  const bonus = workoutBonus(state.done);
  const kcal = Math.round((bmr * AF[act] + ADJ[obj] + bonus) / 10) * 10;
  const prot = Math.round(state.poids * 2 / 5) * 5;
  const fat = Math.round(state.poids * 0.9 / 5) * 5;
  const carb = Math.round((kcal - prot * 4 - fat * 9) / 4 / 5) * 5;
  return { kcal, prot, fat, carb, obj, act, bonus };
}

const NUTRIMENT_KEYS = { kcal: 'energy-kcal_100g', prot: 'proteins_100g', carb: 'carbohydrates_100g', fat: 'fat_100g' };

// Nutriments genuinely missing from OpenFoodFacts (not every product has full
// data) stay `null` all the way through rather than being silently treated as
// 0 — a product with unknown fat isn't the same as a product with 0 g fat,
// and defaulting to 0 would make the daily totals look more precise than
// they actually are.
function parseOffProduct(p) {
  const n = p.nutriments || {};
  const kcal100 = n[NUTRIMENT_KEYS.kcal] ?? (n['energy_100g'] != null ? n['energy_100g'] / 4.184 : null);
  if (!p.product_name || kcal100 == null) return null;
  const macro = (key) => (n[key] != null ? Math.round(n[key]) : null);
  return {
    code: p.code,
    name: p.product_name,
    brand: p.brands ? p.brands.split(',')[0].trim() : '',
    image: p.image_small_url || '',
    kcal100: Math.round(kcal100),
    prot100: macro(NUTRIMENT_KEYS.prot),
    carb100: macro(NUTRIMENT_KEYS.carb),
    fat100: macro(NUTRIMENT_KEYS.fat),
  };
}

const FOOD_FIELDS = 'code,product_name,brands,nutriments,image_small_url';

async function searchOpenFoodFacts(query) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=12&fields=${FOOD_FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Recherche indisponible');
  const data = await res.json();
  return (data.products || []).map(parseOffProduct).filter(Boolean);
}

async function lookupOpenFoodFactsBarcode(code) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FOOD_FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Recherche indisponible');
  const data = await res.json();
  if (data.status !== 1) throw new Error('Produit introuvable pour ce code-barres');
  const product = parseOffProduct(data.product);
  if (!product) throw new Error('Valeurs nutritionnelles indisponibles pour ce produit');
  return product;
}

const EMPTY_MODAL = { open: false, mode: 'search', query: '', results: [], loading: false, error: '', picked: null, grams: 100, manualBarcode: '' };
const EMPTY_PANTRY_MODAL = { open: false, draft: '' };

// Loose two-way substring match ("poulet" matches "filet de poulet" and
// vice versa) — no fuzzy-typo tolerance, just enough to not require the
// pantry item to be typed exactly like the recipe ingredient name.
function fuzzyMatch(a, b) {
  const na = a.trim().toLowerCase();
  const nb = b.trim().toLowerCase();
  if (!na || !nb) return false;
  return na.includes(nb) || nb.includes(na);
}

// Idle-based coach nudge — only fires once today's plan is actually
// incomplete, so it never nags a user who's already done everything.
function computeNudge(state) {
  if (!state.lastActiveAt) return null;
  const hoursIdle = (Date.now() - state.lastActiveAt) / 3600000;
  const doneN = Object.keys(state.done).length;
  const mealsEatenN = Object.values(state.eaten).filter(Boolean).length;
  const dayIncomplete = doneN < EXOS.length || mealsEatenN < Object.keys(state.eaten).length;
  if (!dayIncomplete) return null;
  if (hoursIdle >= 8) {
    return { level: 'strong', message: "Ça fait un moment qu'on ne s'est pas parlé — tout va bien ? Ta séance et ton plan repas du jour t'attendent." };
  }
  if (hoursIdle >= 4) {
    return { level: 'soft', message: "Petit rappel : il te reste des repas à cocher ou ta séance à faire aujourd'hui." };
  }
  return null;
}

export const ACCENT_OPTIONS = [
  { id: 'jaune', hex: '#FFDE59', label: 'Jaune' },
  { id: 'lime', hex: '#C8FF3B', label: 'Lime' },
  { id: 'orange', hex: '#FF5A1F', label: 'Orange' },
  { id: 'cyan', hex: '#2CE0C9', label: 'Cyan' },
];

// Rough daily-burn estimate: a resting/NEAT baseline plus a share of the
// volume actually validated in today's workout — dynamic instead of a fixed
// number, so it moves with what the user actually did (same spirit as the
// post-workout calorie bonus above).
function estimateBurn(state) {
  // Baseline = everyday non-workout activity, scaled to the declared activity
  // level, plus what today's validated exercises actually add.
  const base = { leger: 250, modere: 380, intense: 520 }[state.activite] || 380;
  const completedVolume = EXOS.filter((e) => state.done[e.id]).reduce((a, e) => a + e.sets * e.reps * e.kg, 0);
  return base + Math.round(completedVolume * 0.045);
}

// Local calendar date (not toISOString's UTC date, which can land on the
// wrong day near midnight for timezones ahead of UTC, e.g. France in summer).
function toLocalISO(d) {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function todayISO() {
  return toLocalISO(new Date());
}

const initialState = {
  screen: 'onboarding',
  screenOn: true,
  obStep: 1,
  poids: 82, taille: 178, age: 29,
  objectif: null,
  activite: null,
  generating: false, genStep: -1,
  ringOn: false,
  eaten: { pdj: false, dej: false, col: false, din: false },
  eatenSnapshot: {},
  alt: { pdj: 0, dej: 0, col: 0, din: 0 },
  swapping: null,
  done: {},
  rest: null, restOn: false,
  notif: true,
  accent: '#FFDE59',
  draft: '', typing: false,
  chat: INITIAL_CHAT,
  loggedFoods: [],
  foodModal: EMPTY_MODAL,
  shoppingChecked: {},
  weightLog: [],
  weightModal: { open: false, draft: 82 },
  pantry: [],
  pantryModal: EMPTY_PANTRY_MODAL,
  lastActiveAt: null,
  startedAt: null,
  trainedDates: [],
};

const STORAGE_KEY = 'volt-coach-ia:v1';

// Only the fields worth surviving a reload — mid-animation / in-flight UI
// state (fades, the rest-timer countdown, chat "typing…", the food-search
// modal's live results) resets to a clean slate on load instead.
function toPersist(state) {
  const {
    screenOn: _screenOn, generating: _generating, genStep: _genStep, ringOn: _ringOn, swapping: _swapping,
    rest: _rest, restOn: _restOn, draft: _draft, typing: _typing, foodModal: _foodModal, weightModal: _weightModal,
    pantryModal: _pantryModal,
    ...persistable
  } = state;
  return persistable;
}

// Merges a persisted blob (from localStorage OR the cloud) over a clean
// initial state, sanitizing the landing screen.
function reviveState(saved) {
  const screen = saved.screen === 'generating'
    ? (saved.objectif && saved.activite ? 'home' : 'onboarding')
    : (saved.screen || 'onboarding');
  return { ...initialState, ...saved, screen };
}

function loadPersisted() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return reviveState(JSON.parse(raw));
  } catch {
    return null;
  }
}

// A brand-new user starts with a genuinely clean day: nothing eaten, nothing
// validated, no fabricated history — the app looks "real from day one".
function seedFreshState() {
  return {
    ...initialState,
    lastActiveAt: Date.now(),
    startedAt: Date.now(),
  };
}

export function useVoltApp({ userName = 'Thomas', user = null } = {}) {
  const [state, setState] = useState(() => loadPersisted() || seedFreshState());
  const patch = useCallback((p) => setState((s) => ({ ...s, ...(typeof p === 'function' ? p(s) : p) })), []);

  // ── cloud sync (Supabase) ──
  // On login: the cloud copy wins if it exists; otherwise the current local
  // state seeds the account (first-login migration of pre-account data).
  // `cloudReady` gates uploads so a slow initial fetch can't be overwritten
  // by the debounced save racing it.
  const [cloudReady, setCloudReady] = useState(false);
  useEffect(() => {
    if (!user || !supabase) { setCloudReady(false); return undefined; }
    let cancelled = false;
    supabase
      .from('app_state')
      .select('state')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (!error && data?.state) setState(reviveState(data.state));
        setCloudReady(true);
      });
    return () => { cancelled = true; };
    // user?.id is the identity that matters; `user` object reference churns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Persist on every change — localStorage immediately (offline cache), and
  // the cloud behind a debounce so a burst of taps costs one request.
  // Both fail silently: the app must keep working with storage/network down.
  const cloudSaveTimer = useRef(null);
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist(state)));
    } catch {
      // no-op
    }
    if (user && supabase && cloudReady) {
      clearTimeout(cloudSaveTimer.current);
      const blob = toPersist(state);
      cloudSaveTimer.current = setTimeout(() => {
        supabase
          .from('app_state')
          .upsert({ user_id: user.id, state: blob, updated_at: new Date().toISOString() })
          .then(() => {});
      }, 1200);
    }
    return () => clearTimeout(cloudSaveTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, user?.id, cloudReady]);

  const timeouts = useRef([]);
  const t = useCallback((ms, fn) => {
    const id = setTimeout(fn, ms);
    timeouts.current.push(id);
    return id;
  }, []);
  useEffect(() => () => timeouts.current.forEach(clearTimeout), []);

  // The ring/macro-bar fill-in animation normally triggers via go('home')'s
  // false→true toggle. A page load that resumes straight onto the dashboard
  // (persisted state) never calls go(), so without this the ring would stay
  // permanently empty until the user tabs away and back.
  useEffect(() => {
    if (state.screen === 'home') {
      t(250, () => patch({ ringOn: true }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The idle nudge is purely a function of elapsed real time, which moves
  // even when nothing in `state` changes — so re-render periodically while
  // the tab stays open, otherwise a nudge that becomes due would only ever
  // appear after the next unrelated interaction.
  useEffect(() => {
    const id = setInterval(() => setState((s) => ({ ...s })), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  // Fires a real browser Notification once per nudge level (not on every
  // re-render) — only while this tab is open and permission was granted.
  // True background push (delivered with the app closed) needs a service
  // worker + a server to trigger it, which this app doesn't have.
  const notifiedLevelRef = useRef(null);
  useEffect(() => {
    const nudge = computeNudge(state);
    if (!nudge) { notifiedLevelRef.current = null; return; }
    if (!state.notif) return;
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
    if (Notification.permission !== 'granted') return;
    if (notifiedLevelRef.current === nudge.level) return;
    notifiedLevelRef.current = nudge.level;
    new Notification('VOLT Coach', { body: nudge.message });
  }, [state]);

  // rest timer countdown
  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => {
        const r = s.rest;
        if (!r || r.left <= 0) return s;
        const left = r.left - 1;
        if (left <= 0) {
          t(900, () => patch({ rest: null, restOn: false }));
          return { ...s, rest: { ...r, left: 0 } };
        }
        return { ...s, rest: { ...r, left } };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [t, patch]);

  const go = useCallback((screen) => {
    patch({ screen, screenOn: false });
    t(20, () => patch({ screenOn: true }));
    if (screen === 'home') {
      patch({ ringOn: false });
      t(260, () => patch({ ringOn: true }));
    }
  }, [patch, t]);

  // Sends a chat message. Tries the real AI coach first (/api/coach, a
  // Vercel serverless function backed by the Anthropic API); if the endpoint
  // is absent (local dev), unconfigured, or errors, falls back to the canned
  // replies so the chat never dead-ends.
  const send = useCallback((text, key) => {
    if (!text.trim()) return;
    setState((s) => ({ ...s, chat: [...s.chat, { mine: true, text }], typing: true, draft: '', lastActiveAt: Date.now() }));
    const fallback = () => t(1300, () => setState((s) => ({
      ...s,
      chat: [...s.chat, { mine: false, text: REPLIES[key] || REPLIES.default }],
      typing: false,
    })));
    setState((s) => {
      const T2 = targets(s);
      const doneN = Object.keys(s.done).length;
      const history = [...s.chat, { mine: true, text }].slice(-12)
        .map((m) => ({ role: m.mine ? 'user' : 'assistant', content: m.text }));
      fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history,
          context: {
            objectif: s.objectif, kcalTarget: T2.kcal, protTarget: T2.prot,
            poids: s.poids, exosFaits: doneN, exosTotal: EXOS.length,
            repasCoches: Object.values(s.eaten).filter(Boolean).length,
          },
        }),
      })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('coach unavailable'))))
        .then((data) => {
          if (!data?.text) throw new Error('empty reply');
          setState((s2) => ({ ...s2, chat: [...s2.chat, { mine: false, text: data.text }], typing: false }));
        })
        .catch(fallback);
      return s;
    });
  }, [t]);

  const startGen = useCallback(() => {
    setState((s) => {
      if (!s.activite) return s;
      // First onboarding completion seeds the weight history with the weight
      // the user just entered (not the pre-onboarding default).
      const weightLog = s.weightLog.length ? s.weightLog : [{ date: todayISO(), kg: s.poids }];
      return { ...s, weightLog, generating: true, genStep: -1 };
    });
    [350, 950, 1550, 2150].forEach((ms, i) => t(ms, () => patch({ genStep: i })));
    t(3000, () => {
      patch({ generating: false, genStep: -1 });
      go('home');
    });
  }, [patch, t, go]);

  const validate = useCallback((ex) => {
    setState((s) => {
      if (s.done[ex.id]) return s;
      const done = { ...s.done, [ex.id]: true };
      // Real training history for the RÉGULARITÉ strip: a day counts as
      // trained as soon as at least one exercise was validated on it.
      const today = todayISO();
      const trainedDates = (s.trainedDates || []).includes(today) ? s.trainedDates : [...(s.trainedDates || []), today];
      const n = Object.keys(done).length;
      if (n >= EXOS.length) {
        return { ...s, done, trainedDates, rest: null, restOn: false, lastActiveAt: Date.now() };
      }
      const next = EXOS.find((e) => !done[e.id]);
      t(30, () => patch({ restOn: true }));
      return { ...s, done, trainedDates, rest: { total: ex.rest, left: ex.rest, next: next ? next.name : '' }, restOn: false, lastActiveAt: Date.now() };
    });
  }, [patch, t]);

  const T = useMemo(() => targets(state), [state]);

  // Rebuilt every render (cheap) so each action closes over the latest state —
  // avoids stale-closure bugs from a memoized action set.
  const actions = {
    goHome: () => go('home'),
    goMeals: () => go('meals'),
    goWorkout: () => go('workout'),
    goCoach: () => go('coach'),
    goProfile: () => go('profile'),

    obBack: () => patch((s) => ({ obStep: Math.max(1, s.obStep - 1) })),
    decPoids: () => patch((s) => ({ poids: Math.max(40, s.poids - 1) })),
    incPoids: () => patch((s) => ({ poids: Math.min(180, s.poids + 1) })),
    decTaille: () => patch((s) => ({ taille: Math.max(140, s.taille - 1) })),
    incTaille: () => patch((s) => ({ taille: Math.min(215, s.taille + 1) })),
    decAge: () => patch((s) => ({ age: Math.max(16, s.age - 1) })),
    incAge: () => patch((s) => ({ age: Math.min(90, s.age + 1) })),
    pickGoal: (id) => patch({ objectif: id }),
    pickActivity: (id) => patch({ activite: id }),
    obNext: () => {
      const stepOK = state.obStep === 1 || (state.obStep === 2 && state.objectif) || (state.obStep === 3 && state.activite);
      if (!stepOK) return;
      if (state.obStep < 3) patch({ obStep: state.obStep + 1 });
      else startGen();
    },

    // Toggling a meal "eaten" freezes its current kcal/macros into a
    // snapshot — later changes to the target (e.g. a post-workout bonus)
    // must not silently rewrite what was already logged as eaten.
    toggleMealEaten: (id) => patch((s) => {
      const willBeEaten = !s.eaten[id];
      if (!willBeEaten) {
        const nextSnap = { ...s.eatenSnapshot };
        delete nextSnap[id];
        return { eaten: { ...s.eaten, [id]: false }, eatenSnapshot: nextSnap };
      }
      const m = MEALS.find((mm) => mm.id === id);
      const kcal = Math.round(m.share * T.kcal / 10) * 10;
      const prot = Math.round(m.pshare * T.prot / 5) * 5;
      const snap = { kcal, prot, carb: Math.round(kcal * m.cf / 4), fat: Math.round(kcal * m.ff / 9) };
      return { eaten: { ...s.eaten, [id]: true }, eatenSnapshot: { ...s.eatenSnapshot, [id]: snap }, lastActiveAt: Date.now() };
    }),
    replaceMeal: (id) => {
      const altCount = MEALS.find((m) => m.id === id).alts.length;
      patch({ swapping: id });
      t(170, () => setState((s) => ({
        ...s,
        alt: { ...s.alt, [id]: (s.alt[id] + 1) % altCount },
        swapping: null,
      })));
    },

    validateExercise: (ex) => validate(ex),
    skipRest: () => patch({ rest: null, restOn: false }),
    extendRest: () => patch((s) => (s.rest
      ? { rest: { ...s.rest, total: Math.max(s.rest.total, s.rest.left + 30), left: s.rest.left + 30 } }
      : {})),

    onDraft: (value) => patch({ draft: value }),
    sendDraft: () => send(state.draft, 'default'),
    sendChip: (c) => send(c.label, c.key),

    editGoal: () => { patch({ obStep: 2 }); go('onboarding'); },
    editProfile: () => { patch({ obStep: 1 }); go('onboarding'); },
    restartOb: () => { patch({ obStep: 1 }); go('onboarding'); },
    // Wipes local data back to a fresh install — used after sign-out so the
    // next person on this device doesn't inherit the previous account's data.
    resetLocal: () => setState(seedFreshState()),
    toggleNotif: () => {
      const turningOn = !state.notif;
      if (turningOn && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission();
      }
      patch((s) => ({ notif: !s.notif }));
    },
    setAccent: (hex) => patch({ accent: hex }),

    openWeightModal: () => patch((s) => ({ weightModal: { open: true, draft: s.poids } })),
    closeWeightModal: () => patch({ weightModal: { open: false, draft: state.poids } }),
    decWeightDraft: () => patch((s) => ({ weightModal: { ...s.weightModal, draft: Math.max(40, s.weightModal.draft - 1) } })),
    incWeightDraft: () => patch((s) => ({ weightModal: { ...s.weightModal, draft: Math.min(180, s.weightModal.draft + 1) } })),
    confirmWeightLog: () => patch((s) => {
      const kg = s.weightModal.draft;
      const date = todayISO();
      const idx = s.weightLog.findIndex((e) => e.date === date);
      const weightLog = idx >= 0
        ? s.weightLog.map((e, i) => (i === idx ? { ...e, kg } : e))
        : [...s.weightLog, { date, kg }];
      return { poids: kg, weightLog, weightModal: { open: false, draft: kg }, lastActiveAt: Date.now() };
    }),

    openPantryModal: () => patch({ pantryModal: { open: true, draft: '' } }),
    closePantryModal: () => patch({ pantryModal: EMPTY_PANTRY_MODAL }),
    setPantryDraft: (draft) => patch((s) => ({ pantryModal: { ...s.pantryModal, draft } })),
    addPantryItem: () => patch((s) => {
      const name = s.pantryModal.draft.trim();
      if (!name) return s;
      const exists = s.pantry.some((p) => p.toLowerCase() === name.toLowerCase());
      return {
        pantry: exists ? s.pantry : [...s.pantry, name],
        pantryModal: { ...s.pantryModal, draft: '' },
      };
    }),
    removePantryItem: (name) => patch((s) => ({ pantry: s.pantry.filter((p) => p !== name) })),
    useSuggestion: (mealId, altIndex) => patch((s) => ({ alt: { ...s.alt, [mealId]: altIndex } })),

    goShopping: () => go('shopping'),
    toggleShoppingItem: (key) => patch((s) => ({ shoppingChecked: { ...s.shoppingChecked, [key]: !s.shoppingChecked[key] } })),

    openFoodModal: (mode) => patch({ foodModal: { ...EMPTY_MODAL, open: true, mode: mode || 'search' } }),
    closeFoodModal: () => patch({ foodModal: EMPTY_MODAL }),
    setFoodModalMode: (mode) => patch((s) => ({ foodModal: { ...s.foodModal, mode, error: '' } })),
    setFoodQuery: (query) => patch((s) => ({ foodModal: { ...s.foodModal, query } })),
    searchFood: () => {
      const q = state.foodModal.query.trim();
      if (!q) return;
      patch((s) => ({ foodModal: { ...s.foodModal, loading: true, error: '', results: [] } }));
      searchOpenFoodFacts(q)
        .then((results) => patch((s) => ({ foodModal: { ...s.foodModal, loading: false, results, error: results.length ? '' : 'Aucun résultat pour cette recherche.' } })))
        .catch(() => patch((s) => ({ foodModal: { ...s.foodModal, loading: false, error: "Recherche indisponible — vérifie ta connexion." } })));
    },
    pickFoodResult: (product) => patch((s) => ({ foodModal: { ...s.foodModal, picked: product, grams: 100 } })),
    unpickFood: () => patch((s) => ({ foodModal: { ...s.foodModal, picked: null } })),
    setFoodGrams: (grams) => patch((s) => ({ foodModal: { ...s.foodModal, grams: Math.max(1, Math.min(2000, grams)) } })),
    setManualBarcode: (manualBarcode) => patch((s) => ({ foodModal: { ...s.foodModal, manualBarcode } })),
    lookupBarcode: (code) => {
      if (!code) return;
      patch((s) => ({ foodModal: { ...s.foodModal, loading: true, error: '' } }));
      lookupOpenFoodFactsBarcode(code)
        .then((product) => patch((s) => ({ foodModal: { ...s.foodModal, loading: false, picked: product, grams: 100 } })))
        .catch((e) => patch((s) => ({ foodModal: { ...s.foodModal, loading: false, error: e.message || 'Produit introuvable.' } })));
    },
    confirmAddFood: () => {
      const m = state.foodModal;
      if (!m.picked) return;
      const factor = m.grams / 100;
      const scale = (v) => (v == null ? null : Math.round(v * factor));
      const prot = scale(m.picked.prot100);
      const carb = scale(m.picked.carb100);
      const fat = scale(m.picked.fat100);
      const entry = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2),
        name: m.picked.name,
        brand: m.picked.brand,
        grams: m.grams,
        kcal: scale(m.picked.kcal100) ?? 0,
        prot, carb, fat,
        incomplete: prot == null || carb == null || fat == null,
      };
      patch((s) => ({ loggedFoods: [...s.loggedFoods, entry], foodModal: EMPTY_MODAL, lastActiveAt: Date.now() }));
    },
    removeLoggedFood: (id) => patch((s) => ({ loggedFoods: s.loggedFoods.filter((f) => f.id !== id) })),
  };

  const derived = (() => {
    const S = state;

    // A meal already marked "eaten" shows its frozen snapshot (what was
    // actually logged) rather than live numbers that would otherwise drift
    // if the target changes later (e.g. a post-workout bonus kicking in).
    let mealRows = MEALS.map((m) => {
      const liveKcal = Math.round(m.share * T.kcal / 10) * 10;
      const liveProt = Math.round(m.pshare * T.prot / 5) * 5;
      const eaten = !!S.eaten[m.id];
      const snap = S.eatenSnapshot[m.id];
      const kcal = eaten && snap ? snap.kcal : liveKcal;
      const prot = eaten && snap ? snap.prot : liveProt;
      const carbN = eaten && snap ? snap.carb : Math.round(liveKcal * m.cf / 4);
      const fatN = eaten && snap ? snap.fat : Math.round(liveKcal * m.ff / 9);
      const alt = m.alts[S.alt[m.id] % m.alts.length];
      return {
        id: m.id, label: m.label, time: m.time,
        title: alt.t, desc: alt.d,
        kcal: fmt(kcal), prot,
        kcalN: kcal, protN: prot,
        carbN, fatN,
        op: S.swapping === m.id ? 0 : 1,
        eaten,
      };
    });

    const eatenRows = mealRows.filter((m) => S.eaten[m.id]);
    const loggedKcal = S.loggedFoods.reduce((a, f) => a + (f.kcal ?? 0), 0);
    const loggedProt = S.loggedFoods.reduce((a, f) => a + (f.prot ?? 0), 0);
    const loggedCarb = S.loggedFoods.reduce((a, f) => a + (f.carb ?? 0), 0);
    const loggedFat = S.loggedFoods.reduce((a, f) => a + (f.fat ?? 0), 0);
    const kcalEatenN = eatenRows.reduce((a, m) => a + m.kcalN, 0) + loggedKcal;
    const protEaten = eatenRows.reduce((a, m) => a + m.protN, 0) + loggedProt;
    const carbEaten = eatenRows.reduce((a, m) => a + m.carbN, 0) + loggedCarb;
    const fatEaten = eatenRows.reduce((a, m) => a + m.fatN, 0) + loggedFat;

    const pct = Math.min(kcalEatenN / T.kcal, 1);
    const ringOffset = RING_CIRC * (1 - (S.ringOn ? pct : 0));

    const macros = [
      { label: 'PROTÉINES', cur: protEaten, tgt: T.prot, color: AC },
      { label: 'GLUCIDES', cur: carbEaten, tgt: T.carb, color: '#E9E9EE' },
      { label: 'LIPIDES', cur: fatEaten, tgt: T.fat, color: '#6E6E76' },
    ].map((m) => ({ ...m, w: (S.ringOn ? Math.min(m.cur / m.tgt, 1) * 100 : 0) + '%' }));

    const rawDate = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    const dateCap = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

    const goalW = T.obj === 'perte' ? S.poids - 5 : T.obj === 'masse' ? S.poids + 4 : S.poids;

    // Sparkline: once there are ≥2 real logged weigh-ins, plot those instead
    // of the synthetic placeholder curve — real data replaces the demo
    // approximation as soon as it exists, rather than always faking it.
    const sortedLog = [...S.weightLog].sort((a, b) => a.date.localeCompare(b.date));
    const hasRealHistory = sortedLog.length >= 2;
    let pts, lastPt, weightDelta;
    if (hasRealHistory) {
      const recent = sortedLog.slice(-8);
      const ws = recent.map((e) => e.kg);
      const mn = Math.min(...ws), mx = Math.max(...ws), rg = (mx - mn) || 1;
      const denom = Math.max(recent.length - 1, 1);
      pts = recent.map((e, i) => {
        const x = 4 + i * (104 / denom);
        const y = 5 + ((mx - e.kg) / rg) * 34;
        return x.toFixed(1) + ',' + y.toFixed(1);
      });
      lastPt = pts[pts.length - 1].split(',');
      const first = recent[0], last = recent[recent.length - 1];
      const daysSpan = (new Date(last.date) - new Date(first.date)) / 86400000;
      const perWeek = daysSpan > 0 ? (last.kg - first.kg) / (daysSpan / 7) : 0;
      weightDelta = (perWeek >= 0 ? '+' : '−') + w1(Math.abs(perWeek)) + ' kg / sem';
    } else {
      const offs = WEIGHT_OFFSETS[T.obj];
      const ws = offs.map((o) => S.poids + o);
      const mn = Math.min(...ws), mx = Math.max(...ws), rg = (mx - mn) || 1;
      pts = ws.map((wgt, i) => {
        const x = 4 + i * (104 / 7);
        const y = 5 + ((mx - wgt) / rg) * 34;
        return x.toFixed(1) + ',' + y.toFixed(1);
      });
      lastPt = pts[pts.length - 1].split(',');
      weightDelta = WEIGHT_DELTA[T.obj];
    }

    // Forward-looking (today's plan) rather than claiming a progress history
    // the user doesn't have yet — a day-one account must not read like week 6.
    const coachMsg = {
      perte: 'Cap sur ' + fmt(T.kcal) + ' kcal aujourd’hui, protéines en priorité pour protéger le muscle. Coche tes repas et ta séance — j’ajuste à chaque pesée.',
      masse: 'Objectif prise de masse : ' + fmt(T.kcal) + ' kcal aujourd’hui, glucides autour de l’entraînement. Valide ta séance pour débloquer ton bonus calories.',
      maintien: 'On stabilise : ' + fmt(T.kcal) + ' kcal aujourd’hui, séance push au programme. J’affine ton plan à chaque pesée enregistrée.',
    }[T.obj];

    const stepOK = S.obStep === 1 || (S.obStep === 2 && S.objectif) || (S.obStep === 3 && S.activite);
    const optRow = (list, cur, onPick) => list.map((o) => ({
      id: o.id, title: o.title, sub: o.sub, selected: cur === o.id, pick: () => onPick(o.id),
    }));

    const doneN = Object.keys(S.done).length;
    const allDone = doneN >= EXOS.length;
    const exos = EXOS.map((e, i) => {
      const done = !!S.done[e.id];
      return {
        ...e,
        num: String(i + 1).padStart(2, '0'),
        meta: e.sets + ' séries × ' + e.reps + ' reps · ' + e.load,
        done,
      };
    });
    const volume = EXOS.reduce((a, e) => a + e.sets * e.reps * e.kg, 0);
    const bonusActive = T.bonus > 0;
    const bonusLabel = bonusActive ? `+${T.bonus} kcal (séance)` : '';

    const r = S.rest;
    const restFrac = r ? Math.min(r.left / Math.max(r.total, 1), 1) : 0;
    const restTime = r ? (r.left <= 0 ? 'GO' : Math.floor(r.left / 60) + ':' + String(r.left % 60).padStart(2, '0')) : '';

    const chatMsgs = S.chat;

    const todayIdx = (new Date().getDay() + 6) % 7;
    // Past days light up only if the user actually trained that day
    // (trainedDates) — never from the planned schedule alone.
    const trainedSet = new Set(S.trainedDates || []);
    const weekDays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((letter, i) => {
      const dayDate = new Date();
      dayDate.setDate(dayDate.getDate() - (todayIdx - i));
      const trained = trainedSet.has(toLocalISO(dayDate));
      if (i < todayIdx) {
        return trained
          ? { letter, bg: AC, bd: 'transparent', co: '#0A0A0B' }
          : { letter, bg: '#141416', bd: '#222226', co: '#55555C' };
      }
      if (i === todayIdx) {
        return trained
          ? { letter, bg: AC, bd: 'transparent', co: '#0A0A0B' }
          : { letter, bg: 'color-mix(in oklab, var(--ac,#C8FF3B) 14%, transparent)', bd: AC, co: AC };
      }
      return TRAINING_DAYS.includes(i)
        ? { letter, bg: '#141416', bd: '#2A2A2F', co: '#9A9AA2' }
        : { letter, bg: '#141416', bd: '#1D1D21', co: '#4A4A52' };
    });

    const genLines = [
      'Analyse de ton profil',
      'Besoins : ' + fmt(T.kcal) + ' kcal · ' + T.prot + ' g de protéines',
      'Programme : 4 séances / semaine · push-pull-legs',
      'Plan repas généré pour 7 jours',
    ].map((text, i) => {
      const on = S.genStep >= i;
      return { text, op: on ? 1 : 0.35, co: on ? '#E7E7EC' : '#55555C', ckBg: on ? AC : 'transparent', ckBd: on ? AC : '#2E2E33' };
    });

    const rawName = userName ?? 'Thomas';
    const cleanName = rawName.trim() || 'Thomas';

    const isOnboarding = S.screen === 'onboarding' && !S.generating;

    // ── liste de courses (agrégée depuis les 4 repas sélectionnés aujourd'hui) ──
    const qtyLabel = (q, u) => {
      const n = q % 1 === 0 ? String(q) : q.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
      if (u === 'g' || u === 'ml') return `${n} ${u}`;
      if (u === 'pièce') return `${n} ${q > 1 ? 'pièces' : 'pièce'}`;
      if (u === 'cuillère') return `${n} ${q > 1 ? 'cuillères' : 'cuillère'}`;
      if (u === 'tranche') return `${n} ${q > 1 ? 'tranches' : 'tranche'}`;
      return `${n} ${u}`;
    };
    const shoppingGroups = {};
    MEALS.forEach((m) => {
      const alt = m.alts[S.alt[m.id] % m.alts.length];
      (alt.ing || []).forEach((item) => {
        const key = item.n + '|' + item.u;
        if (!shoppingGroups[key]) shoppingGroups[key] = { key, name: item.n, unit: item.u, qty: 0 };
        shoppingGroups[key].qty += item.q;
      });
    });
    const shoppingList = Object.values(shoppingGroups)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
      .map((it) => ({ ...it, qtyLabel: qtyLabel(it.qty, it.unit), checked: !!S.shoppingChecked[it.key] }));
    const shoppingDone = shoppingList.length > 0 && shoppingList.every((it) => it.checked);

    // ── placard : quel repas puis-je faire avec ce que j'ai déjà ? ──
    // Pour chaque repas non encore mangé, on cherche parmi ses 3 alternatives
    // celle dont le plus d'ingrédients matchent le placard, et on ne retient
    // que les suggestions avec au moins un ingrédient en commun.
    const pantrySuggestions = S.pantry.length === 0 ? [] : MEALS
      .filter((m) => !S.eaten[m.id])
      .map((m) => {
        let best = null;
        m.alts.forEach((alt, altIndex) => {
          const ing = alt.ing || [];
          const matchedCount = ing.filter((item) => S.pantry.some((p) => fuzzyMatch(p, item.n))).length;
          if (!best || matchedCount > best.matched) {
            best = { altIndex, matched: matchedCount, total: ing.length, title: alt.t };
          }
        });
        return best && best.matched > 0 ? {
          mealId: m.id, mealLabel: m.label, altIndex: best.altIndex,
          title: best.title, matched: best.matched, total: best.total,
          alreadyUsed: (S.alt[m.id] % m.alts.length) === best.altIndex,
        } : null;
      })
      .filter(Boolean)
      .sort((a, b) => (b.matched / b.total) - (a.matched / a.total))
      .slice(0, 3);

    // ── journal d'aliments scannés / recherchés ──
    const loggedFoods = S.loggedFoods.map((f) => ({ ...f }));

    // ── modale ajout d'aliment ──
    const fm = S.foodModal;
    const previewScale = (v) => (fm.picked && v != null ? Math.round(v * fm.grams / 100) : null);
    const foodModal = {
      ...fm,
      canAdd: !!fm.picked,
      previewKcal: fm.picked ? Math.round(fm.picked.kcal100 * fm.grams / 100) : 0,
      previewProt: previewScale(fm.picked?.prot100),
      previewCarb: previewScale(fm.picked?.carb100),
      previewFat: previewScale(fm.picked?.fat100),
    };

    const nudge = computeNudge(S);
    const notifPermission = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';

    // Real program week, counted from first onboarding (12-week program).
    const weekNum = Math.min(12, Math.floor((Date.now() - (S.startedAt || Date.now())) / (7 * 86400000)) + 1);
    const weekLabel = 'Semaine ' + weekNum + '/12';

    return {
      weekLabel,
      accent: S.accent, accentOptions: ACCENT_OPTIONS, userName: cleanName, initial: cleanName.charAt(0).toUpperCase(),
      T,
      isOnboarding, isGenerating: S.generating,
      isHome: S.screen === 'home', isMeals: S.screen === 'meals',
      isWorkout: S.screen === 'workout', isCoach: S.screen === 'coach', isProfile: S.screen === 'profile',
      isShopping: S.screen === 'shopping',
      showTabs: !isOnboarding && !S.generating && S.screen !== 'shopping',
      screenOp: S.screenOn ? 1 : 0,

      obStepLabel: S.obStep + '/3',
      obCanBack: S.obStep > 1,
      obSegs: [1, 2, 3].map((i) => ({ on: i <= S.obStep })),
      ob1: S.obStep === 1, ob2: S.obStep === 2, ob3: S.obStep === 3,
      goals: optRow(GOALS, S.objectif, actions.pickGoal),
      acts: optRow(ACTS, S.activite, actions.pickActivity),
      showPreview: S.obStep === 3 && !!S.activite,
      previewKcal: fmt(T.kcal), previewProt: T.prot,
      obCtaLabel: S.obStep === 3 ? 'Générer mon plan' : 'Continuer',
      obCtaOp: stepOK ? 1 : 0.35,
      genLines,

      dateLabel: dateCap.toUpperCase(), dateLabel2: dateCap,
      coachMsg: nudge ? nudge.message : coachMsg,
      nudgeActive: !!nudge,
      kcalEaten: fmt(kcalEatenN), kcalTarget: fmt(T.kcal),
      kcalRest: fmt(Math.max(T.kcal - kcalEatenN, 0)), kcalBurn: fmt(estimateBurn(S)),
      ringOffset, ringCirc: RING_CIRC, macros,
      weightNow: w1(S.poids), weightGoal: w1(goalW), weightDelta,
      sparkPts: pts.join(' '), sparkX: lastPt[0], sparkY: lastPt[1],
      hasRealWeightHistory: hasRealHistory,
      weightModal: S.weightModal,
      weekDays,

      meals: mealRows, protTarget: T.prot,
      loggedFoods, foodModal,
      shoppingList, shoppingDone,
      pantry: S.pantry, pantryModal: S.pantryModal, pantrySuggestions,

      exos, doneLabel: doneN + '/6', workProgW: (doneN / EXOS.length * 100) + '%',
      allDone, volumeLabel: fmt(volume), bonusActive, bonusLabel,

      restVisible: !!r && !isOnboarding && !S.generating && S.screen !== 'shopping',
      restOn: S.restOn,
      restCirc: REST_CIRC,
      restOffset: REST_CIRC * (1 - restFrac), restTime,
      restNext: r && r.next ? 'Ensuite : ' + r.next : 'Dernière ligne droite',

      chatMsgs, typing: S.typing, chips: CHIPS, draft: S.draft,

      goalName: GOAL_NAME[T.obj], goalSub: GOAL_SUB[T.obj],
      notif: S.notif, notifPermission,
    };
  })();

  return { state, derived, actions };
}

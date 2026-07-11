# VOLT Coach IA

A French-language AI fitness & nutrition coaching app — mobile-first web app implementing
the "VOLT" design handoff from Claude Design.

## Provenance

This repo started as a **Claude Design handoff bundle** (`README.md`, `chats/`, `project/`):
a designer mocked up the app in Claude Design's HTML/JS prototyping format (`.dc.html` files,
`x-dc`/`sc-if`/`sc-for`/`{{ }}` templating — not real code) and exported it for implementation.

- `chats/chat1.md` — the design conversation. Read this for *intent*: dark, sporty-premium
  vibe (Whoop / Nike Training Club / Strava, not wellness-pastel), a single lime accent used
  sparingly, big bold numbers as the visual hero, all-French copy with realistic data (no
  lorem ipsum). The user also asked for a mobile-responsive full-screen build (no drawn
  iPhone bezel) — the last unresolved thread in the chat was about opening the prototype
  `.html` file directly on a phone, which doesn't apply to `app/` since it's a real served app.
- `project/VOLT Coach IA.dc.html` — the primary design source of truth (screens, state
  machine, copy, exact style values). `project/volt-device.jsx` / `ios-frame.jsx` /
  `device-or-full.jsx` are just the design tool's preview chrome (iPhone bezel) — intentionally
  **not** reproduced in the real app; `app/` is a normal responsive web app instead.
- `project/volt-export-src.dc.html` and `project/VOLT Coach IA-print-1xw9gx8.dc.html` are
  export/print variants of the same design, not separate designs.
- `project/animations.jsx`, `volt-video-scene.jsx`, `VOLT - Vidéo de présentation.dc.html`,
  `VOLT - Démo interactive.html` relate to a marketing video built later in the chat — out of
  scope for the app implementation.

**`app/` is the real implementation** — a Vite + React app, built by porting the prototype's
template/state 1:1 into JSX + hooks. If the design changes, edit `project/VOLT Coach IA.dc.html`
mentally as the spec and update `app/src` to match; don't try to run the `.dc.html` files
themselves (they need Claude Design's runtime, `support.js`, to render).

## Stack

- Vite + React 19, plain JS (no TS, matching the prototype's JS), inline style objects (no
  CSS framework — the design is small and detail-heavy enough that inline styles ported
  directly from the source's inline CSS keep the two easy to diff against each other).
- State lives in React (`useState`) and is persisted to `localStorage`
  (`useVoltApp.js`: `toPersist()` / `loadPersisted()`), so it survives reloads. No routing
  library — screen switching is a single `state.screen` enum.
- **Optional backend** (see "Backend" section below): Supabase for auth + cross-device sync,
  and a Vercel serverless function (`api/coach.js`) for the real AI coach. Both are env-gated:
  with no env vars configured the app runs in pure local mode, identical to the pre-backend
  version.

## Run it

```
cd app
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to app/dist
npm run lint      # oxlint
```

## Structure

```
app/src/
  state/useVoltApp.js   - all app state + derived view-model, ported from the prototype's
                           `class Component extends DCLogic` (constructor state, targets()
                           Mifflin-St Jeor calc, send()/startGen()/validate() logic).
                           Also owns: workoutBonus() (post-workout kcal bonus scaled to
                           completed volume), OpenFoodFacts search/barcode lookup, the food
                           journal (loggedFoods), and the shopping-list aggregation.
                           Returns { state, derived, actions }.
  data/content.js        - static content ported verbatim: meals + alternatives (each alt now
                           also carries `ing: [{n,q,u}]` structured ingredients for the shopping
                           list, alongside the original display-only `d` description string),
                           exercises, canned coach replies, onboarding goal/activity options.
  screens/                - one file per screen: Onboarding, Generating, Dashboard, Meals,
                           Workout, Coach, Profile, ShoppingList. Each takes { state, derived, actions }.
  components/             - TabBar, RestTimer (overlay), AddFoodModal (search/scan sheet +
                           LoggedFoodRow), WeightLogModal, PantryModal, OptionCard (onboarding
                           radio row), Spinner/TypingDots, icons.jsx (inline SVGs).
  styles.js               - shared style fragments (card, section label, screen padding).
  App.jsx                 - root shell: sets the --ac accent CSS var, picks which screen to
                           render off `derived.isX` flags, renders TabBar + RestTimer + AddFoodModal.
```

`useVoltApp(state)` mirrors the prototype's `renderVals()` pattern: `state` is the raw model,
`derived` is everything a screen needs to render (formatted strings, computed macros, ring
offsets, per-row button handlers already bound) recomputed each render, `actions` are the
user-triggered mutations. When adding a new piece of UI, prefer computing it in `derived`
rather than in the screen component, to keep screens as thin templates.

## Design tokens (from the prototype)

- Background `#0A0A0B` (app) / `#050506` (page behind it), near-black.
- Accent: `#FFDE59` (yellow, sampled from the user's VOLT logo image) by default; lime `#C8FF3B`
  / orange `#FF5A1F` / cyan `#2CE0C9` are also selectable from a swatch picker in Profile
  (`ACCENT_OPTIONS` in `useVoltApp.js`) — this started as a design-tool-only Tweaks toggle in the
  prototype but is now a real, persisted app setting. The whole UI reads off the `--ac` CSS var,
  so another color is a one-line addition to that list.
- Fonts: Barlow (body) + Barlow Condensed (headings/numbers/labels, often uppercase +
  letter-spaced). Loaded from Google Fonts in `index.css`.
- Cards: `#141416` bg, `1px solid #222226` border, `20px` radius, no heavy shadows.

## Known gaps vs. the prototype

- No "start on onboarding vs. dashboard" toggle — that was Claude Design's *preview*-only
  control (Tweaks panel), not an app feature. (The accent switcher equivalent, unlike this one,
  *was* turned into a real feature — see Design tokens above.)
- In local mode (no Supabase env vars) everything lives in one browser's `localStorage` —
  nothing syncs across devices, and clearing site data resets the app to a fresh profile.
  Cloud mode (see Backend below) removes this gap.
- Google Fonts is loaded over the network at runtime (`index.css` `@import`); if the target
  deployment has no egress to fonts.googleapis.com, self-host Barlow/Barlow Condensed instead.

## Features added beyond the original prototype

Requested by the user after the initial build; not in `project/VOLT Coach IA.dc.html`.

- **Food logging (search + barcode scan)** — `useVoltApp.js`: `searchOpenFoodFacts()` /
  `lookupOpenFoodFactsBarcode()` call the free, keyless [OpenFoodFacts](https://world.openfoodfacts.org)
  API directly from the browser. `AddFoodModal.jsx` has two tabs: text search, and a camera
  scanner (`BarcodeDetector`, feature-detected — falls back to a manual barcode-number input
  when unsupported, which is always shown regardless so scanning never fully dead-ends).
  Logged foods (`state.loggedFoods`) add into the dashboard's kcal/macro totals alongside the
  AI-suggested meals. *Note:* this API host isn't on this sandbox's network allowlist, so the
  live call couldn't be exercised end-to-end here — verified instead that the request fires and
  errors are caught and rendered (not a silent failure); it should work from a normal browser.
- **Workout-based calorie bonus** — `workoutBonus(done)` in `useVoltApp.js` scales a kcal bonus
  (capped at 450) to the volume (sets×reps×kg) of exercises actually validated today, and folds
  it into `targets()` before the carb split — so a bigger/heavier completed session raises the
  target, lands mostly as extra carbs (via the existing carb-is-the-remainder formula), and
  automatically inflates the AI-suggested meal amounts (they're already computed as a share of
  the target). Surfaced as a `+N kcal (séance)` badge on Workout, Meals, and Dashboard.
- **Shopping list** — new `shopping` screen, reachable from a button on Meals. Aggregates the
  `ing` arrays of the 4 currently-selected meal alternatives (dedup + sum by name+unit),
  checkable per item. Deliberately has no external retailer link/integration (e.g. Carrefour
  Drive) — there's no public "add to cart" API for that without a retail partnership, so per
  the user's choice this stays a self-contained list rather than a fake/misleading integration.

## Audit pass (bug fixes + polish)

A self-review after the feature additions above turned up several real issues, all fixed and
re-verified end-to-end (including a `localStorage` round-trip test and a `prefers-reduced-motion`
emulated pass) after each change:

- **Retroactive meal-calorie bug (fixed)** — meals were recomputed live from the current target
  on every render, so marking a meal "eaten" and *then* completing a workout (which raises the
  target) silently rewrote what that already-logged meal was worth. Fixed by freezing a
  kcal/prot/carb/fat snapshot (`state.eatenSnapshot`) at the moment a meal is checked eaten;
  `derived` uses the snapshot instead of live numbers for any meal currently marked eaten.
- **`localStorage` persistence (added)** — state now survives a reload (`toPersist()` /
  `loadPersisted()` in `useVoltApp.js`), with transient UI state (fades, in-flight rest timer,
  chat "typing…", food-search results) deliberately excluded and reset fresh on load. Fails
  silently if storage is unavailable (private browsing, quota) — the app still works in-memory.
  Discovered and fixed a knock-on bug from this: the dashboard's calorie ring only ever animated
  in via the `go('home')` navigation transition, so a reload landing straight on the dashboard
  showed a permanently empty ring. Added a mount-time effect to cover that path too.
- **Dynamic calories-burned (fixed)** — was a hardcoded `430` regardless of what the user
  actually did; now `estimateBurn()` scales with the volume validated in today's workout,
  matching the same "your effort changes the numbers" principle as the calorie bonus.
- **Real weight history (added)** — the dashboard sparkline was a synthetic curve offset from
  the current weight, not real data. Users can now log a weigh-in from the dashboard (POIDS
  card, opens `WeightLogModal`); once ≥2 real entries exist the sparkline and the "±kg/semaine"
  trend switch from the synthetic placeholder to actually-logged data. One entry per calendar
  day (re-logging the same day overwrites, doesn't duplicate).
- **Direct profile editing (added)** — editing weight/height/age required restarting the entire
  onboarding flow with no obvious entry point. Added a "MODIFIER" shortcut on Profile that jumps
  straight to the onboarding profile step (reusing that screen rather than building a second
  editing UI).
- **Honest handling of missing OpenFoodFacts data (fixed)** — a product missing e.g. fat data
  was silently counted as 0 g fat, making the daily totals look more precise than they were.
  Missing macros now stay `null` through the pipeline and render as "N/D" in the add-food flow
  and "n/d" + a ⚠ marker on the logged entry, rather than a fabricated number.
- **Accessibility pass (added)** — `aria-label`s on icon-only controls (steppers, close/back
  buttons, send button, toggle switch, accent swatches), proper roles where the visual pattern
  implies one (`role="radio"` for goal/activity picker, `role="switch"` for the notif toggle,
  `role="tab"`/`aria-selected` for the add-food modal's tabs, `aria-current="page"` on the active
  tab), and a global `prefers-reduced-motion` media query in `index.css` that collapses
  animations/transitions app-wide.

Deliberately **not** done, and why:
- **7-day meal plan** — the plan is still generated for "today" only; a real week view would
  need per-day plan data and a day switcher, which is a larger scope than this pass.
- ~~Real AI for the coach chat~~ — was on this list for lack of a backend; now done, see
  Backend below.

## Pantry ("Mon placard") and proactive coach nudges

Two more user-requested features, both fully functional client-side — with one honest caveat
each, called out below rather than faked.

- **Pantry / "what can I cook with what I have"** — `PantryModal.jsx` (reachable from a "MON
  PLACARD" button on Meals) lets the user type ingredients they have as tags (`state.pantry`,
  add/remove via `addPantryItem` / `removePantryItem`). `useVoltApp.js` then matches those,
  case-insensitive substring both ways (`fuzzyMatch`), against the `ing` arrays already on every
  meal alternative (the same data the shopping list uses) to find the best-fitting recipe per
  not-yet-eaten meal slot. Matches surface as an "AVEC TON PLACARD" section on Meals with an
  "UTILISER" button (`useSuggestion(mealId, altIndex)` jumps that meal straight to the matched
  alternative) — or "DÉJÀ PRÉVU", disabled, if that's already the selected one.
  **Caveat:** entry is manual typing, not photo recognition — reading a fridge photo needs a
  vision-capable model call, which needs a backend to hold the API key, same constraint as the
  AI coach chat above.
- **Proactive nudge when the user goes idle** — `state.lastActiveAt` is stamped on every
  meaningful engagement (checking a meal eaten, validating an exercise, logging food/weight,
  sending a chat message) and persists like everything else. `computeNudge()` compares it to
  `Date.now()` and returns a soft nudge past 4h idle or a stronger one past 8h — but only while
  today's plan is actually incomplete (finishing everything clears it immediately, verified).
  It replaces the normal dashboard coach message and tints the coach card's dot/border amber
  (`NUDGE_COLOR` in `Dashboard.jsx`) — a semantic "needs attention" color kept deliberately
  separate from the brand accent. A 5-minute re-render tick keeps it live even with no other
  state changes (elapsed time alone can make a nudge become due). The notif toggle in Profile
  now does something real: turning it on calls `Notification.requestPermission()`, and a real
  `new Notification(...)` fires once per nudge-level transition if permission was granted.
  **Caveat:** this only fires while the tab is open. True push delivered with the app/browser
  closed needs a service worker plus a server to trigger it — same backend gap as above.

## Verification notes for this feature pair

Both were exercised in a real browser (not just read through): the pantry matching was checked
against ingredients chosen to deliberately hit an already-eaten meal (correctly produces no
suggestion), the already-selected alternative (correctly shows "DÉJÀ PRÉVU", disabled), and a
different alternative (correctly shows "UTILISER" and switches it — this caught a real bug,
see below). The nudge was checked by writing a past `lastActiveAt` directly into
`localStorage` and reloading (more reliable than fighting Playwright's clock virtualization
against timers the app had already scheduled before the clock was installed), for both the 4h
and 8h thresholds, confirming the right message, the right `Notification` call, and that
completing the day clears it.

## Backend (Supabase + AI coach) — optional, env-gated

The app has two runtime modes, decided at build time by env vars (see `SETUP.md` for the
non-technical, step-by-step French setup guide):

- **Local mode** (no env vars): exactly the pre-backend app. No auth screen, `localStorage`
  only, canned coach replies. This is what `npm run dev` gives you out of the box.
- **Cloud mode** (`VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` set): email/password auth,
  cross-device sync, and — if `ANTHROPIC_API_KEY` is also set on Vercel — a real AI coach.

Pieces:

- `app/src/lib/supabase.js` — creates the Supabase client, or exports `null` when env vars
  are absent (`cloudEnabled` flag). Everything else branches off that null check, which is
  what keeps local mode byte-identical in behavior.
- `app/src/state/useAuth.js` — session state + `signIn`/`signUp`/`signOut`, with Supabase
  error messages translated to French. In local mode it reports `ready` immediately with no
  user.
- `app/src/screens/Auth.jsx` — VOLT-styled login/signup screen, shown only in cloud mode when
  no session exists. `App.jsx` gates on `auth.cloudEnabled && auth.ready && !auth.user`.
- **Sync model** (`useVoltApp.js`): the whole persisted state blob (same shape as the
  `localStorage` one) lives in a single `app_state` row per user (`user_id` PK, `state` jsonb).
  On login the cloud copy wins if it exists, otherwise the local state seeds the account; a
  `cloudReady` gate stops the debounced save (1200 ms upsert) from racing the initial fetch.
  Sign-out calls `actions.resetLocal()` so the next user on the device starts fresh.
- `supabase/schema.sql` — the one table + RLS policies (each user can only touch their own
  row). Paste into the Supabase SQL editor once per project.
- **Honest fresh start** — signup asks for a prénom (stored in Supabase `user_metadata`,
  used as the display name; falls back to the email prefix for older accounts). A new
  user starts with a genuinely clean day: no meals pre-checked, no fabricated coach
  claims ("+2,5 kg au couché", "ton poids baisse de 0,6 kg/sem" → rewritten
  forward-looking), the chat greeting doesn't invent a week-6 history, "Semaine N/12"
  is computed from `state.startedAt` (stamped at first seed), the RÉGULARITÉ strip only
  lights past days recorded in `state.trainedDates` (stamped on exercise validation, never
  from the planned schedule), Profile shows the real "Membre depuis" date from
  `user.created_at`, the first weight-log entry is seeded at onboarding completion with
  the weight the user actually entered, and the calories-burned baseline scales with the
  declared activity level instead of a flat 380.
- `api/coach.js` — Vercel serverless function (repo root `api/`, auto-detected by Vercel; not
  part of the Vite build). Calls the Anthropic API (`claude-opus-4-8`, adaptive thinking) with
  a French coach system prompt embedding the user's live context (goal, kcal/protein targets,
  workout + meal progress, sent by the client in the request). Deliberately dependency-free
  (raw `fetch`, no root `package.json`) so it can't disturb the Vercel build config. Key
  design point: **every failure path returns non-200**, because the client's `send()` treats
  any failure as "fall back to canned replies" — the chat can never dead-end, and an
  unconfigured deployment degrades to exactly the old behavior. The client truncates history
  to the last 12 turns; the server re-validates and caps message sizes so a hostile client
  can't inflate the bill.

**Bug caught during this verification** (fixed before shipping): the pantry-matching loop
compared `matched.length` — where `matched` was an array on the first iteration but had already
been overwritten with a number (`best.matched`) by the second — so `.length` silently became
`undefined` and no alternative past the first could ever win the comparison. First-recipe-only
matching would have shipped invisibly if the "switch to a different alternative" path hadn't
specifically been tested; the "already selected" and "no match" cases alone didn't expose it.

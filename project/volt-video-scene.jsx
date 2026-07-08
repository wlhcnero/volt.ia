// volt-video-scene.jsx — Vidéo de présentation VOLT (45 s, 1920×1080)
// Lit les globals posés par animations.jsx et ios-frame.jsx (chargés avant via x-import).
/* global React */

const { Stage, Sprite, useSprite, useTime, Easing, animate, clamp } = window;
const IOSDevice = window.IOSDevice;

const AC = '#C8FF3B';
const BG = '#050506';
const COND = "'Barlow Condensed', 'Arial Narrow', sans-serif";
const BODY = "'Barlow', 'Helvetica Neue', sans-serif";
const fmt = (n) => n.toLocaleString('fr-FR');

// ── helpers d'animation ──────────────────────────────────────
function ioOf(t, duration, fadeIn, fadeOut) {
  const a = clamp(t / (fadeIn || 0.6), 0, 1);
  const b = clamp((duration - t) / (fadeOut || 0.45), 0, 1);
  return Math.min(a, b);
}
function rise(t, delay, dur) {
  const p = clamp((t - delay) / (dur || 0.7), 0, 1);
  const e = Easing.easeOutCubic(p);
  return { opacity: e, transform: `translateY(${(1 - e) * 26}px)` };
}
function pop(t, delay, dur) {
  const p = clamp((t - delay) / (dur || 0.45), 0, 1);
  const e = Easing.easeOutBack(p);
  return { opacity: clamp(p * 2, 0, 1), transform: `scale(${0.86 + 0.14 * e})` };
}

// ── briques UI vidéo ─────────────────────────────────────────
function Kicker({ children, style }) {
  return <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 24, letterSpacing: 6, color: AC, ...style }}>{children}</div>;
}
function Headline({ lines, t, delay }) {
  return (
    <div style={{ marginTop: 18 }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: COND, fontWeight: 800, fontSize: 96, lineHeight: 1.0, textTransform: 'uppercase', color: '#F2F2F3', ...rise(t, (delay || 0.25) + i * 0.12) }}>{l}</div>
      ))}
    </div>
  );
}
function Bullets({ items, t, delay }) {
  return (
    <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {items.map((b, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, ...rise(t, (delay || 1.0) + i * 0.18) }}>
          <div style={{ width: 10, height: 10, background: AC, borderRadius: 2, transform: 'rotate(45deg)', flexShrink: 0 }} />
          <div style={{ fontFamily: BODY, fontSize: 27, fontWeight: 500, color: '#C9C9CE' }}>{b}</div>
        </div>
      ))}
    </div>
  );
}

// section générique : texte à gauche, iPhone à droite
function Split({ kicker, lines, sub, bullets, screen }) {
  const { localTime: t, duration } = useSprite();
  const io = ioOf(t, duration, 0.55, 0.45);
  const phoneIn = Easing.easeOutCubic(clamp((t - 0.15) / 0.8, 0, 1));
  const bob = Math.sin(t * 1.1) * 6;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: io }}>
      <div style={{ position: 'absolute', left: 150, top: 0, bottom: 0, width: 960, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={rise(t, 0.1)}><Kicker>{kicker}</Kicker></div>
        <Headline lines={lines} t={t} />
        <div style={{ fontFamily: BODY, fontSize: 30, color: '#8E8E96', marginTop: 26, lineHeight: 1.45, maxWidth: 820, ...rise(t, 0.55) }}>{sub}</div>
        {bullets && <Bullets items={bullets} t={t} />}
      </div>
      <div style={{ position: 'absolute', left: 1310, top: 103 + bob, opacity: phoneIn, transform: `translateY(${(1 - phoneIn) * 60}px)` }}>
        <IOSDevice dark>{screen(t)}</IOSDevice>
      </div>
    </div>
  );
}

// ── morceaux d'écran réutilisés (repris de la maquette) ──────
const card = { background: '#141416', border: '1px solid #222226', borderRadius: 20 };
const lab = { fontFamily: COND, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: '#6E6E76' };

function TabBar({ active }) {
  const items = [
    ['ACCUEIL', <svg key="i" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 11l9-8 9 8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>],
    ['REPAS', <svg key="i" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 13a8 8 0 0 0 16 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /><path d="M2.5 13h19" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /><path d="M9 5.5c3-1.5 3 1.5 6 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>],
    ['ENTRAÎNEMENT', <svg key="i" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M7.5 7.5v9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /><path d="M16.5 7.5v9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /><path d="M7.5 12h9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /><path d="M3.8 9.5v5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /><path d="M20.2 9.5v5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /></svg>],
    ['COACH', <svg key="i" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 4V6.5A2.5 2.5 0 0 1 6 4h12.5A2.5 2.5 0 0 1 21 6.5z" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>],
    ['PROFIL', <svg key="i" width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.6" stroke="currentColor" strokeWidth="1.9" /><path d="M4.5 20.4c.8-3.6 3.9-5.4 7.5-5.4s6.7 1.8 7.5 5.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>],
  ];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'rgba(10,10,11,.9)', borderTop: '1px solid #1D1D21', display: 'flex', padding: '10px 6px 26px', zIndex: 5 }}>
      {items.map(([name, icon], i) => (
        <div key={name} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: i === active ? AC : '#55555C' }}>
          {icon}
          <span style={{ fontFamily: COND, fontWeight: 600, fontSize: 10, letterSpacing: 0.8 }}>{name}</span>
        </div>
      ))}
    </div>
  );
}

function Screen({ children, tab }) {
  return (
    <div style={{ position: 'relative', height: '100%', background: '#0A0A0B', color: '#F2F2F3', fontFamily: BODY, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', padding: '70px 18px 110px' }}>{children}</div>
      {tab !== undefined && <TabBar active={tab} />}
    </div>
  );
}

// 1 · Onboarding (étape 1)
function ScrOnboarding() {
  const stepRow = (label, val, unit) => (
    <div style={{ display: 'flex', alignItems: 'center', ...card, borderRadius: 18, padding: '14px 14px 14px 20px' }}>
      <div style={{ flex: 1, fontSize: 15, fontWeight: 500, color: '#C9C9CE' }}>{label}</div>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #2E2E33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>−</div>
      <div style={{ width: 92, textAlign: 'center' }}><span style={{ fontFamily: COND, fontWeight: 700, fontSize: 38 }}>{val}</span><span style={{ fontSize: 13, color: '#6E6E76' }}> {unit}</span></div>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #2E2E33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>+</div>
    </div>
  );
  return (
    <Screen>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '2px 4px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: COND, fontWeight: 800, fontStyle: 'italic', fontSize: 24, letterSpacing: 1 }}>VOLT<span style={{ color: AC }}>.</span></div>
          <div style={{ border: `1px solid ${AC}66`, color: AC, fontFamily: COND, fontWeight: 600, fontSize: 11, letterSpacing: 1.4, padding: '5px 10px', borderRadius: 999 }}>COACH IA · 5 €/MOIS</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 24 }}>
          <div style={{ flex: 1, display: 'flex', gap: 6 }}>
            <div style={{ flex: 1, height: 3, borderRadius: 99, background: AC }} />
            <div style={{ flex: 1, height: 3, borderRadius: 99, background: '#222226' }} />
            <div style={{ flex: 1, height: 3, borderRadius: 99, background: '#222226' }} />
          </div>
          <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 13, letterSpacing: 1, color: '#6E6E76' }}>1/3</div>
        </div>
        <div style={{ marginTop: 28 }}>
          <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: AC }}>PROFIL</div>
          <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 38, lineHeight: 1.02, textTransform: 'uppercase', marginTop: 6 }}>Parle-nous<br />de toi</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24 }}>
          {stepRow('Poids', 82, 'kg')}
          {stepRow('Taille', 178, 'cm')}
          {stepRow('Âge', 29, 'ans')}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ height: 56, borderRadius: 16, background: AC, color: '#0A0A0B', fontFamily: COND, fontWeight: 700, fontSize: 19, letterSpacing: 1.6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>CONTINUER</div>
      </div>
    </Screen>
  );
}

// 2 · Génération du plan (t local de la section)
function ScrGenerating({ t, t0 }) {
  const lines = ['Analyse de ton profil', 'Besoins : 3 130 kcal · 165 g de protéines', 'Programme : 4 séances / semaine · push-pull-legs', 'Plan repas généré pour 7 jours'];
  const rot = ((t * 320) % 360);
  return (
    <Screen>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 26, padding: '0 16px' }}>
        <div style={{ width: 46, height: 46, borderRadius: '50%', border: '3.5px solid #222226', borderTopColor: AC, transform: `rotate(${rot}deg)` }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 29, textTransform: 'uppercase', lineHeight: 1.05 }}>Génération<br />de ton plan</div>
          <div style={{ fontSize: 13.5, color: '#8E8E96', marginTop: 8 }}>Le coach IA calibre tes calories, macros et séances.</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 284 }}>
          {lines.map((text, i) => {
            const on = t > t0 + 0.55 * i;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: on ? 1 : 0.35 }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? AC : 'transparent', border: `1.5px solid ${on ? AC : '#2E2E33'}` }}>
                  {on && <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#0A0A0B" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
                <div style={{ fontSize: 14, color: on ? '#E7E7EC' : '#55555C' }}>{text}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}

// 3 · Dashboard animé
function ScrDashboard({ t }) {
  const p = Easing.easeOutQuart(clamp((t - 1.0) / 1.5, 0, 1));
  const circ = 502.7;
  const off = circ * (1 - 0.69 * p);
  const kcal = Math.round(2160 * p);
  const macros = [
    ['PROTÉINES', 130, 165, AC],
    ['GLUCIDES', 240, 450, '#E9E9EE'],
    ['LIPIDES', 65, 75, '#6E6E76'],
  ];
  return (
    <Screen tab={0}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={lab}>MARDI 7 JUILLET</div>
          <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 32, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 2 }}>Salut, Thomas</div>
        </div>
        <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#17171A', border: '1px solid #2A2A2F', color: AC, fontFamily: COND, fontWeight: 700, fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>T</div>
      </div>
      <div style={{ ...card, border: `1px solid ${AC}44`, padding: '15px 16px', marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: AC }} />
          <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.6, color: AC }}>COACH IA</span>
          <span style={{ fontSize: 11.5, color: '#6E6E76' }}>· plan ajusté lundi</span>
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.5, color: '#D6D6DC' }}>+0,3 kg cette semaine, courbe propre. Je monte tes glucides de 20 g les jours d'entraînement.</div>
      </div>
      <div style={{ ...card, padding: 18, marginTop: 14 }}>
        <div style={lab}>AUJOURD'HUI</div>
        <div style={{ position: 'relative', width: 190, height: 190, margin: '12px auto 0' }}>
          <svg width="190" height="190" viewBox="0 0 190 190" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="95" cy="95" r="80" fill="none" stroke="#1D1D21" strokeWidth="13" />
            <circle cx="95" cy="95" r="80" fill="none" stroke={AC} strokeWidth="13" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={off} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 48, lineHeight: 1 }}>{fmt(kcal)}</div>
            <div style={{ fontSize: 12.5, color: '#8E8E96', marginTop: 4 }}>kcal consommées</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderTop: '1px solid #1F1F23', marginTop: 16, paddingTop: 12 }}>
          {[['3 130', 'CIBLE', '#F2F2F3'], ['970', 'RESTANTES', AC], ['430', 'BRÛLÉES', '#F2F2F3']].map(([v, l, c]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 21, color: c }}>{v}</div>
              <div style={{ ...lab, fontSize: 10.5, letterSpacing: 1.4, marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 16 }}>
          {macros.map(([l, cur, tgt, color]) => (
            <div key={l}>
              <div style={{ ...lab, fontSize: 10.5, letterSpacing: 1.3 }}>{l}</div>
              <div style={{ marginTop: 4 }}><span style={{ fontFamily: COND, fontWeight: 700, fontSize: 21 }}>{Math.round(cur * p)}</span><span style={{ fontSize: 11.5, color: '#6E6E76' }}> /{tgt} g</span></div>
              <div style={{ height: 5, borderRadius: 99, background: '#1D1D21', marginTop: 7, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 99, background: color, width: `${(cur / tgt) * 100 * p}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...card, padding: 18, marginTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={lab}>SÉANCE DU JOUR</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 12, letterSpacing: 1, color: '#9A9AA2', background: '#1D1D21', padding: '4px 9px', borderRadius: 8 }}>~50 MIN</div>
        </div>
        <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 27, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 10 }}>Push — Pecs & épaules</div>
        <div style={{ height: 46, borderRadius: 14, background: AC, color: '#0A0A0B', fontFamily: COND, fontWeight: 700, fontSize: 16, letterSpacing: 1.4, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 12 }}>COMMENCER LA SÉANCE</div>
      </div>
    </Screen>
  );
}

// 4 · Plan repas
function ScrMeals({ t }) {
  const meals = [
    ['07:30', 'PETIT-DÉJEUNER', 'Bowl skyr, avoine & myrtilles', '750 KCAL', '45 G PROT', true],
    ['12:30', 'DÉJEUNER', 'Poulet, riz basmati & brocolis', '970 KCAL', '55 G PROT', true],
    ['16:30', 'COLLATION', 'Shake whey & banane', '440 KCAL', '30 G PROT', true],
    ['20:00', 'DÎNER', 'Saumon, patate douce & épinards', '970 KCAL', '40 G PROT', false],
  ];
  return (
    <Screen tab={1}>
      <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: AC }}>GÉNÉRÉ PAR TON COACH IA</div>
      <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 32, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 2 }}>Plan repas</div>
      <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 6 }}>Mardi 7 juillet · 3 130 kcal · 165 g de protéines</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
        {meals.map(([time, label, title, kcal, prot, eaten], i) => (
          <div key={label} style={{ ...card, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, ...rise(t, 0.5 + i * 0.22) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontFamily: COND, fontWeight: 600, fontSize: 12, color: '#9A9AA2', background: '#1D1D21', padding: '4px 8px', borderRadius: 8 }}>{time}</span>
              <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5, color: '#6E6E76' }}>{label}</span>
              <div style={{ flex: 1 }} />
              <div style={{ width: 34, height: 34, borderRadius: '50%', border: `1.5px solid ${eaten ? AC : '#2E2E33'}`, background: eaten ? AC : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke={eaten ? '#0A0A0B' : '#3A3A40'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{title}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 13.5, background: '#1D1D21', color: '#E4E4E9', padding: '5px 10px', borderRadius: 999 }}>{kcal}</span>
              <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 13.5, background: `${AC}22`, color: AC, padding: '5px 10px', borderRadius: 999 }}>{prot}</span>
              <div style={{ flex: 1 }} />
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: i === 3 && t > 3.2 ? AC : '#9A9AA2', fontSize: 12.5, fontWeight: 600 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ transform: i === 3 ? `rotate(${Easing.easeInOutCubic(clamp((t - 3.2) / 0.8, 0, 1)) * 360}deg)` : 'none' }}><path d="M21 12a9 9 0 1 1-2.9-6.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M21 3v5h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Remplacer
              </span>
            </div>
          </div>
        ))}
      </div>
    </Screen>
  );
}

// 5 · Séance + timer de repos
function ScrWorkout({ t }) {
  const exos = [
    ['Développé couché', '4 séries × 8 reps · 60 kg'],
    ['Développé incliné haltères', '3 séries × 10 reps · 2 × 22 kg'],
    ['Développé militaire', '4 séries × 8 reps · 40 kg'],
    ['Élévations latérales', '4 séries × 12 reps · 2 × 10 kg'],
    ['Dips lestés', '3 séries × 10 reps · + 10 kg'],
    ['Extensions triceps poulie', '3 séries × 12 reps · 25 kg'],
  ];
  const validated = t > 2.4;
  const timerOn = t > 2.9;
  const left = Math.max(90 - Math.floor(Math.max(t - 2.9, 0)), 86);
  const restCirc = 226.2;
  const restOff = restCirc * (1 - left / 90);
  const tp = Easing.easeOutCubic(clamp((t - 2.9) / 0.5, 0, 1));
  return (
    <Screen tab={2}>
      <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: AC }}>SÉANCE · PUSH</div>
      <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 32, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 2 }}>Pecs, épaules<br />& triceps</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
        <div style={{ flex: 1, height: 4, borderRadius: 99, background: '#1D1D21', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: AC, width: validated ? '16.7%' : '0%', transition: 'width .5s' }} />
        </div>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 14, letterSpacing: 1, color: '#9A9AA2' }}>{validated ? '1/6' : '0/6'}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        {exos.map(([name, meta], i) => {
          const done = i === 0 && validated;
          return (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 14, ...card, borderRadius: 18, padding: '12px 13px 12px 15px', opacity: done ? 0.55 : 1, ...rise(t, 0.4 + i * 0.13) }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? AC : 'transparent', border: `1px solid ${done ? AC : '#2E2E33'}` }}>
                {done
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#0A0A0B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  : <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 13, color: '#8E8E96' }}>0{i + 1}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: done ? '#8E8E96' : '#F2F2F3' }}>{name}</div>
                <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 2 }}>{meta}</div>
              </div>
              {done
                ? <span style={{ color: AC, fontFamily: COND, fontWeight: 700, fontSize: 13, letterSpacing: 1.2, padding: '0 6px' }}>FAIT</span>
                : <span style={{ border: '1px solid #2E2E33', borderRadius: 12, padding: '9px 13px', fontFamily: COND, fontWeight: 700, fontSize: 13, letterSpacing: 1.2 }}>VALIDER</span>}
            </div>
          );
        })}
      </div>
      {timerOn && (
        <div style={{ position: 'absolute', left: 14, right: 14, bottom: 100, background: '#17171A', border: '1px solid #2C2C31', borderRadius: 22, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 18px 40px rgba(0,0,0,.5)', opacity: tp, transform: `translateY(${(1 - tp) * 20}px)`, zIndex: 6 }}>
          <div style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
            <svg width="84" height="84" viewBox="0 0 84 84" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="42" cy="42" r="36" stroke="#232327" strokeWidth="7" fill="none" />
              <circle cx="42" cy="42" r="36" stroke={AC} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={restCirc} strokeDashoffset={restOff} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: COND, fontWeight: 800, fontSize: 23 }}>1:{String(left - 60).padStart(2, '0')}</div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.6, color: AC }}>REPOS</div>
            <div style={{ fontSize: 13.5, fontWeight: 500, color: '#E4E4E9', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Ensuite : Développé incliné haltères</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <span style={{ border: '1px solid #2E2E33', borderRadius: 10, padding: '7px 11px', fontFamily: COND, fontWeight: 700, fontSize: 12.5, letterSpacing: 1 }}>+30 S</span>
              <span style={{ background: `${AC}26`, color: AC, borderRadius: 10, padding: '7px 13px', fontFamily: COND, fontWeight: 700, fontSize: 12.5, letterSpacing: 1 }}>PASSER</span>
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}

// 6 · Chat coach
function ScrCoach({ t }) {
  const bubble = (mine, text, delay, key) => {
    const s = pop(t, delay);
    return (
      <div key={key} style={{ maxWidth: '82%', padding: '11px 14px', borderRadius: 18, fontSize: 14.5, lineHeight: 1.5, alignSelf: mine ? 'flex-end' : 'flex-start', background: mine ? AC : '#17171A', color: mine ? '#0A0A0B' : '#E7E7EC', border: mine ? 'none' : '1px solid #232327', borderBottomRightRadius: mine ? 6 : 18, borderBottomLeftRadius: mine ? 18 : 6, fontWeight: mine ? 500 : 400, ...s }}
      >{text}</div>
    );
  };
  const typing = t > 1.9 && t < 3.3;
  return (
    <Screen tab={3}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 12, borderBottom: '1px solid #1B1B1F', margin: '0 -2px' }}>
        <div style={{ width: 42, height: 42, borderRadius: '50%', background: AC, color: '#0A0A0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: COND, fontWeight: 800, fontStyle: 'italic', fontSize: 19 }}>V</div>
        <div>
          <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 17, letterSpacing: 0.8 }}>COACH VOLT</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 1 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: AC }} />
            <span style={{ fontSize: 12, color: '#8E8E96' }}>En ligne · analyse tes données en continu</span>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 16 }}>
        {bubble(false, "Salut Thomas ! Séance push validée hier — ton développé couché progresse (+2,5 kg). Comment je peux t'aider ?", 0.4, 'b1')}
        {bubble(true, "J'ai pas le temps de cuisiner ce soir", 1.3, 'b2')}
        {typing && (
          <div style={{ alignSelf: 'flex-start', background: '#17171A', border: '1px solid #232327', borderRadius: 18, borderBottomLeftRadius: 6, padding: '13px 14px', display: 'flex', gap: 5 }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#8E8E96', opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 4 + i)) }} />)}
          </div>
        )}
        {bubble(false, "Pas de souci. Dîner express (10 min) : omelette 4 œufs, pain complet, skyr en dessert — 720 kcal, 48 g de protéines. Tes macros restent dans la cible. 💪", 3.4, 'b3')}
      </div>
      <div style={{ position: 'absolute', left: 18, right: 18, bottom: 118, display: 'flex', gap: 8, overflow: 'hidden' }}>
        {['Adapte ma séance', 'Pas le temps de cuisiner', 'Je suis fatigué'].map((c, i) => (
          <span key={c} style={{ flexShrink: 0, background: '#17171A', border: '1px solid #2C2C31', color: '#E4E4E9', borderRadius: 999, padding: '9px 14px', fontSize: 13, fontWeight: 500, ...rise(t, 0.6 + i * 0.12) }}>{c}</span>
        ))}
      </div>
    </Screen>
  );
}

// ── intro / outro ────────────────────────────────────────────
function Intro() {
  const { localTime: t, duration } = useSprite();
  const io = ioOf(t, duration, 0.3, 0.5);
  const logoP = Easing.easeOutExpo(clamp(t / 1.1, 0, 1));
  const lineW = Easing.easeOutQuart(clamp((t - 1.0) / 0.8, 0, 1)) * 330;
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: io }}>
      <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 26, letterSpacing: 10, color: '#8E8E96', ...rise(t, 0.35) }}>COACH FITNESS & NUTRITION PAR IA</div>
      <div style={{ fontFamily: COND, fontWeight: 800, fontStyle: 'italic', fontSize: 260, lineHeight: 1, color: '#F2F2F3', letterSpacing: 4, opacity: logoP, transform: `scale(${0.92 + 0.08 * logoP})`, marginTop: 10 }}>
        VOLT<span style={{ color: AC }}>.</span>
      </div>
      <div style={{ width: lineW, height: 8, background: AC, borderRadius: 4, marginTop: 26 }} />
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 54, textTransform: 'uppercase', color: '#F2F2F3', marginTop: 34, ...rise(t, 1.5) }}>
        Ton coach personnel. <span style={{ color: AC }}>5 €/mois.</span>
      </div>
    </div>
  );
}

function Outro() {
  const { localTime: t } = useSprite();
  const inP = Easing.easeOutExpo(clamp(t / 0.9, 0, 1));
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: COND, fontWeight: 800, fontStyle: 'italic', fontSize: 200, lineHeight: 1, color: '#F2F2F3', letterSpacing: 3, opacity: inP, transform: `scale(${0.94 + 0.06 * inP})` }}>
        VOLT<span style={{ color: AC }}>.</span>
      </div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 52, textTransform: 'uppercase', color: '#F2F2F3', marginTop: 28, ...rise(t, 0.6) }}>
        Programmes · Nutrition · Coach 24/7
      </div>
      <div style={{ fontFamily: BODY, fontSize: 28, color: '#8E8E96', marginTop: 18, ...rise(t, 0.85) }}>
        Généré par l'IA. Ajusté chaque semaine. Sans engagement.
      </div>
      <div style={{ background: AC, color: '#0A0A0B', fontFamily: COND, fontWeight: 700, fontSize: 30, letterSpacing: 2.5, padding: '20px 58px', borderRadius: 18, marginTop: 44, ...pop(t, 1.15, 0.6) }}>
        COMMENCER — 5 €/MOIS
      </div>
    </div>
  );
}

// dots de progression des sections
function Dots() {
  const t = useTime();
  const bounds = [5, 12.5, 19.5, 26.5, 33.5, 40];
  let active = -1;
  for (let i = 0; i < 5; i++) if (t >= bounds[i] && t < bounds[i + 1]) active = i;
  return (
    <div style={{ position: 'absolute', bottom: 44, left: 150, display: 'flex', gap: 12, alignItems: 'center' }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ width: i === active ? 34 : 10, height: 10, borderRadius: 99, background: i === active ? AC : '#2A2A2F', transition: 'width .4s, background .4s' }} />
      ))}
    </div>
  );
}

function Watermark() {
  return (
    <div style={{ position: 'absolute', top: 44, left: 150, fontFamily: COND, fontWeight: 800, fontStyle: 'italic', fontSize: 34, letterSpacing: 1, color: '#F2F2F3' }}>
      VOLT<span style={{ color: AC }}>.</span>
    </div>
  );
}

// ── scène principale ─────────────────────────────────────────
function VoltVideoScene() {
  return (
    <Stage width={1920} height={1080} duration={45} fps={30} background={BG} loop autoplay>
      {/* halo d'ambiance */}
      <Sprite start={0} end={45}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(900px 640px at 68% 45%, ${AC}10, transparent 70%)` }} />
      </Sprite>

      <Sprite start={0} end={5}><Intro /></Sprite>

      <Sprite start={5} end={12.5}>
        <Split
          kicker="01 — PROFIL"
          lines={['30 secondes', 'pour te connaître.']}
          sub="Poids, taille, âge, objectif, niveau d'activité. L'IA calcule tout le reste."
          bullets={['3 130 kcal · 165 g de protéines, calculés pour toi', 'Programme 4 séances / semaine généré', 'Ajusté chaque lundi selon tes progrès réels']}
          screen={(t) => (t < 3.6 ? <ScrOnboarding /> : <ScrGenerating t={t} t0={4.1} />)}
        />
      </Sprite>

      <Sprite start={12.5} end={19.5}>
        <Split
          kicker="02 — DASHBOARD"
          lines={['Tes stats,', 'en grand.']}
          sub="Calories, macros, séance du jour : tout ce qui compte, d'un coup d'œil."
          bullets={['Anneau de calories en temps réel', 'Protéines · glucides · lipides suivis', 'Un message du coach chaque matin']}
          screen={(t) => <ScrDashboard t={t} />}
        />
      </Sprite>

      <Sprite start={19.5} end={26.5}>
        <Split
          kicker="03 — NUTRITION"
          lines={['Un plan repas', 'généré chaque jour.']}
          sub="4 repas calibrés sur tes macros. Pas d'inspiration ? Remplace en un tap."
          bullets={['Calories & protéines par repas', '« Remplacer ce repas » : 3 alternatives', 'Plan régénéré chaque semaine']}
          screen={(t) => <ScrMeals t={t} />}
        />
      </Sprite>

      <Sprite start={26.5} end={33.5}>
        <Split
          kicker="04 — ENTRAÎNEMENT"
          lines={['Des séances qui', "s'adaptent à toi."]}
          sub="Séries, reps, charges — programmées par l'IA, ajustées à tes performances."
          bullets={['Timer de repos automatique', 'Charges qui progressent avec toi', 'Volume réduit quand tu fatigues']}
          screen={(t) => <ScrWorkout t={t} />}
        />
      </Sprite>

      <Sprite start={33.5} end={40}>
        <Split
          kicker="05 — COACH IA"
          lines={['Un coach qui', 'répond. 24/7.']}
          sub="Adapte ta séance, ton plan repas, ta récup — en une phrase."
          bullets={['« Adapte ma séance »', '« J\u2019ai pas le temps de cuisiner »', '« Je me sens fatigué »']}
          screen={(t) => <ScrCoach t={t} />}
        />
      </Sprite>

      <Sprite start={5} end={40}><Watermark /><Dots /></Sprite>

      <Sprite start={40} end={45}><Outro /></Sprite>
    </Stage>
  );
}

window.VoltVideoScene = VoltVideoScene;

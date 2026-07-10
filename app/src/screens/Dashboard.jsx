import { cond, screenPad, sectionLabel, card, fadeStyle } from '../styles';
import { ChevronRight } from '../components/icons';

// Semantic "the coach needs your attention" color — deliberately separate
// from the brand accent, which stays reserved for normal/positive state.
const NUDGE_COLOR = '#FFB020';

export default function Dashboard({ derived, actions }) {
  const d = derived;
  const coachColor = d.nudgeActive ? NUDGE_COLOR : 'var(--ac,#C8FF3B)';
  return (
    <div style={{ ...screenPad, ...fadeStyle(d.screenOp) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={sectionLabel}>{d.dateLabel}</div>
          <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 32, letterSpacing: 0.5, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 2 }}>
            Salut, {d.userName}
          </div>
        </div>
        <button
          onClick={actions.goProfile}
          aria-label="Voir le profil"
          style={{
            width: 42, height: 42, borderRadius: '50%', background: '#17171A', border: '1px solid #2A2A2F',
            color: 'var(--ac,#C8FF3B)', fontFamily: cond, fontWeight: 700, fontSize: 17, cursor: 'pointer', flexShrink: 0,
          }}
        >{d.initial}</button>
      </div>

      <button
        onClick={actions.goCoach}
        style={{
          width: '100%', textAlign: 'left', background: '#141416',
          border: `1px solid color-mix(in oklab, ${coachColor} 32%, #232327)`, borderRadius: 20,
          padding: '15px 16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8,
          marginTop: 18, fontFamily: "'Barlow',sans-serif",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: coachColor }} />
          <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.6, color: coachColor }}>COACH IA</span>
          {!d.nudgeActive && <span style={{ fontSize: 11.5, color: '#6E6E76' }}>· plan ajusté lundi</span>}
          <div style={{ flex: 1 }} />
          <ChevronRight style={{ color: '#6E6E76' }} />
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.5, color: '#D6D6DC' }}>{d.coachMsg}</div>
      </button>

      <div style={{ ...card, marginTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={sectionLabel}>AUJOURD'HUI</div>
          <div style={{ flex: 1 }} />
          <button
            onClick={actions.goMeals}
            style={{ background: 'none', border: 'none', color: 'var(--ac,#C8FF3B)', fontFamily: cond, fontWeight: 600, fontSize: 13, letterSpacing: 1, cursor: 'pointer', padding: 0 }}
          >PLAN REPAS →</button>
        </div>
        <div style={{ position: 'relative', width: 190, height: 190, margin: '14px auto 0' }}>
          <svg width="190" height="190" viewBox="0 0 190 190" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="95" cy="95" r="80" fill="none" stroke="#1D1D21" strokeWidth="13" />
            <circle
              cx="95" cy="95" r="80" fill="none" stroke="var(--ac,#C8FF3B)" strokeWidth="13" strokeLinecap="round"
              strokeDasharray={d.ringCirc} strokeDashoffset={d.ringOffset}
              style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)' }}
            />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 48, lineHeight: 1 }}>{d.kcalEaten}</div>
            <div style={{ fontSize: 12.5, color: '#8E8E96', marginTop: 4 }}>kcal consommées</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderTop: '1px solid #1F1F23', marginTop: 18, paddingTop: 14 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 21 }}>{d.kcalTarget}</div>
            <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.4, color: '#6E6E76', marginTop: 2 }}>CIBLE</div>
            {d.bonusActive && <div style={{ fontSize: 10.5, color: 'var(--ac,#C8FF3B)', marginTop: 3 }}>{d.bonusLabel}</div>}
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 21, color: 'var(--ac,#C8FF3B)' }}>{d.kcalRest}</div>
            <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.4, color: '#6E6E76', marginTop: 2 }}>RESTANTES</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 21 }}>{d.kcalBurn}</div>
            <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.4, color: '#6E6E76', marginTop: 2 }}>BRÛLÉES</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 18 }}>
          {d.macros.map((mc) => (
            <div key={mc.label}>
              <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.3, color: '#6E6E76' }}>{mc.label}</div>
              <div style={{ marginTop: 4 }}>
                <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 21 }}>{mc.cur}</span>
                <span style={{ fontSize: 11.5, color: '#6E6E76' }}> /{mc.tgt} g</span>
              </div>
              <div style={{ height: 5, borderRadius: 99, background: '#1D1D21', marginTop: 7, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 99, background: mc.color, width: mc.w, transition: 'width 1s cubic-bezier(.22,1,.36,1)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...card, marginTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={sectionLabel}>SÉANCE DU JOUR</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 1, color: '#9A9AA2', background: '#1D1D21', padding: '4px 9px', borderRadius: 8 }}>~50 MIN</div>
        </div>
        <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 29, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 10 }}>Push — Pecs &amp; épaules</div>
        <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 5 }}>6 exercices · Semaine 6/12 · Intensité RPE 8</div>
        <button
          onClick={actions.goWorkout}
          style={{
            width: '100%', height: 48, borderRadius: 14, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B',
            fontFamily: cond, fontWeight: 700, fontSize: 16, letterSpacing: 1.4, cursor: 'pointer', marginTop: 14,
          }}
        >COMMENCER LA SÉANCE</button>
      </div>

      <div style={{ ...card, marginTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={sectionLabel}>POIDS</div>
              <button
                onClick={actions.openWeightModal}
                aria-label="Enregistrer ton poids du jour"
                style={{
                  width: 20, height: 20, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent',
                  color: 'var(--ac,#C8FF3B)', fontSize: 13, lineHeight: 1, cursor: 'pointer', padding: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >+</button>
            </div>
            <div style={{ marginTop: 6 }}>
              <span style={{ fontFamily: cond, fontWeight: 800, fontSize: 38, lineHeight: 1 }}>{d.weightNow}</span>
              <span style={{ fontSize: 13, color: '#6E6E76' }}> kg</span>
            </div>
            <div style={{
              display: 'inline-block', background: 'color-mix(in oklab, var(--ac,#C8FF3B) 13%, transparent)', color: 'var(--ac,#C8FF3B)',
              fontFamily: cond, fontWeight: 600, fontSize: 12.5, letterSpacing: 0.5, padding: '4px 9px', borderRadius: 8, marginTop: 9,
            }}>{d.weightDelta}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <svg width="112" height="44" viewBox="0 0 112 44">
              <polyline points={d.sparkPts} fill="none" stroke="var(--ac,#C8FF3B)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
              <circle cx={d.sparkX} cy={d.sparkY} r="3.5" fill="var(--ac,#C8FF3B)" />
            </svg>
            <div style={{ fontSize: 11.5, color: '#6E6E76', marginTop: 4 }}>Objectif {d.weightGoal} kg</div>
          </div>
        </div>
        {!d.hasRealWeightHistory && (
          <div style={{ fontSize: 11, color: '#55555C', marginTop: 10 }}>Courbe estimée — enregistre ton poids pour un vrai suivi.</div>
        )}
      </div>

      <div style={{ ...card, padding: '16px 18px', marginTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={sectionLabel}>RÉGULARITÉ</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontSize: 11.5, color: '#6E6E76' }}>Semaine 6/12</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
          {d.weekDays.map((day, i) => (
            <div
              key={i}
              style={{
                width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: cond, fontWeight: 700, fontSize: 13, background: day.bg, border: `1px solid ${day.bd}`, color: day.co,
              }}
            >{day.letter}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

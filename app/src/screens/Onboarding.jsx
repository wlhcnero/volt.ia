import { cond } from '../styles';
import { ChevronLeft } from '../components/icons';
import OptionCard from '../components/OptionCard';

function Stepper({ label, value, unit, onDec, onInc }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', background: '#141416', border: '1px solid #222226',
      borderRadius: 18, padding: '14px 14px 14px 20px',
    }}>
      <div style={{ flex: 1, fontSize: 15, fontWeight: 500, color: '#C9C9CE' }}>{label}</div>
      <button
        onClick={onDec}
        aria-label={`Diminuer : ${label}`}
        style={{
          width: 40, height: 40, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent',
          color: '#F2F2F3', fontSize: 20, cursor: 'pointer', padding: 0,
        }}
      >−</button>
      <div style={{ width: 92, textAlign: 'center' }}>
        <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 38 }}>{value}</span>
        <span style={{ fontSize: 13, color: '#6E6E76' }}> {unit}</span>
      </div>
      <button
        onClick={onInc}
        aria-label={`Augmenter : ${label}`}
        style={{
          width: 40, height: 40, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent',
          color: '#F2F2F3', fontSize: 20, cursor: 'pointer', padding: 0,
        }}
      >+</button>
    </div>
  );
}

function StepHeader({ eyebrow, title, sub }) {
  return (
    <div style={{ marginTop: 32 }}>
      <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: 'var(--ac,#C8FF3B)' }}>{eyebrow}</div>
      <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 38, lineHeight: 1.02, textTransform: 'uppercase', marginTop: 6 }}>{title}</div>
      <div style={{ fontSize: 14.5, color: '#8E8E96', marginTop: 10, lineHeight: 1.5 }}>{sub}</div>
    </div>
  );
}

export default function Onboarding({ state, derived, actions }) {
  const d = derived;
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '72px 22px 26px', opacity: d.screenOp, transition: 'opacity .25s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: cond, fontWeight: 800, fontStyle: 'italic', fontSize: 24, letterSpacing: 1 }}>
          VOLT<span style={{ color: 'var(--ac,#C8FF3B)' }}>.</span>
        </div>
        <div style={{
          border: '1px solid color-mix(in oklab, var(--ac,#C8FF3B) 45%, transparent)', color: 'var(--ac,#C8FF3B)',
          fontFamily: cond, fontWeight: 600, fontSize: 11, letterSpacing: 1.4, padding: '5px 10px', borderRadius: 999,
        }}>COACH IA · 5 €/MOIS</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 26 }}>
        {d.obCanBack && (
          <button
            onClick={actions.obBack}
            aria-label="Étape précédente"
            style={{
              width: 30, height: 30, borderRadius: '50%', border: '1px solid #2A2A2F', background: 'transparent',
              color: '#9A9AA2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 0, flexShrink: 0,
            }}
          ><ChevronLeft /></button>
        )}
        <div style={{ flex: 1, display: 'flex', gap: 6 }}>
          {d.obSegs.map((sg, i) => (
            <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: sg.on ? 'var(--ac,#C8FF3B)' : '#222226', transition: 'background .3s' }} />
          ))}
        </div>
        <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 13, letterSpacing: 1, color: '#6E6E76' }}>{d.obStepLabel}</div>
      </div>

      {d.ob1 && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <StepHeader eyebrow="PROFIL" title={<>Parle-nous<br />de toi</>} sub="Ton coach calcule tes besoins caloriques à partir de ton profil." />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            <Stepper label="Poids" value={state.poids} unit="kg" onDec={actions.decPoids} onInc={actions.incPoids} />
            <Stepper label="Taille" value={state.taille} unit="cm" onDec={actions.decTaille} onInc={actions.incTaille} />
            <Stepper label="Âge" value={state.age} unit="ans" onDec={actions.decAge} onInc={actions.incAge} />
          </div>
        </div>
      )}

      {d.ob2 && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <StepHeader eyebrow="OBJECTIF" title="Ton objectif" sub="Le plan s'ajuste chaque semaine selon tes progrès réels." />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            {d.goals.map((g) => <OptionCard key={g.id} title={g.title} sub={g.sub} selected={g.selected} onPick={g.pick} />)}
          </div>
        </div>
      )}

      {d.ob3 && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <StepHeader eyebrow="ACTIVITÉ" title="Ton niveau" sub="Pour calibrer tes calories et ton volume d'entraînement." />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            {d.acts.map((g) => <OptionCard key={g.id} title={g.title} sub={g.sub} selected={g.selected} onPick={g.pick} />)}
          </div>
          {d.showPreview && (
            <div style={{ textAlign: 'center', fontSize: 13.5, color: '#8E8E96', marginTop: 22 }}>
              Ton plan : <span style={{ color: 'var(--ac,#C8FF3B)', fontWeight: 600 }}>{d.previewKcal} kcal</span> · <span style={{ color: 'var(--ac,#C8FF3B)', fontWeight: 600 }}>{d.previewProt} g de protéines</span> / jour
            </div>
          )}
        </div>
      )}

      <div style={{ flex: 1 }} />
      <button
        onClick={actions.obNext}
        style={{
          width: '100%', height: 56, borderRadius: 16, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B',
          fontFamily: cond, fontWeight: 700, fontSize: 19, letterSpacing: 1.6, textTransform: 'uppercase', cursor: 'pointer',
          marginTop: 18, opacity: d.obCtaOp, transition: 'opacity .2s,transform .1s',
        }}
      >{d.obCtaLabel}</button>
    </div>
  );
}

import { cond, screenPad, fadeStyle } from '../styles';
import { Check } from '../components/icons';

export default function Workout({ derived, actions }) {
  const d = derived;
  return (
    <div style={{ ...screenPad, ...fadeStyle(d.screenOp) }}>
      <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: 'var(--ac,#C8FF3B)' }}>SÉANCE · PUSH</div>
      <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 32, letterSpacing: 0.5, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 2 }}>
        Pecs, épaules<br />&amp; triceps
      </div>
      <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 6 }}>6 exercices · ~50 min · {d.weekLabel}</div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
        <div style={{ flex: 1, height: 4, borderRadius: 99, background: '#1D1D21', overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99, background: 'var(--ac,#C8FF3B)', width: d.workProgW, transition: 'width .5s cubic-bezier(.22,1,.36,1)' }} />
        </div>
        <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 14, letterSpacing: 1, color: '#9A9AA2' }}>{d.doneLabel}</div>
      </div>

      {d.bonusActive && (
        <div style={{ fontSize: 13, color: 'var(--ac,#C8FF3B)', marginTop: 10 }}>
          Volume validé : {d.bonusLabel} ajoutées à ton plan repas du jour
        </div>
      )}

      {d.allDone && (
        <div style={{
          background: 'color-mix(in oklab, var(--ac,#C8FF3B) 9%, #141416)',
          border: '1px solid color-mix(in oklab, var(--ac,#C8FF3B) 45%, #232327)',
          borderRadius: 20, padding: 18, marginTop: 16,
        }}>
          <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 26, textTransform: 'uppercase', color: 'var(--ac,#C8FF3B)' }}>Séance validée</div>
          <div style={{ fontSize: 13.5, color: '#E4E4E9', marginTop: 6 }}>Volume total {d.volumeLabel} kg · 6 exercices · 52 min</div>
          <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 4, lineHeight: 1.5 }}>Le coach analyse ta performance — ta séance de jeudi sera ajustée.</div>
          <button
            onClick={actions.goHome}
            style={{
              width: '100%', height: 46, borderRadius: 13, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B',
              fontFamily: cond, fontWeight: 700, fontSize: 15, letterSpacing: 1.4, cursor: 'pointer', marginTop: 14,
            }}
          >RETOUR À L'ACCUEIL</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        {d.exos.map((ex) => (
          <div key={ex.id} style={{
            display: 'flex', alignItems: 'center', gap: 14, background: '#141416', border: '1px solid #222226',
            borderRadius: 18, padding: '13px 13px 13px 15px', opacity: ex.done ? 0.55 : 1, transition: 'opacity .3s',
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: ex.done ? 'var(--ac,#C8FF3B)' : 'transparent', border: `1px solid ${ex.done ? 'var(--ac,#C8FF3B)' : '#2E2E33'}`,
              transition: 'background .2s,border-color .2s',
            }}>
              {ex.done
                ? <Check stroke="#0A0A0B" width={14} height={14} strokeWidth={3.2} />
                : <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 13, color: '#8E8E96' }}>{ex.num}</span>}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: ex.done ? '#8E8E96' : '#F2F2F3', transition: 'color .3s' }}>{ex.name}</div>
              <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 2 }}>{ex.meta}</div>
            </div>
            {!ex.done && (
              <button
                onClick={() => actions.validateExercise(ex)}
                style={{
                  border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', borderRadius: 12, padding: '9px 13px',
                  fontFamily: cond, fontWeight: 700, fontSize: 13, letterSpacing: 1.2, cursor: 'pointer', flexShrink: 0,
                  transition: 'border-color .2s',
                }}
              >VALIDER</button>
            )}
            {ex.done && (
              <span style={{ color: 'var(--ac,#C8FF3B)', fontFamily: cond, fontWeight: 700, fontSize: 13, letterSpacing: 1.2, padding: '0 6px' }}>FAIT</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

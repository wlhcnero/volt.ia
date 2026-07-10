import { cond, sans, screenPad, fadeStyle } from '../styles';
import { Check, ReplaceIcon } from '../components/icons';
import { LoggedFoodRow } from '../components/AddFoodModal';

export default function Meals({ derived, actions }) {
  const d = derived;
  return (
    <div style={{ ...screenPad, ...fadeStyle(d.screenOp) }}>
      <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: 'var(--ac,#C8FF3B)' }}>GÉNÉRÉ PAR TON COACH IA</div>
      <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 32, letterSpacing: 0.5, textTransform: 'uppercase', lineHeight: 1.05, marginTop: 2 }}>Plan repas</div>
      <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 6 }}>
        {d.dateLabel2} · {d.kcalTarget} kcal · {d.protTarget} g de protéines
        {d.bonusActive && <span style={{ color: 'var(--ac,#C8FF3B)' }}> · {d.bonusLabel}</span>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <button
          onClick={actions.goShopping}
          style={{ flex: 1, minWidth: 108, height: 42, borderRadius: 12, border: '1px solid #232327', background: '#141416', color: '#E4E4E9', fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1, cursor: 'pointer' }}
        >LISTE DE COURSES</button>
        <button
          onClick={actions.openPantryModal}
          style={{ flex: 1, minWidth: 108, height: 42, borderRadius: 12, border: '1px solid #232327', background: '#141416', color: '#E4E4E9', fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1, cursor: 'pointer' }}
        >MON PLACARD{d.pantry.length > 0 ? ` (${d.pantry.length})` : ''}</button>
        <button
          onClick={() => actions.openFoodModal('search')}
          style={{ flex: 1, minWidth: 108, height: 42, borderRadius: 12, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1, cursor: 'pointer' }}
        >+ AJOUTER UN ALIMENT</button>
      </div>

      {d.pantrySuggestions.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: '#6E6E76', marginBottom: 8 }}>AVEC TON PLACARD</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {d.pantrySuggestions.map((sg) => (
              <div
                key={sg.mealId}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, background: '#141416',
                  border: '1px solid color-mix(in oklab, var(--ac,#C8FF3B) 30%, #232327)', borderRadius: 16, padding: '12px 14px',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: '#6E6E76' }}>{sg.mealLabel}</div>
                  <div style={{ fontSize: 14.5, fontWeight: 600, color: '#F2F2F3', marginTop: 1 }}>{sg.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--ac,#C8FF3B)', marginTop: 2 }}>{sg.matched}/{sg.total} ingrédients déjà chez toi</div>
                </div>
                <button
                  onClick={() => actions.useSuggestion(sg.mealId, sg.altIndex)}
                  disabled={sg.alreadyUsed}
                  style={{
                    border: 'none', background: sg.alreadyUsed ? '#1D1D21' : 'var(--ac,#C8FF3B)', color: sg.alreadyUsed ? '#55555C' : '#0A0A0B',
                    borderRadius: 12, padding: '9px 13px', fontFamily: cond, fontWeight: 700, fontSize: 12, letterSpacing: 1,
                    cursor: sg.alreadyUsed ? 'default' : 'pointer', flexShrink: 0,
                  }}
                >{sg.alreadyUsed ? 'DÉJÀ PRÉVU' : 'UTILISER'}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
        {d.meals.map((ml) => {
          const ckBd = ml.eaten ? 'var(--ac,#C8FF3B)' : '#2E2E33';
          const ckBg = ml.eaten ? 'var(--ac,#C8FF3B)' : 'transparent';
          const ckIc = ml.eaten ? '#0A0A0B' : '#3A3A40';
          return (
            <div key={ml.id} style={{ background: '#141416', border: '1px solid #222226', borderRadius: 20, padding: '15px 16px', display: 'flex', flexDirection: 'column', gap: 11 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, color: '#9A9AA2', background: '#1D1D21', padding: '4px 8px', borderRadius: 8 }}>{ml.time}</span>
                <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5, color: '#6E6E76' }}>{ml.label}</span>
                <div style={{ flex: 1 }} />
                <button
                  onClick={() => actions.toggleMealEaten(ml.id)}
                  title="Marquer comme mangé"
                  aria-label={ml.eaten ? `${ml.label.toLowerCase()} marqué comme mangé — décocher` : `Marquer ${ml.label.toLowerCase()} comme mangé`}
                  aria-pressed={ml.eaten}
                  style={{
                    width: 36, height: 36, borderRadius: '50%', border: `1.5px solid ${ckBd}`, background: ckBg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0,
                    transition: 'background .2s,border-color .2s',
                  }}
                ><Check stroke={ckIc} width={15} height={15} strokeWidth={3} /></button>
              </div>
              <div style={{ opacity: ml.op, transition: 'opacity .16s' }}>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#F2F2F3' }}>{ml.title}</div>
                <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 3, lineHeight: 1.45 }}>{ml.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.5, background: '#1D1D21', color: '#E4E4E9', padding: '5px 10px', borderRadius: 999 }}>{ml.kcal} KCAL</span>
                <span style={{
                  fontFamily: cond, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.5,
                  background: 'color-mix(in oklab, var(--ac,#C8FF3B) 13%, transparent)', color: 'var(--ac,#C8FF3B)',
                  padding: '5px 10px', borderRadius: 999,
                }}>{ml.prot} G PROT</span>
                <div style={{ flex: 1 }} />
                <button
                  onClick={() => actions.replaceMeal(ml.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#9A9AA2', fontFamily: "'Barlow',sans-serif", fontSize: 12.5, fontWeight: 600, cursor: 'pointer', padding: '6px 0' }}
                ><ReplaceIcon /> Remplacer</button>
              </div>
            </div>
          );
        })}
      </div>

      {d.loggedFoods.length > 0 && (
        <div style={{ marginTop: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: '#6E6E76' }}>AJOUTÉ AUJOURD'HUI</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontSize: 12, color: '#8E8E96', fontFamily: sans }}>
              {d.loggedFoods.reduce((a, f) => a + f.kcal, 0)} kcal
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {d.loggedFoods.map((f) => (
              <LoggedFoodRow key={f.id} food={f} onRemove={actions.removeLoggedFood} />
            ))}
          </div>
        </div>
      )}

      <div style={{ textAlign: 'center', fontSize: 12, color: '#55555C', marginTop: 16 }}>Le coach régénère ton plan chaque lundi selon tes progrès.</div>
    </div>
  );
}

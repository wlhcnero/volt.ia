import { cond, screenPad, fadeStyle } from '../styles';
import { ChevronLeft, Check } from '../components/icons';

export default function ShoppingList({ derived, actions }) {
  const d = derived;
  const total = d.shoppingList.length;
  const checkedCount = d.shoppingList.filter((it) => it.checked).length;

  return (
    <div style={{ ...screenPad, ...fadeStyle(d.screenOp) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          data-testid="shopping-back"
          onClick={actions.goMeals}
          aria-label="Retour au plan repas"
          style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid #2A2A2F', background: 'transparent', color: '#9A9AA2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0 }}
        ><ChevronLeft /></button>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: 'var(--ac,#C8FF3B)' }}>GÉNÉRÉE DEPUIS TON PLAN REPAS</div>
          <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 28, letterSpacing: 0.5, textTransform: 'uppercase', lineHeight: 1.05 }}>Liste de courses</div>
        </div>
      </div>

      <div style={{ fontSize: 13, color: '#8E8E96', marginTop: 10 }}>
        {total === 0 ? 'Aucun ingrédient pour le moment.' : `${checkedCount}/${total} pris${d.shoppingDone ? ' · liste complète' : ''}`}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
        {d.shoppingList.map((it) => (
          <button
            key={it.key}
            data-testid="shopping-item"
            onClick={() => actions.toggleShoppingItem(it.key)}
            aria-pressed={it.checked}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', width: '100%',
              background: '#141416', border: '1px solid #222226', borderRadius: 16, padding: '13px 14px', cursor: 'pointer',
            }}
          >
            <div style={{
              width: 24, height: 24, borderRadius: 7, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: it.checked ? 'var(--ac,#C8FF3B)' : 'transparent', border: `1.5px solid ${it.checked ? 'var(--ac,#C8FF3B)' : '#2E2E33'}`,
              transition: 'background .2s,border-color .2s',
            }}>
              {it.checked && <Check stroke="#0A0A0B" width={12} height={12} strokeWidth={3} />}
            </div>
            <div style={{ flex: 1, fontSize: 15, fontWeight: 500, color: it.checked ? '#6E6E76' : '#E4E4E9', textDecoration: it.checked ? 'line-through' : 'none' }}>{it.name}</div>
            <div style={{ fontSize: 13, color: '#8E8E96', flexShrink: 0 }}>{it.qtyLabel}</div>
          </button>
        ))}
      </div>

      <div style={{ textAlign: 'center', fontSize: 12, color: '#55555C', marginTop: 16 }}>
        Recalculée automatiquement quand tu remplaces un repas.
      </div>
    </div>
  );
}

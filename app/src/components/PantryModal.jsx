import { cond, sans } from '../styles';

export default function PantryModal({ derived, actions }) {
  const pm = derived.pantryModal;
  if (!pm.open) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={actions.closePantryModal} style={{ position: 'absolute', inset: 0, background: 'rgba(5,5,6,.7)' }} />
      <div style={{
        position: 'relative', background: '#0F0F11', borderTopLeftRadius: 28, borderTopRightRadius: 28,
        borderTop: '1px solid #232327', padding: '18px 18px 28px', maxHeight: '86%', overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 22, textTransform: 'uppercase' }}>Mon placard</div>
          <div style={{ flex: 1 }} />
          <button
            onClick={actions.closePantryModal}
            aria-label="Fermer"
            style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #2A2A2F', background: 'transparent', color: '#9A9AA2', cursor: 'pointer', fontSize: 16 }}
          >✕</button>
        </div>

        <div style={{ fontSize: 13, color: '#8E8E96', lineHeight: 1.5 }}>
          Ajoute ce que tu as sous la main — le coach te dira quels repas de ton plan tu peux déjà faire avec.
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={pm.draft}
            onChange={(e) => actions.setPantryDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') actions.addPantryItem(); }}
            placeholder="ex. poulet, riz, brocolis…"
            aria-label="Ajouter un ingrédient au placard"
            autoFocus
            style={{ flex: 1, height: 46, background: '#141416', border: '1px solid #232327', borderRadius: 14, padding: '0 16px', color: '#F2F2F3', fontSize: 14.5, fontFamily: sans, outline: 'none', minWidth: 0 }}
          />
          <button
            onClick={actions.addPantryItem}
            aria-label="Ajouter cet ingrédient"
            style={{ height: 46, padding: '0 18px', borderRadius: 14, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', fontFamily: cond, fontWeight: 700, fontSize: 13, letterSpacing: 1, cursor: 'pointer' }}
          >+</button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {derived.pantry.length === 0 && (
            <div style={{ fontSize: 12.5, color: '#55555C' }}>Ton placard est vide pour l'instant.</div>
          )}
          {derived.pantry.map((item) => (
            <div
              key={item}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, background: '#17171A', border: '1px solid #2C2C31',
                borderRadius: 999, padding: '7px 8px 7px 14px', fontSize: 13.5, color: '#E4E4E9',
              }}
            >
              {item}
              <button
                onClick={() => actions.removePantryItem(item)}
                aria-label={`Retirer ${item} du placard`}
                style={{ width: 20, height: 20, borderRadius: '50%', border: 'none', background: '#232327', color: '#9A9AA2', cursor: 'pointer', fontSize: 11, flexShrink: 0 }}
              >✕</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { cond } from '../styles';

export default function WeightLogModal({ derived, actions }) {
  const wm = derived.weightModal;
  if (!wm.open) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={actions.closeWeightModal} style={{ position: 'absolute', inset: 0, background: 'rgba(5,5,6,.7)' }} />
      <div style={{
        position: 'relative', background: '#0F0F11', borderTopLeftRadius: 28, borderTopRightRadius: 28,
        borderTop: '1px solid #232327', padding: '18px 18px 28px', display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 22, textTransform: 'uppercase' }}>Enregistrer ton poids</div>
          <div style={{ flex: 1 }} />
          <button
            onClick={actions.closeWeightModal}
            aria-label="Fermer"
            style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #2A2A2F', background: 'transparent', color: '#9A9AA2', cursor: 'pointer', fontSize: 16 }}
          >✕</button>
        </div>

        <div style={{ fontSize: 13, color: '#8E8E96' }}>Une pesée par jour vient nourrir ta vraie courbe de progression.</div>

        <div style={{ display: 'flex', alignItems: 'center', background: '#141416', border: '1px solid #222226', borderRadius: 18, padding: '14px 14px 14px 20px' }}>
          <div style={{ flex: 1, fontSize: 15, fontWeight: 500, color: '#C9C9CE' }}>Poids du jour</div>
          <button
            onClick={actions.decWeightDraft}
            aria-label="Diminuer le poids"
            style={{ width: 44, height: 44, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', fontSize: 22, cursor: 'pointer', padding: 0 }}
          >−</button>
          <div style={{ width: 100, textAlign: 'center' }}>
            <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 40 }}>{wm.draft}</span>
            <span style={{ fontSize: 13, color: '#6E6E76' }}> kg</span>
          </div>
          <button
            onClick={actions.incWeightDraft}
            aria-label="Augmenter le poids"
            style={{ width: 44, height: 44, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', fontSize: 22, cursor: 'pointer', padding: 0 }}
          >+</button>
        </div>

        <button
          onClick={actions.confirmWeightLog}
          style={{ width: '100%', height: 52, borderRadius: 15, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', fontFamily: cond, fontWeight: 700, fontSize: 16, letterSpacing: 1.2, cursor: 'pointer' }}
        >VALIDER</button>
      </div>
    </div>
  );
}

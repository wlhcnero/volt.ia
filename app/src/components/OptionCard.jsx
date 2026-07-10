import { cond } from '../styles';

export default function OptionCard({ title, sub, selected, onPick }) {
  return (
    <button
      onClick={onPick}
      role="radio"
      aria-checked={selected}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', width: '100%',
        background: selected ? 'color-mix(in oklab, var(--ac,#C8FF3B) 8%, #141416)' : '#141416',
        border: `1px solid ${selected ? 'var(--ac,#C8FF3B)' : '#232327'}`,
        borderRadius: 18, padding: '17px 18px', cursor: 'pointer',
        transition: 'border-color .2s, background .2s',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 21, letterSpacing: 0.5, textTransform: 'uppercase', color: '#F2F2F3' }}>{title}</div>
        <div style={{ fontSize: 13.5, color: '#8E8E96', marginTop: 3 }}>{sub}</div>
      </div>
      <div style={{
        width: 22, height: 22, borderRadius: '50%',
        border: `2px solid ${selected ? 'var(--ac,#C8FF3B)' : '#3A3A40'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        transition: 'border-color .2s',
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          background: selected ? 'var(--ac,#C8FF3B)' : 'transparent',
          transition: 'background .2s',
        }} />
      </div>
    </button>
  );
}

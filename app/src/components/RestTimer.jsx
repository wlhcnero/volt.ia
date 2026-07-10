import { cond } from '../styles';

export default function RestTimer({ derived, actions }) {
  const d = derived;
  if (!d.restVisible) return null;
  return (
    <div style={{
      position: 'absolute', left: 14, right: 14, bottom: 98, zIndex: 30, background: '#17171A', border: '1px solid #2C2C31',
      borderRadius: 22, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 16,
      boxShadow: '0 18px 40px rgba(0,0,0,.5)', opacity: d.restOn ? 1 : 0,
      transform: `translateY(${d.restOn ? '0px' : '14px'})`,
      transition: 'opacity .25s,transform .3s cubic-bezier(.22,1,.36,1)',
    }}>
      <div style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
        <svg width="84" height="84" viewBox="0 0 84 84" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="42" cy="42" r="36" stroke="#232327" strokeWidth="7" fill="none" />
          <circle
            cx="42" cy="42" r="36" stroke="var(--ac,#C8FF3B)" strokeWidth="7" fill="none" strokeLinecap="round"
            strokeDasharray={d.restCirc} strokeDashoffset={d.restOffset}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: cond, fontWeight: 800, fontSize: 23 }}>{d.restTime}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.6, color: 'var(--ac,#C8FF3B)' }}>REPOS</div>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: '#E4E4E9', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.restNext}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button
            onClick={actions.extendRest}
            style={{ border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', borderRadius: 10, padding: '7px 11px', fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1, cursor: 'pointer' }}
          >+30 S</button>
          <button
            onClick={actions.skipRest}
            style={{ border: 'none', background: 'color-mix(in oklab, var(--ac,#C8FF3B) 15%, transparent)', color: 'var(--ac,#C8FF3B)', borderRadius: 10, padding: '7px 13px', fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1, cursor: 'pointer' }}
          >PASSER</button>
        </div>
      </div>
    </div>
  );
}

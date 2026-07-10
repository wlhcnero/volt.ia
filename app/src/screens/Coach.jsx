import { useEffect, useRef } from 'react';
import { cond, sans } from '../styles';
import { SendIcon } from '../components/icons';
import { TypingDots } from '../components/Spinner';

export default function Coach({ derived, actions }) {
  const d = derived;
  const chatRef = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => {
      const el = chatRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }, 50);
    return () => clearTimeout(id);
  }, [d.chatMsgs.length, d.typing]);

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '64px 0 100px', opacity: d.screenOp, transition: 'opacity .25s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 12px', borderBottom: '1px solid #1B1B1F', flexShrink: 0 }}>
        <div style={{
          width: 42, height: 42, borderRadius: '50%', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontFamily: cond, fontWeight: 800, fontStyle: 'italic', fontSize: 19, flexShrink: 0,
        }}>V</div>
        <div>
          <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 17, letterSpacing: 0.8 }}>COACH VOLT</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 1 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--ac,#C8FF3B)' }} />
            <span style={{ fontSize: 12, color: '#8E8E96' }}>En ligne · analyse tes données en continu</span>
          </div>
        </div>
      </div>

      <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 18px' }}>
        {d.chatMsgs.map((m, i) => (
          <div
            key={i}
            style={{
              maxWidth: '80%', padding: '11px 14px', borderRadius: 18, fontSize: 14.5, lineHeight: 1.5,
              ...(m.mine
                ? { alignSelf: 'flex-end', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', borderBottomRightRadius: 6, fontWeight: 500 }
                : { alignSelf: 'flex-start', background: '#17171A', border: '1px solid #232327', color: '#E7E7EC', borderBottomLeftRadius: 6 }),
            }}
          >{m.text}</div>
        ))}
        {d.typing && (
          <div style={{ alignSelf: 'flex-start', background: '#17171A', border: '1px solid #232327', borderRadius: 18, borderBottomLeftRadius: 6, padding: '13px 14px' }}>
            <TypingDots />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '6px 18px 12px', flexShrink: 0 }}>
        {d.chips.map((c) => (
          <button
            key={c.key}
            onClick={() => actions.sendChip(c)}
            style={{
              flexShrink: 0, background: '#17171A', border: '1px solid #2C2C31', color: '#E4E4E9', borderRadius: 999,
              padding: '9px 14px', fontFamily: sans, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'border-color .2s',
            }}
          >{c.label}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, padding: '0 18px', flexShrink: 0, alignItems: 'center' }}>
        <input
          value={d.draft}
          onChange={(e) => actions.onDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') actions.sendDraft(); }}
          placeholder="Écris à ton coach…"
          aria-label="Message pour le coach"
          style={{
            flex: 1, height: 46, background: '#141416', border: '1px solid #232327', borderRadius: 999, padding: '0 18px',
            color: '#F2F2F3', fontSize: 14.5, fontFamily: sans, outline: 'none', minWidth: 0,
          }}
        />
        <button
          onClick={actions.sendDraft}
          aria-label="Envoyer le message"
          style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--ac,#C8FF3B)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        ><SendIcon /></button>
      </div>
    </div>
  );
}

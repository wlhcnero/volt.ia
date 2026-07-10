import { cond } from '../styles';
import { Spinner } from '../components/Spinner';
import { Check } from '../components/icons';

export default function Generating({ derived }) {
  const d = derived;
  return (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '40px 36px', gap: 26,
    }}>
      <Spinner />
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 29, textTransform: 'uppercase', lineHeight: 1.05 }}>
          Génération<br />de ton plan
        </div>
        <div style={{ fontSize: 13.5, color: '#8E8E96', marginTop: 8 }}>Le coach IA calibre tes calories, macros et séances.</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', maxWidth: 284 }}>
        {d.genLines.map((gl, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: gl.op, transition: 'opacity .4s' }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: gl.ckBg, border: `1.5px solid ${gl.ckBd}`,
              transition: 'background .3s,border-color .3s',
            }}>
              <Check stroke="#0A0A0B" />
            </div>
            <div style={{ fontSize: 14, color: gl.co, transition: 'color .3s' }}>{gl.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

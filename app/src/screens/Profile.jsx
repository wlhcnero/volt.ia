import { cond, sans, screenPad, sectionLabel, card, fadeStyle } from '../styles';
import { ChevronRight } from '../components/icons';

// "Membre depuis mars 2026" from the real account creation date.
function memberSince(user) {
  const date = new Date(user.created_at);
  if (Number.isNaN(date.getTime())) return 'Membre VOLT';
  return `Membre depuis ${date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
}

export default function Profile({ state, derived, actions, auth, onSignOut }) {
  const d = derived;
  const notifX = d.notif ? 21 : 3;
  const notifKnob = d.notif ? '#0A0A0B' : '#6E6E76';
  return (
    <div style={{ ...screenPad, ...fadeStyle(d.screenOp) }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{
          width: 76, height: 76, borderRadius: '50%', background: '#17171A', border: '1px solid #2A2A2F', color: 'var(--ac,#C8FF3B)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: cond, fontWeight: 800, fontSize: 30,
        }}>{d.initial}</div>
        <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 27, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 10 }}>{d.userName}</div>
        <div style={{ fontSize: 12.5, color: '#8E8E96', marginTop: 3 }}>
          {auth?.user ? `${auth.user.email} · ${memberSince(auth.user)}` : `Membre VOLT · ${d.weekLabel}`}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', marginTop: 22 }}>
        <div style={sectionLabel}>PROFIL</div>
        <div style={{ flex: 1 }} />
        <button
          onClick={actions.editProfile}
          style={{ border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', borderRadius: 10, padding: '6px 11px', fontFamily: cond, fontWeight: 700, fontSize: 11.5, letterSpacing: 1.1, cursor: 'pointer' }}
        >MODIFIER</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 8 }}>
        <div style={{ background: '#141416', border: '1px solid #222226', borderRadius: 16, padding: 13, textAlign: 'center' }}>
          <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 23 }}>{state.poids}<span style={{ fontSize: 12, color: '#6E6E76', fontWeight: 600 }}> kg</span></div>
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.4, color: '#6E6E76', marginTop: 2 }}>POIDS</div>
        </div>
        <div style={{ background: '#141416', border: '1px solid #222226', borderRadius: 16, padding: 13, textAlign: 'center' }}>
          <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 23 }}>{state.taille}<span style={{ fontSize: 12, color: '#6E6E76', fontWeight: 600 }}> cm</span></div>
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.4, color: '#6E6E76', marginTop: 2 }}>TAILLE</div>
        </div>
        <div style={{ background: '#141416', border: '1px solid #222226', borderRadius: 16, padding: 13, textAlign: 'center' }}>
          <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 23 }}>{state.age}<span style={{ fontSize: 12, color: '#6E6E76', fontWeight: 600 }}> ans</span></div>
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 10.5, letterSpacing: 1.4, color: '#6E6E76', marginTop: 2 }}>ÂGE</div>
        </div>
      </div>

      <div style={{ ...card, marginTop: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={sectionLabel}>OBJECTIF</div>
          <div style={{ fontFamily: cond, fontWeight: 700, fontSize: 21, textTransform: 'uppercase', marginTop: 4 }}>{d.goalName}</div>
          <div style={{ fontSize: 12.5, color: '#8E8E96', marginTop: 2 }}>{d.goalSub}</div>
        </div>
        <button
          onClick={actions.editGoal}
          style={{ border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', borderRadius: 12, padding: '9px 13px', fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2, cursor: 'pointer', flexShrink: 0 }}
        >MODIFIER</button>
      </div>

      <div style={{
        background: '#141416', border: '1px solid color-mix(in oklab, var(--ac,#C8FF3B) 32%, #232327)', borderRadius: 20,
        padding: 16, marginTop: 14, display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: 'var(--ac,#C8FF3B)' }}>ABONNEMENT VOLT</div>
          <div style={{ marginTop: 4 }}>
            <span style={{ fontFamily: cond, fontWeight: 800, fontSize: 29 }}>5 €</span>
            <span style={{ fontSize: 13, color: '#8E8E96' }}> / mois</span>
          </div>
          <div style={{ fontSize: 12.5, color: '#8E8E96', marginTop: 2 }}>Coach IA, programmes &amp; nutrition. Sans engagement.</div>
        </div>
        <div style={{
          background: 'color-mix(in oklab, var(--ac,#C8FF3B) 14%, transparent)', color: 'var(--ac,#C8FF3B)', fontFamily: cond,
          fontWeight: 700, fontSize: 11, letterSpacing: 1.4, padding: '5px 10px', borderRadius: 999, flexShrink: 0,
        }}>ACTIF</div>
      </div>

      <div style={{ ...card, marginTop: 14 }}>
        <div style={sectionLabel}>COULEUR D'ACCENT</div>
        <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
          {d.accentOptions.map((opt) => {
            const selected = d.accent === opt.hex;
            return (
              <button
                key={opt.id}
                onClick={() => actions.setAccent(opt.hex)}
                aria-label={`Accent ${opt.label}${selected ? ' (actif)' : ''}`}
                aria-pressed={selected}
                style={{
                  width: 40, height: 40, borderRadius: '50%', background: opt.hex, cursor: 'pointer',
                  border: selected ? '3px solid #F2F2F3' : '3px solid transparent',
                  outlineOffset: 2, padding: 0, flexShrink: 0,
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ background: '#141416', border: '1px solid #222226', borderRadius: 20, marginTop: 14, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid #1D1D21' }}>
          <div id="notif-label" style={{ flex: 1, fontSize: 14.5, fontWeight: 500, color: '#E4E4E9' }}>Notifications du coach</div>
          <button
            onClick={actions.toggleNotif}
            role="switch"
            aria-checked={d.notif}
            aria-labelledby="notif-label"
            style={{ width: 46, height: 28, borderRadius: 999, border: 'none', cursor: 'pointer', background: d.notif ? 'var(--ac,#C8FF3B)' : '#2A2A2F', position: 'relative', transition: 'background .2s', padding: 0 }}
          >
            <div style={{ position: 'absolute', top: 3, left: notifX, width: 22, height: 22, borderRadius: '50%', background: notifKnob, transition: 'left .2s,background .2s' }} />
          </button>
        </div>
        {d.notif && d.notifPermission === 'denied' && (
          <div style={{ padding: '0 16px 14px', fontSize: 12, color: '#8E8E96', lineHeight: 1.4 }}>
            Notifications bloquées dans les réglages de ton navigateur — active-les là-bas pour les recevoir.
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px' }}>
          <div style={{ flex: 1, fontSize: 14.5, fontWeight: 500, color: '#E4E4E9' }}>Unités</div>
          <span style={{ fontSize: 13.5, color: '#8E8E96', marginRight: 8 }}>kg · cm</span>
          <ChevronRight style={{ color: '#55555C' }} />
        </div>
      </div>

      {auth?.user && (
        <button
          onClick={onSignOut}
          style={{
            width: '100%', height: 48, borderRadius: 14, border: '1px solid #2E2E33', background: 'transparent',
            color: '#E4E4E9', fontFamily: cond, fontWeight: 700, fontSize: 14, letterSpacing: 1.2, cursor: 'pointer', marginTop: 14,
          }}
        >SE DÉCONNECTER</button>
      )}

      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <button
          onClick={actions.restartOb}
          style={{ background: 'none', border: 'none', color: '#8E8E96', fontFamily: sans, fontSize: 13, fontWeight: 500, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}
        >Refaire l'onboarding</button>
      </div>
    </div>
  );
}

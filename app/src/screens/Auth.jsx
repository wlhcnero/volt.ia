import { useState } from 'react';
import { cond, sans } from '../styles';

// Login / signup screen, shown only in cloud mode when no session exists.
export default function Auth({ auth }) {
  const [mode, setMode] = useState('login');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signupDone, setSignupDone] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) return;
    if (mode === 'login') {
      await auth.signIn(email.trim(), password);
    } else {
      if (!prenom.trim()) return;
      await auth.signUp(email.trim(), password, prenom.trim());
      setSignupDone(true);
    }
  };

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '72px 22px 40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: cond, fontWeight: 800, fontStyle: 'italic', fontSize: 24, letterSpacing: 1 }}>
          VOLT<span style={{ color: 'var(--ac,#C8FF3B)' }}>.</span>
        </div>
        <div style={{
          border: '1px solid color-mix(in oklab, var(--ac,#C8FF3B) 45%, transparent)', color: 'var(--ac,#C8FF3B)',
          fontFamily: cond, fontWeight: 600, fontSize: 11, letterSpacing: 1.4, padding: '5px 10px', borderRadius: 999,
        }}>COACH IA · 5 €/MOIS</div>
      </div>

      <div style={{ marginTop: 48 }}>
        <div style={{ fontFamily: cond, fontWeight: 600, fontSize: 12, letterSpacing: 2, color: 'var(--ac,#C8FF3B)' }}>
          {mode === 'login' ? 'CONNEXION' : 'INSCRIPTION'}
        </div>
        <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 38, lineHeight: 1.02, textTransform: 'uppercase', marginTop: 6 }}>
          {mode === 'login' ? <>Content de<br />te revoir</> : <>Crée ton<br />compte</>}
        </div>
        <div style={{ fontSize: 14.5, color: '#8E8E96', marginTop: 10, lineHeight: 1.5 }}>
          Tes données te suivent sur tous tes appareils.
        </div>
      </div>

      {signupDone && !auth.error && (
        <div style={{
          background: 'color-mix(in oklab, var(--ac,#C8FF3B) 9%, #141416)',
          border: '1px solid color-mix(in oklab, var(--ac,#C8FF3B) 45%, #232327)',
          borderRadius: 16, padding: '13px 15px', marginTop: 20, fontSize: 13.5, lineHeight: 1.5, color: '#E4E4E9',
        }}>
          Compte créé ! Si la confirmation par email est activée, clique le lien reçu avant de te connecter.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24 }}>
        {mode === 'signup' && (
          <input
            type="text"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            placeholder="Prénom"
            aria-label="Prénom"
            autoComplete="given-name"
            style={{ height: 52, background: '#141416', border: '1px solid #232327', borderRadius: 16, padding: '0 18px', color: '#F2F2F3', fontSize: 15, fontFamily: sans, outline: 'none' }}
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          style={{ height: 52, background: '#141416', border: '1px solid #232327', borderRadius: 16, padding: '0 18px', color: '#F2F2F3', fontSize: 15, fontFamily: sans, outline: 'none' }}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="Mot de passe (6 caractères min.)"
          aria-label="Mot de passe"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          style={{ height: 52, background: '#141416', border: '1px solid #232327', borderRadius: 16, padding: '0 18px', color: '#F2F2F3', fontSize: 15, fontFamily: sans, outline: 'none' }}
        />
      </div>

      {auth.error && (
        <div style={{ fontSize: 13, color: '#FF6B6B', marginTop: 12, lineHeight: 1.4 }}>{auth.error}</div>
      )}

      <button
        onClick={submit}
        disabled={auth.pending}
        style={{
          width: '100%', height: 56, borderRadius: 16, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B',
          fontFamily: cond, fontWeight: 700, fontSize: 19, letterSpacing: 1.6, textTransform: 'uppercase', cursor: 'pointer',
          marginTop: 18, opacity: auth.pending ? 0.6 : 1,
        }}
      >{auth.pending ? '…' : mode === 'login' ? 'Se connecter' : "S'inscrire"}</button>

      <div style={{ textAlign: 'center', marginTop: 18 }}>
        <button
          onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setSignupDone(false); }}
          style={{ background: 'none', border: 'none', color: '#8E8E96', fontFamily: sans, fontSize: 13.5, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}
        >
          {mode === 'login' ? "Pas de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
        </button>
      </div>

      <div style={{ flex: 1 }} />
      <div style={{ textAlign: 'center', fontSize: 12, color: '#55555C' }}>
        Ton coach personnel. 5 €/mois. Sans engagement.
      </div>
    </div>
  );
}

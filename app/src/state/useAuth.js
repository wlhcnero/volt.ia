import { useCallback, useEffect, useState } from 'react';
import { supabase, cloudEnabled } from '../lib/supabase';

// Session state + email/password auth against Supabase.
// In local mode (no Supabase configured) this reports ready immediately
// with no user, and the app behaves exactly as the pre-backend version.
export function useAuth() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!cloudEnabled);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!cloudEnabled) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const translateError = (message) => {
    if (/invalid login credentials/i.test(message)) return 'Email ou mot de passe incorrect.';
    if (/already registered/i.test(message)) return 'Un compte existe déjà avec cet email.';
    if (/at least 6 characters/i.test(message)) return 'Le mot de passe doit faire au moins 6 caractères.';
    if (/valid email/i.test(message)) return 'Adresse email invalide.';
    if (/rate limit/i.test(message)) return 'Trop de tentatives — réessaie dans quelques minutes.';
    // supabase-js wraps network failures in a returned error rather than throwing
    if (/failed to fetch|fetch failed|network/i.test(message)) return 'Connexion au serveur impossible — vérifie ta connexion.';
    return message;
  };

  const run = useCallback(async (fn) => {
    setPending(true);
    setError('');
    try {
      const { error: err } = await fn();
      if (err) setError(translateError(err.message));
    } catch {
      setError('Connexion au serveur impossible — vérifie ta connexion.');
    } finally {
      setPending(false);
    }
  }, []);

  const signIn = useCallback((email, password) => run(() => supabase.auth.signInWithPassword({ email, password })), [run]);
  const signUp = useCallback((email, password, prenom) => run(() => supabase.auth.signUp({
    email,
    password,
    options: prenom ? { data: { prenom } } : undefined,
  })), [run]);
  const signOut = useCallback(() => (cloudEnabled ? supabase.auth.signOut() : Promise.resolve()), []);

  return { user, ready, pending, error, signIn, signUp, signOut, cloudEnabled };
}

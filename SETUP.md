# VOLT Coach IA — activer le backend (comptes + IA)

L'app marche déjà sans rien configurer : **mode local** (données dans le navigateur,
coach avec réponses pré-écrites). Ce guide active le **mode cloud** : comptes,
données synchronisées entre appareils, et vrai coach IA.

Tout se fait depuis un téléphone, en ~15 minutes. Deux services :

| Service | Sert à | Prix |
|---|---|---|
| [Supabase](https://supabase.com) | Comptes + stockage des données | Gratuit |
| [Anthropic](https://console.anthropic.com) | Le vrai coach IA (Claude) | Payant à l'usage (quelques centimes par conversation) — **optionnel** |

Sans la clé Anthropic, tout marche quand même : le coach répond juste avec les
réponses pré-écrites, comme avant.

---

## Étape 1 — Créer le projet Supabase

1. Va sur **supabase.com** → *Start your project* → crée un compte (tu peux te
   connecter avec GitHub).
2. *New project* :
   - **Name** : `volt-ia`
   - **Database password** : invente un mot de passe fort et note-le (tu n'en
     auras plus besoin ensuite, mais garde-le).
   - **Region** : *West EU (Paris)* ou la plus proche.
3. Attends ~2 minutes que le projet soit prêt.

## Étape 2 — Créer la table

1. Dans le menu de gauche : **SQL Editor** → *New query*.
2. Copie-colle **tout** le contenu du fichier [`supabase/schema.sql`](supabase/schema.sql)
   de ce repo, puis appuie sur **Run**.
3. Tu dois voir *Success. No rows returned* — c'est bon.

## Étape 3 — Récupérer les 2 clés Supabase

1. Menu de gauche : **Project Settings** (roue dentée) → **API**.
2. Note ces deux valeurs :
   - **Project URL** — ressemble à `https://abcdefgh.supabase.co`
   - **anon public** (dans *Project API keys*) — une longue chaîne qui commence
     par `eyJ…`

⚠️ Ne copie jamais la clé `service_role` — celle-là doit rester secrète et
l'app n'en a pas besoin.

## Étape 4 — (Optionnel mais recommandé) Désactiver la confirmation par email

Par défaut, Supabase demande de cliquer un lien reçu par email avant de pouvoir
se connecter. Pour tester plus vite :

1. Menu de gauche : **Authentication** → **Sign In / Up** (ou *Providers* → *Email*).
2. Désactive **Confirm email**.

Tu pourras le réactiver plus tard quand l'app aura de vrais utilisateurs.

## Étape 5 — (Optionnel) Clé Anthropic pour le vrai coach IA

1. Va sur **console.anthropic.com** → crée un compte.
2. **Billing** : ajoute un moyen de paiement et un petit crédit (5 $ suffisent
   largement pour commencer).
3. **API Keys** → *Create key* → nomme-la `volt-ia` → copie la clé
   (`sk-ant-…`). Elle ne s'affiche qu'une fois.

## Étape 6 — Mettre les clés dans Vercel

1. Sur **vercel.com** → ton projet **volt-ia** → onglet **Settings** →
   **Environment Variables**.
2. Ajoute ces variables (bouton *Add*), une par une, pour **tous les
   environnements** (Production, Preview, Development) :

   | Key | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | l'URL du projet (étape 3) |
   | `VITE_SUPABASE_ANON_KEY` | la clé *anon public* (étape 3) |
   | `ANTHROPIC_API_KEY` | la clé `sk-ant-…` (étape 5) — seulement si tu l'as faite |

3. **Redéploie** : onglet **Deployments** → les `⋯` sur le dernier déploiement →
   *Redeploy* → décoche *Use existing Build Cache* si l'option apparaît →
   confirme.

## Étape 7 — Vérifier

1. Ouvre l'app : tu dois voir l'écran **« Crée ton compte »** au lieu d'arriver
   directement sur l'onboarding.
2. Inscris-toi avec ton email + un mot de passe (6 caractères minimum), fais
   l'onboarding, coche un repas.
3. Ouvre l'app dans un **autre navigateur** (ou en navigation privée), connecte-toi
   avec le même compte : tu dois retrouver exactement les mêmes données. ✅
4. Si tu as mis la clé Anthropic : va dans **Coach** et pose une vraie question
   (« qu'est-ce que je devrais manger ce soir vu ma séance ? »). La réponse doit
   être personnalisée, pas générique.

## En cas de problème

- **L'écran de connexion n'apparaît pas** → les variables `VITE_…` manquent ou
  le redéploiement a utilisé le cache. Vérifie l'étape 6 et redéploie sans cache.
- **« Email ou mot de passe incorrect » alors que c'est le bon** → la
  confirmation email est activée et tu n'as pas cliqué le lien reçu (étape 4).
- **Le coach répond des trucs génériques** → `ANTHROPIC_API_KEY` absente ou
  invalide, ou plus de crédit sur console.anthropic.com. L'app bascule alors
  automatiquement sur les réponses pré-écrites (c'est voulu, jamais d'écran
  d'erreur).

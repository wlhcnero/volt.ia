-- VOLT Coach IA — schéma Supabase.
-- À coller tel quel dans Supabase : SQL Editor → New query → Run.
--
-- Une seule table : l'état complet de l'app (le même blob que localStorage)
-- est stocké en jsonb, une ligne par utilisateur. Simple, et le client n'a
-- rien à mapper : il upsert le blob entier.

create table if not exists public.app_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

-- Chaque utilisateur ne voit et ne modifie que sa propre ligne.
create policy "own state: select" on public.app_state
  for select using (auth.uid() = user_id);

create policy "own state: insert" on public.app_state
  for insert with check (auth.uid() = user_id);

create policy "own state: update" on public.app_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own state: delete" on public.app_state
  for delete using (auth.uid() = user_id);

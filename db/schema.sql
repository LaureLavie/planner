-- À exécuter dans Neon > SQL Editor, APRÈS avoir activé la Data API.
create table if not exists public.planner_state (
  user_id    text primary key default (auth.user_id()),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Chaque compte ne voit et ne modifie que sa propre ligne.
alter table public.planner_state enable row level security;
drop policy if exists planner_state_own on public.planner_state;
create policy planner_state_own on public.planner_state
  for all to authenticated
  using ((select auth.user_id()) = user_id)
  with check ((select auth.user_id()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, update on public.planner_state to authenticated;

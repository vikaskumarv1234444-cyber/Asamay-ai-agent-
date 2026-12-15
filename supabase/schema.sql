-- ASAMAY AI Agent: run this file in Supabase SQL Editor.
create table if not exists public.agent_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task text not null check (char_length(task) between 1 and 1500),
  target_url text,
  status text not null default 'completed' check (status in ('planned','completed','failed')),
  summary text,
  result jsonb,
  created_at timestamptz not null default now()
);
create index if not exists agent_tasks_user_created_idx on public.agent_tasks(user_id, created_at desc);
alter table public.agent_tasks enable row level security;
drop policy if exists "Users read own agent tasks" on public.agent_tasks;
create policy "Users read own agent tasks" on public.agent_tasks for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users create own agent tasks" on public.agent_tasks;
create policy "Users create own agent tasks" on public.agent_tasks for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users update own agent tasks" on public.agent_tasks;
create policy "Users update own agent tasks" on public.agent_tasks for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own agent tasks" on public.agent_tasks;
create policy "Users delete own agent tasks" on public.agent_tasks for delete to authenticated using (auth.uid() = user_id);

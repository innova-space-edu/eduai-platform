-- Staged, additive history schema. Apply to the EDUAI project's Supabase only
-- after review/approval. No migration of or deletion from legacy Nano/Lite data.
begin;
create table if not exists public.eduai_hybrid_lab_turns (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  conversation_id uuid not null,
  prompt text not null check (char_length(prompt) between 1 and 2500),
  area text not null check (area in ('auto','general','matematica','ciencias','lenguaje','tecnologia','ingles','artes','historia','musica','parvularia','seguridad')),
  state text not null default 'pending' check (state in ('pending','answered','failed')),
  reply jsonb,
  error_code text,
  remote_job_id text check (remote_job_id is null or remote_job_id ~ '^[A-Za-z0-9_-]{24,64}$'),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id,id),
  check ((state='answered')=(reply is not null)),
  check ((state='pending')=(completed_at is null)),
  check (reply is null or jsonb_typeof(reply)='object')
);
create index if not exists eduai_hybrid_lab_history_idx on public.eduai_hybrid_lab_turns(user_id,created_at desc,id desc);
create index if not exists eduai_hybrid_lab_conversation_idx on public.eduai_hybrid_lab_turns(user_id,conversation_id,created_at desc,id desc);
create unique index if not exists eduai_hybrid_lab_single_pending on public.eduai_hybrid_lab_turns(user_id) where state='pending';
alter table public.eduai_hybrid_lab_turns enable row level security;
revoke all on table public.eduai_hybrid_lab_turns from public,anon,authenticated,service_role;
grant select,insert,update on table public.eduai_hybrid_lab_turns to service_role;
-- No client policies: only the existing server-only service-role client can
-- access this table, after verifying admin role and filtering user_id.
commit;

-- Restore missing whiteboard schema and enforce parent ownership.
create table if not exists public.whiteboard_notebooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Cuaderno sin título' check (char_length(title) between 1 and 240),
  active_page_id uuid,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists whiteboard_notebooks_user_updated_idx
  on public.whiteboard_notebooks (user_id, updated_at desc);

create table if not exists public.whiteboard_pages (
  id uuid primary key default gen_random_uuid(),
  notebook_id uuid not null references public.whiteboard_notebooks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Página',
  page_order integer not null default 0 check (page_order >= 0),
  strokes jsonb not null default '[]'::jsonb,
  blocks jsonb not null default '[]'::jsonb,
  active_block_id text,
  canvas_height integer not null default 1200 check (canvas_height between 400 and 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (notebook_id, page_order) deferrable initially immediate
);

create index if not exists whiteboard_pages_notebook_order_idx
  on public.whiteboard_pages (notebook_id, page_order);

create table if not exists public.whiteboard_recognition_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notebook_id uuid references public.whiteboard_notebooks(id) on delete cascade,
  page_id uuid references public.whiteboard_pages(id) on delete cascade,
  block_id text,
  provider text not null default 'none',
  latex text,
  confidence numeric,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists whiteboard_recognition_page_idx
  on public.whiteboard_recognition_runs (page_id, created_at desc);

create table if not exists public.whiteboard_solution_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notebook_id uuid references public.whiteboard_notebooks(id) on delete cascade,
  page_id uuid references public.whiteboard_pages(id) on delete cascade,
  block_id text,
  mode text not null check (mode in ('solve', 'verify', 'hint', 'explain', 'graph')),
  input_latex text not null,
  result jsonb not null default '{}'::jsonb,
  engine text not null default 'ai-assisted',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists whiteboard_solution_page_idx
  on public.whiteboard_solution_runs (page_id, created_at desc);

create or replace function public.set_whiteboard_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists whiteboard_notebooks_set_updated_at on public.whiteboard_notebooks;
create trigger whiteboard_notebooks_set_updated_at
before update on public.whiteboard_notebooks
for each row execute function public.set_whiteboard_updated_at();

drop trigger if exists whiteboard_pages_set_updated_at on public.whiteboard_pages;
create trigger whiteboard_pages_set_updated_at
before update on public.whiteboard_pages
for each row execute function public.set_whiteboard_updated_at();

alter table public.whiteboard_notebooks enable row level security;
alter table public.whiteboard_pages enable row level security;
alter table public.whiteboard_recognition_runs enable row level security;
alter table public.whiteboard_solution_runs enable row level security;

drop policy if exists whiteboard_notebooks_select_own on public.whiteboard_notebooks;
create policy whiteboard_notebooks_select_own on public.whiteboard_notebooks
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists whiteboard_notebooks_insert_own on public.whiteboard_notebooks;
create policy whiteboard_notebooks_insert_own on public.whiteboard_notebooks
for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists whiteboard_notebooks_update_own on public.whiteboard_notebooks;
create policy whiteboard_notebooks_update_own on public.whiteboard_notebooks
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists whiteboard_notebooks_delete_own on public.whiteboard_notebooks;
create policy whiteboard_notebooks_delete_own on public.whiteboard_notebooks
for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists whiteboard_pages_select_own on public.whiteboard_pages;
create policy whiteboard_pages_select_own on public.whiteboard_pages
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists whiteboard_pages_insert_own on public.whiteboard_pages;
create policy whiteboard_pages_insert_own on public.whiteboard_pages
for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.whiteboard_notebooks n where n.id=notebook_id and n.user_id=(select auth.uid())));
drop policy if exists whiteboard_pages_update_own on public.whiteboard_pages;
create policy whiteboard_pages_update_own on public.whiteboard_pages
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and exists (select 1 from public.whiteboard_notebooks n where n.id=notebook_id and n.user_id=(select auth.uid())));
drop policy if exists whiteboard_pages_delete_own on public.whiteboard_pages;
create policy whiteboard_pages_delete_own on public.whiteboard_pages
for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists whiteboard_recognition_select_own on public.whiteboard_recognition_runs;
create policy whiteboard_recognition_select_own on public.whiteboard_recognition_runs
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists whiteboard_recognition_insert_own on public.whiteboard_recognition_runs;
create policy whiteboard_recognition_insert_own on public.whiteboard_recognition_runs
for insert to authenticated with check ((select auth.uid()) = user_id and (notebook_id is null or exists(select 1 from public.whiteboard_notebooks n where n.id=notebook_id and n.user_id=(select auth.uid()))) and (page_id is null or exists(select 1 from public.whiteboard_pages p where p.id=page_id and p.user_id=(select auth.uid()))));
drop policy if exists whiteboard_recognition_delete_own on public.whiteboard_recognition_runs;
create policy whiteboard_recognition_delete_own on public.whiteboard_recognition_runs
for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists whiteboard_solution_select_own on public.whiteboard_solution_runs;
create policy whiteboard_solution_select_own on public.whiteboard_solution_runs
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists whiteboard_solution_insert_own on public.whiteboard_solution_runs;
create policy whiteboard_solution_insert_own on public.whiteboard_solution_runs
for insert to authenticated with check ((select auth.uid()) = user_id and (notebook_id is null or exists(select 1 from public.whiteboard_notebooks n where n.id=notebook_id and n.user_id=(select auth.uid()))) and (page_id is null or exists(select 1 from public.whiteboard_pages p where p.id=page_id and p.user_id=(select auth.uid()))));
drop policy if exists whiteboard_solution_delete_own on public.whiteboard_solution_runs;
create policy whiteboard_solution_delete_own on public.whiteboard_solution_runs
for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.whiteboard_notebooks to authenticated;
grant select, insert, update, delete on public.whiteboard_pages to authenticated;
grant select, insert, delete on public.whiteboard_recognition_runs to authenticated;
grant select, insert, delete on public.whiteboard_solution_runs to authenticated;

-- Atomic notebook save, with RLS still enforced for the caller.
create or replace function public.save_whiteboard_notebook(p_notebook jsonb)
returns void language plpgsql security invoker set search_path='' as $$
declare
  v_user uuid := auth.uid();
  v_id uuid := (p_notebook->>'id')::uuid;
  v_page jsonb;
  v_index integer := 0;
begin
  if v_user is null then raise exception 'Autenticación requerida' using errcode='28000';end if;
  if jsonb_typeof(p_notebook->'pages') is distinct from 'array' then raise exception 'Páginas inválidas';end if;
  if jsonb_array_length(p_notebook->'pages') not between 1 and 80 then raise exception 'Número de páginas inválido';end if;
  if not exists(select 1 from jsonb_array_elements(p_notebook->'pages') as e where e->>'id'=p_notebook->>'activePageId') then raise exception 'Página activa inválida';end if;
  insert into public.whiteboard_notebooks(id,user_id,title,active_page_id,settings,created_at,updated_at)
  values(v_id,v_user,p_notebook->>'title',(p_notebook->>'activePageId')::uuid,jsonb_build_object('folder',coalesce(p_notebook->>'folder','Mis cuadernos')),(p_notebook->>'createdAt')::timestamptz,now())
  on conflict(id) do update set title=excluded.title,active_page_id=excluded.active_page_id,settings=excluded.settings,updated_at=now();
  -- Temporarily move positions out of the valid input range, so deletion/reordering
  -- never collides even on installations with the old non-deferrable constraint.
  delete from public.whiteboard_pages where notebook_id=v_id and user_id=v_user
    and not exists(select 1 from jsonb_array_elements(p_notebook->'pages') as e where (e->>'id')::uuid=whiteboard_pages.id);
  update public.whiteboard_pages set page_order=page_order+100000 where notebook_id=v_id and user_id=v_user;
  for v_page in select value from jsonb_array_elements(p_notebook->'pages') loop
    if jsonb_typeof(v_page->'strokes') is distinct from 'array' or jsonb_typeof(v_page->'blocks') is distinct from 'array' then raise exception 'Contenido inválido';end if;
    if jsonb_array_length(v_page->'strokes')>900 or jsonb_array_length(v_page->'blocks')>80 then raise exception 'Límite por página excedido';end if;
    insert into public.whiteboard_pages(id,notebook_id,user_id,title,page_order,strokes,blocks,active_block_id,canvas_height,created_at,updated_at)
    values((v_page->>'id')::uuid,v_id,v_user,v_page->>'title',v_index,v_page->'strokes',v_page->'blocks',v_page->>'activeBlockId',(v_page->>'canvasHeight')::integer,(v_page->>'createdAt')::timestamptz,now())
    on conflict(id) do update set title=excluded.title,page_order=excluded.page_order,strokes=excluded.strokes,blocks=excluded.blocks,active_block_id=excluded.active_block_id,canvas_height=excluded.canvas_height,updated_at=now()
    where whiteboard_pages.notebook_id=v_id and whiteboard_pages.user_id=v_user;
    if not found then raise exception 'Página pertenece a otro cuaderno';end if;
    v_index:=v_index+1;
  end loop;
  if (select count(*) from public.whiteboard_pages where notebook_id=v_id and user_id=v_user)<>v_index then raise exception 'Identificadores duplicados';end if;
end;
$$;
revoke all on function public.save_whiteboard_notebook(jsonb) from public,anon;
grant execute on function public.save_whiteboard_notebook(jsonb) to authenticated;

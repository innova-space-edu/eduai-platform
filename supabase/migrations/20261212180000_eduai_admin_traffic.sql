-- Anonymous landing-page counts only; no IP, cookie, account or fingerprint stored.
create table if not exists public.eduai_public_traffic_daily (
  day date primary key,
  views bigint not null default 0 check (views >= 0 and views <= 1000000)
);
alter table public.eduai_public_traffic_daily enable row level security;
revoke all on public.eduai_public_traffic_daily from public, anon, authenticated;
grant select, insert, update on public.eduai_public_traffic_daily to service_role;
create or replace function public.record_eduai_public_view()
returns void language sql security invoker set search_path = '' as $$
  insert into public.eduai_public_traffic_daily(day, views)
  values ((now() at time zone 'America/Santiago')::date, 1)
  on conflict(day) do update set views = least(public.eduai_public_traffic_daily.views + 1, 1000000);
$$;
revoke all on function public.record_eduai_public_view() from public, anon, authenticated;
grant execute on function public.record_eduai_public_view() to service_role;
create or replace function public.eduai_admin_traffic_snapshot()
returns jsonb language sql stable security invoker set search_path = '' as $$
 with bounds as (select (now() at time zone 'America/Santiago')::date as today),
 days as (select today-i as day from bounds cross join generate_series(0,29) as i),
 events as (
   select user_id,event_type,created_at,(created_at at time zone 'America/Santiago')::date as day
   from public.eduai_usage_events where created_at >= ((select today-29 from bounds)::timestamp at time zone 'America/Santiago')
   and module_key not in ('administration','admin-model-lab')
 ), daily as (select day,count(*) filter(where event_type='page_view') as views from events group by day),
 totals as (select count(*) filter(where event_type='page_view' and day >= (select today-6 from bounds)) as views7,
 count(distinct user_id) filter(where day >= (select today-6 from bounds)) as users7,
 count(distinct user_id) filter(where created_at >= now()-interval '5 minutes') as recent,
 count(distinct user_id) filter(where day=(select today from bounds)) as today_users from events)
 select jsonb_build_object('views7', totals.views7, 'users7',totals.users7,'recent',totals.recent,'todayUsers',totals.today_users,
 'publicViews7',(select coalesce(sum(views),0) from public.eduai_public_traffic_daily where day >= (select today-6 from bounds)),
 'days',(select jsonb_agg(jsonb_build_object('date',days.day,'authenticated',coalesce(daily.views,0),'public',coalesce(p.views,0)) order by days.day) from days left join daily using(day) left join public.eduai_public_traffic_daily p using(day)))
 from totals;
$$;
revoke all on function public.eduai_admin_traffic_snapshot() from public, anon, authenticated;
grant execute on function public.eduai_admin_traffic_snapshot() to service_role;
notify pgrst, 'reload schema';

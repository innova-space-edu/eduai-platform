-- Preservar la aceptación original de la versión al cambiar permisos opcionales.
create or replace function public.record_eduai_privacy_choices(
  p_policy_version text,
  p_terms_acknowledged boolean,
  p_data_warning_acknowledged boolean,
  p_choices jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_birth_date text;
  v_is_minor boolean := false;
  v_ai_generation boolean;
  v_ai_documents boolean;
  v_ai_voice boolean;
  v_optional_analytics boolean;
  v_snapshot jsonb;
begin
  if v_user_id is null then
    raise exception 'Se requiere autenticación' using errcode = '28000';
  end if;
  if p_policy_version is distinct from '2026-10-11-v1'
     or p_terms_acknowledged is distinct from true
     or p_data_warning_acknowledged is distinct from true then
    raise exception 'Las condiciones y advertencias vigentes deben reconocerse explícitamente'
      using errcode = '22023';
  end if;
  if jsonb_typeof(p_choices) is distinct from 'object'
    or p_choices is null then
    raise exception 'Preferencias inválidas' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_object_keys(p_choices) as k(key)
    where k.key not in ('ai_generation','ai_documents','ai_voice','optional_analytics')
  ) then
    raise exception 'Finalidad desconocida' using errcode = '22023';
  end if;

  -- Solo valores booleanos; ausencias equivalen a false.
  if exists (
    select 1 from jsonb_each(p_choices) as entry(key, val)
    where jsonb_typeof(entry.val) <> 'boolean'
  ) then
    raise exception 'Las finalidades opcionales deben ser booleanas' using errcode = '22023';
  end if;
  v_ai_generation := coalesce((p_choices ->> 'ai_generation')::boolean, false);
  v_ai_documents := coalesce((p_choices ->> 'ai_documents')::boolean, false);
  v_ai_voice := coalesce((p_choices ->> 'ai_voice')::boolean, false);
  v_optional_analytics := coalesce((p_choices ->> 'optional_analytics')::boolean, false);

  -- La fecha es solo autodeclarada y NO demuestra edad ni representación;
  -- no permite habilitar capacidades opcionales de menores en este flujo.
  select declared_birth_date::text
    into v_birth_date from public.family_age_status where user_id = v_user_id;
  if v_birth_date is not null then
    begin
      v_is_minor := (v_birth_date::date > (current_date - interval '18 years')::date);
    exception when others then
      v_is_minor := true;
    end;
  else
    v_is_minor := true;
  end if;
  if v_is_minor and (v_ai_generation or v_ai_documents or v_ai_voice or v_optional_analytics) then
    raise exception 'Permisos opcionales de cuentas menores o sin edad validable requieren un proceso separado'
      using errcode = '22023';
  end if;

  v_snapshot := jsonb_build_object(
    'ai_generation', v_ai_generation,
    'ai_documents', v_ai_documents,
    'ai_voice', v_ai_voice,
    'optional_analytics', v_optional_analytics
  );

  insert into public.eduai_privacy_choices
    (user_id, policy_version, terms_acknowledged_at, data_warning_acknowledged_at,
     ai_generation, ai_documents, ai_voice, optional_analytics, updated_at)
  values
    (v_user_id, p_policy_version, now(), now(),
     v_ai_generation, v_ai_documents, v_ai_voice, v_optional_analytics, now())
  on conflict (user_id) do update set
    policy_version = excluded.policy_version,
    terms_acknowledged_at = case
      when public.eduai_privacy_choices.policy_version = excluded.policy_version
      then coalesce(public.eduai_privacy_choices.terms_acknowledged_at, excluded.terms_acknowledged_at)
      else excluded.terms_acknowledged_at end,
    data_warning_acknowledged_at = case
      when public.eduai_privacy_choices.policy_version = excluded.policy_version
      then coalesce(public.eduai_privacy_choices.data_warning_acknowledged_at, excluded.data_warning_acknowledged_at)
      else excluded.data_warning_acknowledged_at end,
    ai_generation = excluded.ai_generation,
    ai_documents = excluded.ai_documents,
    ai_voice = excluded.ai_voice,
    optional_analytics = excluded.optional_analytics,
    updated_at = excluded.updated_at;

  insert into public.eduai_privacy_choice_events
    (user_id, policy_version, choices, event_type, recorded_at)
  values
    (v_user_id, p_policy_version, v_snapshot, 'preferences_recorded', now());
end;
$$;


revoke all on function public.record_eduai_privacy_choices(text,boolean,boolean,jsonb) from public,anon;
grant execute on function public.record_eduai_privacy_choices(text,boolean,boolean,jsonb) to authenticated;

-- Backfill only already declared, protected dates. Never infer age from an email or role.
insert into public.family_age_status(user_id,declared_birth_date)
select user_id,birth_date from public.eduai_user_access
on conflict (user_id) do update set declared_birth_date=excluded.declared_birth_date
where public.family_age_status.declared_birth_date is null;

update public.eduai_user_access a
set age_band='adult',access_tier='standard',updated_at=now()
from public.family_age_status f
where f.user_id=a.user_id and f.declared_birth_date=a.birth_date
and a.birth_date <= (current_date-interval '18 years')::date
and a.age_band='under_18' and a.access_tier='restricted';

-- Legacy accounts declare an immutable age once. No changes to existing DOB or roles.
create or replace function public.declare_eduai_legacy_age(p_birth_date date)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_locked date;
  v_access date;
begin
  if v_uid is null then raise exception 'Autenticación requerida' using errcode='28000'; end if;
  if p_birth_date is null or p_birth_date < date '1900-01-01' or p_birth_date > current_date then
    raise exception 'Fecha inválida' using errcode='22023';
  end if;
  perform 1 from auth.users where id=v_uid for update;
  if not found then raise exception 'Cuenta no disponible' using errcode='28000'; end if;
  select declared_birth_date into v_locked from public.family_age_status where user_id=v_uid;
  select birth_date into v_access from public.eduai_user_access where user_id=v_uid;
  if (v_locked is not null and v_locked <> p_birth_date) or (v_access is not null and v_access <> p_birth_date) then
    raise exception 'La fecha registrada no se puede cambiar. Contacta a soporte.' using errcode='42501';
  end if;
  insert into public.family_age_status(user_id,declared_birth_date) values(v_uid,p_birth_date)
  on conflict(user_id) do update set declared_birth_date=excluded.declared_birth_date
    where public.family_age_status.declared_birth_date is null;
  insert into public.eduai_user_access(user_id,birth_date,age_band,account_type,access_tier,country_code,age_self_declared)
  values(v_uid,p_birth_date,case when p_birth_date > (current_date-interval '18 years')::date then 'under_18' else 'adult' end,'other',
    case when p_birth_date > (current_date-interval '18 years')::date then 'restricted' else 'standard' end,'CL',true)
  on conflict(user_id) do nothing;
  if not exists(select 1 from public.eduai_user_access where user_id=v_uid and birth_date=p_birth_date) then
    raise exception 'El perfil no coincide con la fecha registrada' using errcode='42501';
  end if;
end;
$$;
revoke all on function public.declare_eduai_legacy_age(date) from public,anon;
grant execute on function public.declare_eduai_legacy_age(date) to authenticated;

-- Serialize self-service sends across tabs. The service-role route authenticates
-- the session first; only that server can reserve an invitation.
create or replace function public.reserve_eduai_guardian_invitation(
  p_user_id uuid,p_email text,p_token_sha256 text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_birth date;
  v_user_email text;
  v_previous public.family_authorization_requests%rowtype;
  v_decision public.family_authorization_requests%rowtype;
  v_id uuid;
begin
  select email into v_user_email from auth.users where id=p_user_id for update;
  if not found then raise exception 'Cuenta no disponible' using errcode='28000'; end if;
  select declared_birth_date into v_birth from public.family_age_status where user_id=p_user_id;
  if v_birth is null or v_birth <= (current_date-interval '18 years')::date then
    raise exception 'Se requiere una cuenta de menor de edad' using errcode='42501';
  end if;
  if p_email is null or length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    or lower(p_email)=lower(v_user_email) or p_token_sha256 !~ '^[a-f0-9]{64}$' then
    raise exception 'Destinatario o token inválido' using errcode='22023';
  end if;
  if not exists(select 1 from public.eduai_privacy_choices where user_id=p_user_id
    and policy_version='2026-10-11-v1' and terms_acknowledged_at is not null and data_warning_acknowledged_at is not null) then
    return jsonb_build_object('status','terms_required');
  end if;
  select * into v_decision from public.family_authorization_requests
    where student_user_id=p_user_id and platform='eduai' and status in ('approved','revoked')
    order by updated_at desc limit 1;
  if v_decision.status='approved' and v_decision.document_version='family-2026-10-v1'
    and v_decision.decisions->>'platform_access'='true' then
    return jsonb_build_object('status','approved');
  end if;
  select * into v_previous from public.family_authorization_requests where student_user_id=p_user_id and platform='eduai'
    order by issued_at desc limit 1;
  if v_previous.status='submitted' then return jsonb_build_object('status','submitted'); end if;
  if v_previous.status='invited' and v_previous.expires_at>now()
    and (v_previous.issued_at>now()-interval '10 minutes'
      or (lower(v_previous.guardian_email)=lower(p_email) and v_previous.issued_at>now()-interval '24 hours')) then
    return jsonb_build_object('status','recent');
  end if;
  if (select count(*) from public.family_authorization_requests where student_user_id=p_user_id and platform='eduai'
    and issued_at>now()-interval '24 hours')>=3 then return jsonb_build_object('status','rate_limited'); end if;
  -- Old unsubmitted links are invalidated when the user corrects/resends the address.
  update public.family_authorization_requests set status='rejected',decision_note='Invitación sustituida por una nueva solicitud del titular',updated_at=now()
    where student_user_id=p_user_id and platform='eduai' and status='invited';
  insert into public.family_authorization_requests(student_user_id,platform,institution_name,guardian_email,token_sha256,document_version,status,expires_at,issued_by)
    values(p_user_id,'eduai','Innova Space Edu SpA',lower(p_email),p_token_sha256,'family-2026-10-v1','invited',now()+interval '7 days',p_user_id)
    returning id into v_id;
  return jsonb_build_object('status','reserved','id',v_id);
end;
$$;
revoke all on function public.reserve_eduai_guardian_invitation(uuid,text,text) from public,anon,authenticated;
grant execute on function public.reserve_eduai_guardian_invitation(uuid,text,text) to service_role;

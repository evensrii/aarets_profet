-- =====================================================================
-- Årets profet – databaseoppsett for Supabase
-- Lim inn hele filen i Supabase → SQL Editor → Run.
-- Trygt å kjøre flere ganger.
--
-- Sikkerhetsmodell:
--   * Tabellene er stengt for nettleseren (RLS på, ingen policies).
--   * Nettsiden snakker KUN med databasen via funksjonene under.
--   * quiz_results() gir ingenting før admin har slått på "revealed".
--   * Admin-funksjonene krever den hemmelige admin-koden.
-- =====================================================================

-- ---------- Tabeller ----------
create table if not exists public.settings (
  id          int primary key default 1 check (id = 1),
  revealed    boolean not null default false,
  admin_code  text not null
);

-- Lager en tilfeldig admin-kode første gang. Se den med:
--   select admin_code from public.settings;
-- eller sett din egen (IKKE lagre den i repoet):
--   update public.settings set admin_code = 'en-lang-hemmelig-kode';
insert into public.settings (id, admin_code)
values (1, substr(md5(random()::text || clock_timestamp()::text), 1, 16))
on conflict (id) do nothing;

create table if not exists public.submissions (
  id          bigint generated always as identity primary key,
  name        text not null,
  answers     jsonb not null,
  created_at  timestamptz not null default now()
);
create unique index if not exists submissions_name_unique
  on public.submissions (lower(name));

-- Steng tabellene for direkte tilgang fra nettleseren
alter table public.settings    enable row level security;
alter table public.submissions enable row level security;
revoke all on public.settings    from anon, authenticated;
revoke all on public.submissions from anon, authenticated;


-- ---------- Offentlige funksjoner ----------

-- Status: er svarene avslørt, og hvem har levert (kun navn, ikke svar)
create or replace function public.quiz_status()
returns json
language sql stable security definer set search_path = public
as $$
  select json_build_object(
    'revealed', (select revealed from settings where id = 1),
    'names', coalesce(
      (select json_agg(name order by created_at) from submissions),
      '[]'::json)
  );
$$;

-- Lever svar
create or replace function public.submit_answers(p_name text, p_answers jsonb)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
begin
  if length(v_name) = 0 or length(v_name) > 40 then
    raise exception 'Skriv inn et navn (maks 40 tegn).';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object'
     or length(p_answers::text) > 50000 then
    raise exception 'Ugyldige svar.';
  end if;
  if (select revealed from settings where id = 1) then
    raise exception 'Det er for sent – svarene er allerede avslørt.';
  end if;

  begin
    insert into submissions (name, answers) values (v_name, p_answers);
  exception when unique_violation then
    raise exception 'Noen har allerede svart med navnet «%». Bruk et annet navn, eller be admin slette det gamle svaret.', v_name;
  end;
end;
$$;

-- Alle svar – kun når admin har avslørt
create or replace function public.quiz_results()
returns json
language plpgsql stable security definer set search_path = public
as $$
begin
  if not (select revealed from settings where id = 1) then
    raise exception 'Svarene er ikke avslørt ennå.';
  end if;
  return coalesce(
    (select json_agg(json_build_object(
        'name', name, 'answers', answers, 'created_at', created_at)
      order by created_at)
     from submissions),
    '[]'::json);
end;
$$;


-- ---------- Admin-funksjoner (krever admin-kode) ----------

create or replace function public.admin_overview(p_code text)
returns json
language plpgsql stable security definer set search_path = public
as $$
begin
  if p_code is null or p_code <> (select admin_code from settings where id = 1) then
    raise exception 'Feil admin-kode.';
  end if;
  return json_build_object(
    'revealed', (select revealed from settings where id = 1),
    'submissions', coalesce(
      (select json_agg(json_build_object(
          'id', id, 'name', name, 'created_at', created_at)
        order by created_at)
       from submissions),
      '[]'::json)
  );
end;
$$;

create or replace function public.admin_set_revealed(p_code text, p_revealed boolean)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_code is null or p_code <> (select admin_code from settings where id = 1) then
    raise exception 'Feil admin-kode.';
  end if;
  update settings set revealed = coalesce(p_revealed, false) where id = 1;
end;
$$;

create or replace function public.admin_delete_submission(p_code text, p_id bigint)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_code is null or p_code <> (select admin_code from settings where id = 1) then
    raise exception 'Feil admin-kode.';
  end if;
  delete from submissions where id = p_id;
end;
$$;


-- ---------- Rettigheter ----------
revoke execute on function public.quiz_status()                          from public;
revoke execute on function public.submit_answers(text, jsonb)            from public;
revoke execute on function public.quiz_results()                         from public;
revoke execute on function public.admin_overview(text)                   from public;
revoke execute on function public.admin_set_revealed(text, boolean)      from public;
revoke execute on function public.admin_delete_submission(text, bigint)  from public;

grant execute on function public.quiz_status()                          to anon, authenticated;
grant execute on function public.submit_answers(text, jsonb)            to anon, authenticated;
grant execute on function public.quiz_results()                         to anon, authenticated;
grant execute on function public.admin_overview(text)                   to anon, authenticated;
grant execute on function public.admin_set_revealed(text, boolean)      to anon, authenticated;
grant execute on function public.admin_delete_submission(text, bigint)  to anon, authenticated;

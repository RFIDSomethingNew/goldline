-- GoldLine "Edit price": change a car's value from the site footer, unlocked by a PIN.
-- Run this once in Supabase → SQL Editor. Then set the PIN with (only possible from the SQL Editor):
--   select gl_set_edit_pin('YOUR-PIN');
-- Safety: the PIN is stored hashed, wrong guesses lock editing for an hour after 5 tries, and every
-- change is logged (TradeDiego posts each one to its Directors logs).

create extension if not exists pgcrypto with schema extensions;

-- the edited values (public: they're shown on the site anyway)
create table if not exists public.value_overrides (
  car text primary key,
  value int not null check (value > 0),
  demand smallint check (demand between 1 and 5),
  trend smallint check (trend between -1 and 1),
  updated_at timestamptz default now()
);
alter table public.value_overrides enable row level security;
drop policy if exists "read overrides" on public.value_overrides;
create policy "read overrides" on public.value_overrides for select using (true);
revoke insert, update, delete on public.value_overrides from anon, authenticated;
grant select on public.value_overrides to anon, authenticated;

-- every change, newest last
create table if not exists public.value_edit_log (
  id bigserial primary key,
  car text, old_value int, new_value int, demand smallint, trend smallint,
  action text default 'edit', at timestamptz default now()
);
alter table public.value_edit_log enable row level security;
drop policy if exists "read edit log" on public.value_edit_log;
create policy "read edit log" on public.value_edit_log for select using (true);
revoke insert, update, delete on public.value_edit_log from anon, authenticated;
grant select on public.value_edit_log to anon, authenticated;

-- the PIN (hashed) and wrong attempts: nobody can read these through the API
create table if not exists public.value_edit_pin (id int primary key default 1 check (id = 1), pin_hash text not null);
create table if not exists public.value_edit_fails (at timestamptz default now());
alter table public.value_edit_pin enable row level security;
alter table public.value_edit_fails enable row level security;
revoke all on public.value_edit_pin, public.value_edit_fails from anon, authenticated;

create or replace function public.gl_set_edit_pin(new_pin text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(new_pin, '')) < 4 then raise exception 'PIN too short'; end if;
  insert into value_edit_pin(id, pin_hash) values (1, extensions.crypt(new_pin, extensions.gen_salt('bf')))
  on conflict (id) do update set pin_hash = excluded.pin_hash;
  delete from value_edit_fails;
end $$;
revoke execute on function public.gl_set_edit_pin(text) from public, anon, authenticated;

-- checks the PIN; 5 wrong tries in an hour lock it for everyone until the hour passes
create or replace function public.gl_pin_ok(pin text)
returns boolean language plpgsql security definer set search_path = public as $$
declare h text;
begin
  if (select count(*) from value_edit_fails where at > now() - interval '1 hour') >= 5 then
    raise exception 'locked: too many wrong PINs, try again in an hour';
  end if;
  select pin_hash into h from value_edit_pin where id = 1;
  if h is not null and pin is not null and extensions.crypt(pin, h) = h then
    return true;
  end if;
  insert into value_edit_fails default values;
  return false;
end $$;
revoke execute on function public.gl_pin_ok(text) from public;

create or replace function public.value_edit_unlock(pin text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  return gl_pin_ok(pin);
end $$;

-- these return 'ok' or 'wrong PIN' instead of raising, so a wrong guess is still counted (an error would undo it)
drop function if exists public.value_edit(text, text, int, int, int);
drop function if exists public.value_edit_reset(text, text);
create or replace function public.value_edit(pin text, car_name text, new_value int,
                                             new_demand int default null, new_trend int default null)
returns text language plpgsql security definer set search_path = public as $$
declare old int;
begin
  if not gl_pin_ok(pin) then return 'wrong PIN'; end if;
  if new_value is null or new_value < 1 or new_value > 100000000 then raise exception 'bad value'; end if;
  if length(coalesce(car_name, '')) < 2 or length(car_name) > 60 then raise exception 'bad car'; end if;
  select value into old from value_overrides where car = car_name;
  insert into value_overrides(car, value, demand, trend, updated_at)
  values (car_name, new_value, new_demand, new_trend, now())
  on conflict (car) do update set value = excluded.value, demand = excluded.demand, trend = excluded.trend,
                                  updated_at = now();
  insert into value_edit_log(car, old_value, new_value, demand, trend) values (car_name, old, new_value, new_demand, new_trend);
  return 'ok';
end $$;

create or replace function public.value_edit_reset(pin text, car_name text)
returns text language plpgsql security definer set search_path = public as $$
declare old int;
begin
  if not gl_pin_ok(pin) then return 'wrong PIN'; end if;
  delete from value_overrides where car = car_name returning value into old;
  insert into value_edit_log(car, old_value, new_value, action) values (car_name, old, null, 'reset');
  return 'ok';
end $$;

grant execute on function public.value_edit_unlock(text) to anon, authenticated;
grant execute on function public.value_edit(text, text, int, int, int) to anon, authenticated;
grant execute on function public.value_edit_reset(text, text) to anon, authenticated;

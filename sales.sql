-- GoldLine sale reports. Paste into Supabase > SQL Editor > New query > Run.
-- Players report Trading Hub sales; nothing is public until an admin approves it.
-- The admin key itself is NOT in this file: add its sha256 hash with a separate insert (see bottom).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.sales (
  id          uuid primary key default gen_random_uuid(),
  car         text   not null check (char_length(car) between 2 and 60),
  price       int    not null check (price between 1 and 10000000),
  serial      int    check (serial between 1 and 100000),
  upgrades    bigint check (upgrades between 0 and 10000000),
  sold_at     date   not null default current_date,
  proof       text   not null default '' check (char_length(proof) <= 300),
  rbx         text   not null default '' check (rbx = '' or rbx ~ '^[A-Za-z0-9_]{3,20}$'),
  note        text   not null default '' check (char_length(note) <= 200),
  status      text   not null default 'pending' check (status in ('pending','approved','rejected')),
  created     timestamptz not null default now(),
  reviewed    timestamptz,
  token_hash  text
);
create index if not exists sales_car_idx on public.sales (car, sold_at desc);
create index if not exists sales_status_idx on public.sales (status, created desc);

-- Public can read approved sales only, and only the safe columns
-- (proof link, reporter username, note and token stay private to the admin).
alter table public.sales enable row level security;
drop policy if exists "read approved sales" on public.sales;
create policy "read approved sales" on public.sales for select using (status = 'approved');
revoke all on public.sales from anon, authenticated;
grant select (id, car, price, serial, upgrades, sold_at) on public.sales to anon, authenticated;

-- Admin keys (stored as sha256 hashes; no one can read this table through the API).
create table if not exists public.admin_keys (key_hash text primary key, label text, created timestamptz default now());
alter table public.admin_keys enable row level security;
revoke all on public.admin_keys from anon, authenticated;

create or replace function public.gl_is_admin(admin_key text)
returns boolean language sql security definer set search_path = public as $$
  select admin_key is not null and length(admin_key) >= 24
     and exists (select 1 from admin_keys where key_hash = encode(extensions.digest(admin_key, 'sha256'), 'hex'));
$$;

-- Report a sale. Max 5 reports per browser per hour; max 300 pending in the queue.
create or replace function public.report_sale(p jsonb, token text)
returns uuid language plpgsql security definer set search_path = public as $$
declare h text := encode(extensions.digest(token, 'sha256'), 'hex'); new_id uuid; d date;
begin
  if token is null or length(token) < 32 then raise exception 'bad token'; end if;
  if (select count(*) from sales where token_hash = h and created > now() - interval '1 hour') >= 5 then
    raise exception 'rate limited: too many reports';
  end if;
  if (select count(*) from sales where status = 'pending') >= 300 then
    raise exception 'queue full: try again later';
  end if;
  delete from sales where status = 'rejected' and created < now() - interval '30 days';
  d := coalesce(nullif(p->>'sold_at','')::date, current_date);
  if d > current_date + 1 or d < current_date - 60 then raise exception 'bad date'; end if;
  insert into sales (car, price, serial, upgrades, sold_at, proof, rbx, note, token_hash)
  values (
    left(p->>'car', 60),
    (p->>'price')::int,
    nullif(p->>'serial','')::int,
    coalesce(nullif(p->>'upgrades','')::bigint, 0),
    d,
    coalesce(left(p->>'proof', 300), ''),
    coalesce(p->>'rbx', ''),
    coalesce(left(p->>'note', 200), ''),
    h)
  returning id into new_id;
  return new_id;
end $$;

-- Admin: list reports (pending first by default).
create or replace function public.admin_sales(admin_key text, want text default 'pending')
returns table (id uuid, car text, price int, serial int, upgrades bigint, sold_at date, proof text, rbx text, note text, status text, created timestamptz, reviewed timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not gl_is_admin(admin_key) then raise exception 'not allowed'; end if;
  return query
    select s.id, s.car, s.price, s.serial, s.upgrades, s.sold_at, s.proof, s.rbx, s.note, s.status, s.created, s.reviewed
    from sales s where s.status = want
    order by case when want = 'pending' then s.created end asc, s.reviewed desc nulls last, s.created desc
    limit 200;
end $$;

-- Admin: approve / reject / send back to pending. Can also fix the price before approving.
create or replace function public.admin_review(admin_key text, sale_id uuid, new_status text, new_price int default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not gl_is_admin(admin_key) then raise exception 'not allowed'; end if;
  if new_status not in ('pending','approved','rejected') then raise exception 'bad status'; end if;
  update sales set status = new_status, reviewed = now(),
         price = coalesce(new_price, price)
   where id = sale_id;
end $$;

-- Admin: add a sale straight in as approved (used by the TradeDiego bot's /sale-log).
create or replace function public.admin_add_sale(admin_key text, p jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid; d date;
begin
  if not gl_is_admin(admin_key) then raise exception 'not allowed'; end if;
  d := coalesce(nullif(p->>'sold_at','')::date, current_date);
  insert into sales (car, price, serial, upgrades, sold_at, proof, note, status, reviewed)
  values (left(p->>'car', 60), (p->>'price')::int, nullif(p->>'serial','')::int,
          coalesce(nullif(p->>'upgrades','')::bigint, 0), d,
          coalesce(left(p->>'proof', 300), ''), coalesce(left(p->>'note', 200), ''), 'approved', now())
  returning id into new_id;
  return new_id;
end $$;

revoke all on function public.gl_is_admin(text) from public, anon, authenticated;
revoke all on function public.report_sale(jsonb, text) from public;
revoke all on function public.admin_sales(text, text) from public;
revoke all on function public.admin_review(text, uuid, text, int) from public;
revoke all on function public.admin_add_sale(text, jsonb) from public;
grant execute on function public.report_sale(jsonb, text) to anon, authenticated;
grant execute on function public.admin_sales(text, text) to anon, authenticated;
grant execute on function public.admin_review(text, uuid, text, int) to anon, authenticated;
grant execute on function public.admin_add_sale(text, jsonb) to anon, authenticated;

-- Add your admin key (run once, separately, replacing YOUR_KEY; never commit the key):
-- insert into public.admin_keys (key_hash, label)
-- values (encode(extensions.digest('YOUR_KEY', 'sha256'), 'hex'), 'owner');

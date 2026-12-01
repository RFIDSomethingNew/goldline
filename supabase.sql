-- GoldLine listings database. Paste this whole file into Supabase > SQL Editor > New query > Run.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.ads (
  id          uuid primary key default gen_random_uuid(),
  rbx         text not null check (rbx ~ '^[A-Za-z0-9_]{3,20}$'),
  have        text[] not null check (cardinality(have) between 1 and 4),
  hs          int[]  not null default '{}',
  hu          bigint[] not null default '{}',
  want        text[] not null check (cardinality(want) between 1 and 4),
  ws          int[]  not null default '{}',
  wu          bigint[] not null default '{}',
  gold        int    not null default 0 check (gold between 0 and 1000000),
  note        text   not null default '' check (char_length(note) <= 140),
  created     timestamptz not null default now(),
  sample      boolean not null default false,
  token_hash  text
);
create index if not exists ads_created_idx on public.ads (created desc);

-- Anyone can read listings, but only through the safe columns (token_hash stays hidden).
alter table public.ads enable row level security;
drop policy if exists "read ads" on public.ads;
create policy "read ads" on public.ads for select using (true);
revoke all on public.ads from anon, authenticated;
grant select (id, rbx, have, hs, hu, want, ws, wu, gold, note, created, sample) on public.ads to anon, authenticated;

-- Post a listing. One listing per browser: posting again replaces the old one.
-- Max 1 new listing per browser every 2 minutes, and listings older than 14 days are cleaned up.
create or replace function public.post_ad(p jsonb, token text)
returns uuid language plpgsql security definer set search_path = public as $$
declare h text := encode(extensions.digest(token, 'sha256'), 'hex'); new_id uuid;
begin
  if token is null or length(token) < 32 then raise exception 'bad token'; end if;
  if exists (select 1 from ads where token_hash = h and created > now() - interval '2 minutes') then
    raise exception 'rate limited: too many listings';
  end if;
  delete from ads where token_hash = h;
  delete from ads where created < now() - interval '14 days' and not sample;
  insert into ads (rbx, have, hs, hu, want, ws, wu, gold, note, token_hash)
  values (
    p->>'rbx',
    array(select jsonb_array_elements_text(p->'have')),
    array(select coalesce(nullif(x,'null'),'0')::int from jsonb_array_elements_text(p->'hs') x),
    array(select coalesce(nullif(x,'null'),'0')::bigint from jsonb_array_elements_text(p->'hu') x),
    array(select jsonb_array_elements_text(p->'want')),
    array(select coalesce(nullif(x,'null'),'0')::int from jsonb_array_elements_text(p->'ws') x),
    array(select coalesce(nullif(x,'null'),'0')::bigint from jsonb_array_elements_text(p->'wu') x),
    coalesce((p->>'gold')::int, 0),
    coalesce(left(p->>'note', 140), ''),
    h)
  returning id into new_id;
  return new_id;
end $$;

-- Delete your own listing (needs the same browser token).
create or replace function public.delete_ad(ad_id uuid, token text)
returns void language sql security definer set search_path = public as $$
  delete from ads where id = ad_id and token_hash = encode(extensions.digest(token, 'sha256'), 'hex');
$$;

revoke all on function public.post_ad(jsonb, text) from public;
revoke all on function public.delete_ad(uuid, text) from public;
grant execute on function public.post_ad(jsonb, text) to anon, authenticated;
grant execute on function public.delete_ad(uuid, text) to anon, authenticated;

-- Example listings so the board isn't empty on day one.
insert into public.ads (rbx, have, hs, hu, want, ws, wu, gold, note, sample) values
 ('palmtree_drifter', '{"Rennex T9","Beamer E30R"}', '{0,0}', '{0,0}', '{"Nissari Apex GT"}', '{0}', '{0}', 40, 'Clean T9, can meet at the Hub tonight.', true),
 ('BorderRunner_77', '{"Velarri GP-01"}', '{0}', '{0}', '{"Koenix Gemina","Veylan MP12"}', '{0,0}', '{0,0}', 0, '', true),
 ('chulavista_kid', '{"Hakura Vector R","Citrion Buddy"}', '{0,0}', '{0,0}', '{"Taurino Galante"}', '{0}', '{0}', 0, 'Buddy is a joke add, still counts.', true);

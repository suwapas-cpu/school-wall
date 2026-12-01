-- School Wall website (v1). Run in the Supabase SQL editor after 001, 002 and 003.
-- Adds: the view the website reads, member accounts (LINE login), compare counting and credits.
begin;

-- 1) What the website reads. Only numbers Phu has approved (status = 'published'),
--    whole-school only, best source wins. If two approved numbers from the SAME level
--    disagree by more than 1%, neither is shown (design rule 3: "being checked").
create or replace view site_facts as
with pub as (
  select f.id, f.school_id, f.metric_key, f.academic_year, f.value_num, f.source_id, s.level, s.retrieved_at
  from facts f join sources s on s.id = f.source_id
  where f.status = 'published' and f.program_id is null and f.value_num is not null
),
ok as (
  select p.* from pub p
  where not exists (
    select 1 from pub q
    where q.school_id = p.school_id and q.metric_key = p.metric_key and q.academic_year = p.academic_year
      and q.level = p.level and q.id <> p.id
      and abs(q.value_num - p.value_num) > 0.01 * greatest(abs(p.value_num), 1))
)
select distinct on (o.school_id, o.metric_key, o.academic_year)
  o.school_id, o.metric_key, o.academic_year, o.value_num, o.source_id, o.level,
  (select count(distinct q.source_id) from pub q
     where q.school_id = o.school_id and q.metric_key = o.metric_key and q.academic_year = o.academic_year
       and abs(q.value_num - o.value_num) <= 0.01 * greatest(abs(o.value_num), 1))::int as agreeing_sources
from ok o
order by o.school_id, o.metric_key, o.academic_year, o.level asc, o.retrieved_at desc;

grant select on site_facts to anon, authenticated;

-- What the website may show about a source (no storage paths).
create or replace view site_sources as
select id, code, title, url, publisher, level, published_on, retrieved_at, archive_url,
       (snapshot_sha256 is not null) as has_saved_copy
from sources;
grant select on site_sources to anon, authenticated;

-- 2) Parents who sign in with LINE. Private: only the website server (secret key) can read or write.
create table if not exists members (
  id            uuid primary key default gen_random_uuid(),
  line_user_id  text unique not null,
  display_name  text,
  free_left     int not null default 3 check (free_left >= 0),
  credits       int not null default 0 check (credits >= 0),
  created_at    timestamptz default now(),
  last_seen_at  timestamptz default now()
);
create table if not exists compare_log (
  id          bigint generated always as identity primary key,
  member_id   uuid not null references members(id) on delete cascade,
  school_ids  bigint[] not null,
  charged     text not null,              -- free / credit / launch / repeat
  created_at  timestamptz default now()
);
create table if not exists credit_purchases (  -- filled once PromptPay is set up
  id          bigint generated always as identity primary key,
  member_id   uuid not null references members(id) on delete cascade,
  credits     int not null,
  amount_thb  numeric not null,
  status      text not null default 'pending',  -- pending / paid / failed / refunded
  provider_ref text,
  created_at  timestamptz default now(),
  paid_at     timestamptz
);
alter table members          enable row level security;
alter table compare_log      enable row level security;
alter table credit_purchases enable row level security;
-- no policies on purpose: the public key cannot see any of these.

-- 3) Spend one compare. Same set of schools again within 24 hours is free.
--    p_paywall = false (launch period): after the 3 free ones, compares stay free.
create or replace function use_compare(p_member uuid, p_ids bigint[], p_paywall boolean)
returns table(ok boolean, free_left int, credits int, charged text)
language plpgsql security definer set search_path = public as $$
declare m members; ids bigint[]; how text;
begin
  select array_agg(x order by x) into ids from (select distinct unnest(p_ids) x) t;
  select * into m from members where id = p_member for update;
  if not found then return query select false, 0, 0, 'no-member'; return; end if;
  if exists (select 1 from compare_log l where l.member_id = p_member and l.school_ids = ids
             and l.created_at > now() - interval '24 hours') then
    how := 'repeat';
  elsif m.free_left > 0 then
    update members set free_left = members.free_left - 1 where id = p_member; how := 'free';
  elsif not p_paywall then
    how := 'launch';
  elsif m.credits > 0 then
    update members set credits = members.credits - 1 where id = p_member; how := 'credit';
  else
    return query select false, m.free_left, m.credits, 'none'; return;
  end if;
  insert into compare_log(member_id, school_ids, charged) values (p_member, ids, how);
  update members set last_seen_at = now() where id = p_member;
  return query select true, mm.free_left, mm.credits, how from members mm where mm.id = p_member;
end $$;
revoke all on function use_compare(uuid, bigint[], boolean) from public, anon, authenticated;
grant execute on function use_compare(uuid, bigint[], boolean) to service_role;

commit;

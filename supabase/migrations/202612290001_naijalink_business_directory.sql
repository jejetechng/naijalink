-- NaijaLink directory schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.businesses (
 id uuid primary key default gen_random_uuid(),
 source_record_id integer unique,
 name text not null,
 category text,
 city text,
 state text,
 address text,
 phone text,
 description text,
 website_url text,
 owner_id uuid references auth.users(id) on delete set null,
 verification_status text not null default 'unverified' check (verification_status in ('unverified','pending','verified','rejected')),
 is_published boolean not null default false,
 submitted_at timestamptz,
 approved_at timestamptz,
 approved_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists businesses_public_idx on public.businesses (state, city, category) where is_published=true and verification_status='verified';
create index if not exists businesses_name_idx on public.businesses using gin (to_tsvector('simple', coalesce(name,'')));
create index if not exists businesses_owner_idx on public.businesses(owner_id);
create index if not exists businesses_status_idx on public.businesses(verification_status,is_published);
alter table public.businesses enable row level security;
drop policy if exists "Public read approved businesses" on public.businesses;
create policy "Public read approved businesses" on public.businesses for select using (is_published=true and verification_status='verified');
drop policy if exists "Owners read own businesses" on public.businesses;
create policy "Owners read own businesses" on public.businesses for select to authenticated using (owner_id=auth.uid());
drop policy if exists "Owners submit pending businesses" on public.businesses;
create policy "Owners submit pending businesses" on public.businesses for insert to authenticated with check (owner_id=auth.uid() and is_published=false and verification_status='pending' and approved_by is null and approved_at is null);
grant select on public.businesses to anon, authenticated;
grant insert (name,category,city,state,address,phone,description,website_url,owner_id,verification_status,is_published) on public.businesses to authenticated;
grant update (name,category,city,state,address,phone,description,website_url) on public.businesses to authenticated;
drop policy if exists "Owners update own profiles" on public.businesses;
create policy "Owners update own profiles" on public.businesses for update to authenticated using (owner_id=auth.uid()) with check (owner_id=auth.uid());
create table if not exists public.directory_admins (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz default now());
alter table public.directory_admins enable row level security;
revoke all on public.directory_admins from anon, authenticated;
create or replace function public.is_directory_admin()
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.directory_admins where user_id=auth.uid());
$$;
revoke all on function public.is_directory_admin() from public;
grant execute on function public.is_directory_admin() to authenticated;
create or replace function public.admin_review_business(p_business_id uuid,p_approve boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from public.directory_admins where user_id=auth.uid()) then raise exception 'Administrator permission required'; end if;
 update public.businesses set verification_status=case when p_approve then 'verified' else 'rejected' end,
 is_published=p_approve, approved_at=case when p_approve then now() else null end,
 approved_by=auth.uid(), updated_at=now() where id=p_business_id;
 if not found then raise exception 'Business not found'; end if;
end; $$;
revoke all on function public.admin_review_business(uuid,boolean) from public;
grant execute on function public.admin_review_business(uuid,boolean) to authenticated;
drop policy if exists "Admins read all businesses" on public.businesses;
create policy "Admins read all businesses" on public.businesses for select to authenticated using (public.is_directory_admin());
drop policy if exists "Admins update all businesses" on public.businesses;
create policy "Admins update all businesses" on public.businesses for update to authenticated using (public.is_directory_admin()) with check (public.is_directory_admin());
create table if not exists public.business_claims (
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 claimant_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(), reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id), unique(business_id,claimant_id)
);
alter table public.business_claims enable row level security;
grant select,insert on public.business_claims to authenticated;
drop policy if exists "Owners view own claims" on public.business_claims;
create policy "Owners view own claims" on public.business_claims for select to authenticated using (claimant_id=auth.uid() or public.is_directory_admin());
create policy "Owners request unclaimed profiles" on public.business_claims for insert to authenticated with check (claimant_id=auth.uid() and status='pending' and exists(select 1 from public.businesses b where b.id=business_id and b.owner_id is null));
create or replace function public.admin_review_business_claim(p_claim_id uuid,p_approve boolean)
returns void language plpgsql security definer set search_path=public as $$
declare c public.business_claims%rowtype;
begin
 if not exists(select 1 from public.directory_admins where user_id=auth.uid()) then raise exception 'Administrator permission required'; end if;
 select * into c from public.business_claims where id=p_claim_id for update;
 if not found or c.status <> 'pending' then raise exception 'Pending claim not found'; end if;
 if p_approve then
  update public.businesses set owner_id=c.claimant_id,updated_at=now() where id=c.business_id and owner_id is null;
  if not found then raise exception 'Business is already claimed'; end if;
 end if;
 update public.business_claims set status=case when p_approve then 'approved' else 'rejected' end,reviewed_at=now(),reviewed_by=auth.uid() where id=p_claim_id;
end; $$;
revoke all on function public.admin_review_business_claim(uuid,boolean) from public;
grant execute on function public.admin_review_business_claim(uuid,boolean) to authenticated;
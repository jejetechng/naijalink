-- Supabase Dashboard > SQL Editor > New query: paste and RUN this file.
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,email text,role text not null default 'user' check(role in ('user','admin')),created_at timestamptz default now());
create table if not exists public.listings(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,title text not null,description text not null,category text not null default 'General',location text not null,listing_type text not null check(listing_type in ('service','job')),status text not null default 'published' check(status in ('draft','published','hidden')),created_at timestamptz default now());
alter table public.profiles enable row level security; alter table public.listings enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using(auth.uid()=id);
create policy "create own profile" on public.profiles for insert to authenticated with check(auth.uid()=id);
create policy "public reads published listings" on public.listings for select using(status='published');
create policy "create own listings" on public.listings for insert to authenticated with check(auth.uid()=user_id);
create policy "update own listings" on public.listings for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "delete own listings" on public.listings for delete to authenticated using(auth.uid()=user_id);
create or replace function public.new_profile() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id,email) values(new.id,new.email) on conflict(id) do nothing; return new; end; $$;
drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup after insert on auth.users for each row execute procedure public.new_profile();
-- Promote your own account later in Table Editor by setting profiles.role to admin. Never make this public.

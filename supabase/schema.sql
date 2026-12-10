-- LUXURA MOTORS marketplace schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'seller' check (role in ('seller','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  brand text not null,
  model text not null,
  year int not null check (year between 1950 and 2100),
  price numeric(14,2) not null check (price > 0),
  mileage int not null default 0 check (mileage >= 0),
  fuel text not null,
  transmission text not null,
  body_type text not null,
  condition text not null,
  location text not null,
  description text not null,
  images text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected','draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cars_status_created_idx on public.cars(status, created_at desc);
create index if not exists cars_seller_idx on public.cars(seller_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id,email,full_name,role)
  values (new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''),'seller')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.cars enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

drop policy if exists "profiles read self or admin" on public.profiles;
create policy "profiles read self or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles update self basic" on public.profiles;
create policy "profiles update self basic" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

drop policy if exists "public reads approved cars" on public.cars;
create policy "public reads approved cars" on public.cars for select to anon, authenticated
using (status = 'approved' or seller_id = auth.uid() or public.is_admin());

drop policy if exists "seller inserts own cars" on public.cars;
create policy "seller inserts own cars" on public.cars for insert to authenticated
with check (seller_id = auth.uid() and status in ('pending','draft'));

drop policy if exists "seller updates own cars" on public.cars;
create policy "seller updates own cars" on public.cars for update to authenticated
using (seller_id = auth.uid() or public.is_admin())
with check (
  public.is_admin() or
  (seller_id = auth.uid() and status in ('pending','draft','rejected','approved'))
);

drop policy if exists "seller deletes own cars or admin" on public.cars;
create policy "seller deletes own cars or admin" on public.cars for delete to authenticated
using (seller_id = auth.uid() or public.is_admin());

-- Public image bucket. Uploads are restricted to a folder named with the user's auth UID.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('car-images','car-images',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true, file_size_limit=8388608;

drop policy if exists "authenticated upload own car images" on storage.objects;
create policy "authenticated upload own car images" on storage.objects for insert to authenticated
with check (bucket_id='car-images' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "public read car images" on storage.objects;
create policy "public read car images" on storage.objects for select to public
using (bucket_id='car-images');

drop policy if exists "owner delete own car images" on storage.objects;
create policy "owner delete own car images" on storage.objects for delete to authenticated
using (bucket_id='car-images' and (storage.foldername(name))[1]=auth.uid()::text);

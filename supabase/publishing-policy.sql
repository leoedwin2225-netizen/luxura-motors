
-- LUXURA MOTORS
-- Public cars require BOTH an approved listing and a verified seller.
-- Run after schema.sql and verification.sql.

-- 1. Safely check whether a seller has been verified.
create or replace function public.is_seller_verified(p_seller_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.seller_verifications sv
    where sv.seller_id = p_seller_id
      and sv.status = 'verified'
  );
$$;

revoke all on function public.is_seller_verified(uuid) from public;
grant execute on function public.is_seller_verified(uuid)
to anon, authenticated;

-- 2. Provide buyers with safe public seller information only.
-- Never returns identity documents, email addresses, or private records.
create or replace function public.get_public_seller_summary(p_seller_id uuid)
returns table (
  seller_name text,
  member_since timestamptz,
  approved_listings bigint,
  is_verified boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(nullif(trim(p.full_name), ''), 'Verified Luxura seller'),
    p.created_at,
    (
      select count(*)
      from public.cars c
      where c.seller_id = p.id
        and c.status = 'approved'
    ),
    true
  from public.profiles p
  join public.seller_verifications sv
    on sv.seller_id = p.id
  where p.id = p_seller_id
    and sv.status = 'verified';
$$;

revoke all on function public.get_public_seller_summary(uuid) from public;
grant execute on function public.get_public_seller_summary(uuid)
to anon, authenticated;

-- 3. Replace the old public car visibility rule.
drop policy if exists "public reads approved cars" on public.cars;

create policy "public reads approved cars"
on public.cars
for select
to anon, authenticated
using (
  (
    status = 'approved'
    and public.is_seller_verified(seller_id)
  )
  or seller_id = auth.uid()
  or public.is_admin()
);

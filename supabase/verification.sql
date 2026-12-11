
-- LUXURA MOTORS: Seller identity verification
-- Run schema.sql first, then run this file in Supabase SQL Editor.

-- 1. Create seller verification records.
create table if not exists public.seller_verifications (
  id uuid primary key default gen_random_uuid(),

  seller_id uuid not null unique
    references public.profiles(id) on delete cascade,

  id_document_type text not null
    check (id_document_type in (
      'Aadhaar',
      'Driving Licence',
      'Passport',
      'Voter ID'
    )),

  id_document_path text not null,
  address_document_path text,

  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),

  rejection_reason text,

  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists seller_verifications_status_idx
on public.seller_verifications(status, created_at desc);

create index if not exists seller_verifications_seller_idx
on public.seller_verifications(seller_id);

-- 2. Enable Row Level Security.
alter table public.seller_verifications
enable row level security;

-- 3. Sellers can view their own verification.
-- Admins can view all verification records.
drop policy if exists "sellers read own verification or admin"
on public.seller_verifications;

create policy "sellers read own verification or admin"
on public.seller_verifications
for select
to authenticated
using (
  seller_id = auth.uid()
  or public.is_admin()
);

-- 4. Sellers can submit their own pending verification.
drop policy if exists "sellers insert own verification"
on public.seller_verifications;

create policy "sellers insert own verification"
on public.seller_verifications
for insert
to authenticated
with check (
  seller_id = auth.uid()
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and id_document_path like auth.uid()::text || '/seller/identity-%'
  and (
    address_document_path is null
    or address_document_path like auth.uid()::text || '/seller/address-%'
  )
);

-- 5. Sellers can update their own pending or rejected requests.
-- Admins can review and update any request.
drop policy if exists "sellers update own verification or admin"
on public.seller_verifications;

create policy "sellers update own verification or admin"
on public.seller_verifications
for update
to authenticated
using (
  public.is_admin()
  or (
    seller_id = auth.uid()
    and status in ('pending', 'rejected')
  )
)
with check (
  public.is_admin()
  or (
    seller_id = auth.uid()
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and id_document_path like auth.uid()::text || '/seller/identity-%'
    and (
      address_document_path is null
      or address_document_path like auth.uid()::text || '/seller/address-%'
    )
  )
);

-- 6. Create a PRIVATE document bucket.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'verification-documents',
  'verification-documents',
  false,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ];

-- 7. Sellers can upload documents only into their own UID folder.
drop policy if exists "sellers upload own verification documents"
on storage.objects;

create policy "sellers upload own verification documents"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'verification-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'seller'
);

-- 8. Sellers can read their own documents.
-- Admins can read documents to review verification.
drop policy if exists "sellers and admins read verification documents"
on storage.objects;

create policy "sellers and admins read verification documents"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'verification-documents'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);

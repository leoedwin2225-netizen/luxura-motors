# LUXURA MOTORS — Luxury Car Marketplace

A Next.js + Supabase marketplace with public inventory, seller registration and listings, image uploads, and admin approval.

## Requirements
- Node.js 20.9+
- A Supabase project
- VS Code

## Run locally
1. Extract this ZIP and open the `luxura-motors` folder in VS Code.
2. Open Terminal → New Terminal.
3. Run `npm.cmd install` (Windows PowerShell) or `npm install`.
4. Copy `.env.local.example` to `.env.local`.
5. Add your Supabase Project URL and anon/public key to `.env.local`.
6. In Supabase → SQL Editor, run all of `supabase/schema.sql`.
7. In Supabase → Storage, the SQL creates a public `car-images` bucket and upload policies.
8. Run `npm.cmd run dev` and open http://localhost:3000.

Keep the terminal running while using the website. Stop with Ctrl+C.

## Set the first admin
1. Register your own account at `/register`.
2. In Supabase → SQL Editor, run (replace with your registration email):
   `update public.profiles set role = 'admin' where email = 'you@example.com';`
3. Sign out and sign back in. Open `/admin`.

New registrations are always `seller`. A seller's submitted cars are `pending` until an admin approves them. Admins can publish immediately and manage all cars. Row Level Security enforces ownership and roles.

## Pages
- `/` Home
- `/inventory` Public approved inventory
- `/cars/[id]` Vehicle detail
- `/login`, `/register`
- `/seller/dashboard`, `/seller/add-car`, `/seller/my-listings`
- `/admin`, `/admin/add-car`, `/admin/listings`

## Important production checklist
This is a working starter marketplace, not a fully audited production deployment. Before launch: configure Supabase email confirmation and SMTP, add rate limiting/CAPTCHA, privacy/terms pages, image moderation and size limits, backups, monitoring, legal/tax disclosures, and test RLS with separate seller/admin accounts. Do not expose a Supabase service-role key in the browser. Payments, escrow, shipping, and identity verification are intentionally not enabled.

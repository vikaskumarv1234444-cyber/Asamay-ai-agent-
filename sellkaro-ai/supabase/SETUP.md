# SellKaro AI — Backend foundation

This folder contains the first database foundation for the production MVP.

## What this adds
- Merchant profiles linked to Supabase Auth
- Stores with unique public slugs
- Products with prices stored as integer paise
- Customer orders and merchant order statuses
- Row Level Security (RLS) policies for owner-only management and public published catalogs

## Setup (no paid plan required to start)
1. Create a Supabase project at https://supabase.com.
2. Open SQL Editor in the project.
3. Paste and run `schema.sql`.
4. In Authentication settings, enable email/password sign-in for the first MVP.
5. Copy the Project URL and anon/public key for the browser integration later.
6. Never put the service_role key in website JavaScript or commit it to GitHub.

## Important
- This is a database schema, not a connected/live backend yet.
- Do not collect real customer information until privacy policy, consent, access controls and deletion process are reviewed.
- Public order submission is allowed only for published stores; the merchant owner alone can read/update their orders.
- Add rate limiting / CAPTCHA or an edge function before exposing order submission to the open internet.
- Supabase free-tier limits and policies can change; check the current plan before launch.

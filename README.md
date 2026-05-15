# AeroTrace

AeroTrace is a polished MVP for high-trust RFQ, AOG sourcing, quote comparison, documentation, and marketplace workflows for hard-to-source aircraft parts.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- Supabase Postgres/Auth/Storage-ready schema
- Local mock persistence for fast product testing
- Mock Stripe/payment, escrow, freight, FAA/EASA verification, and Resend notification logs

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

The demo works without environment variables by using local browser storage. To connect Supabase, create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_aerotrace_schema.sql` in SQL editor or through Supabase CLI.
3. Run `supabase/seed.sql` for realistic sample data.
4. Create a private storage bucket for documents, for example `aerotrace-documents`.
5. Create auth users for:
   - `admin@aerotrace.com`
   - `buyer@aerotrace.com`
   - `seller@aerotrace.com`
6. Link each auth user to the seeded `profiles.auth_user_id`.

Local demo password convention: `aerotrace-demo`.

## Implemented workflows

- Guest and buyer RFQ creation
- Urgent AOG request creation
- Admin sourcing queue and seller routing
- Manual/offline admin quote capture
- Seller routed RFQ inbox
- Seller RFQ response with document metadata upload
- Buyer quote comparison
- Quote acceptance converting to an order
- Document upload and admin review/verification
- Marketplace search and listing dossier pages
- Zero-result search logging and RFQ CTA
- Seller listing creation
- CSV upload, preview, validation, import history
- Mock buyer/seller/admin messaging
- Mock notification logs
- Buyer, seller, and admin dashboards
- Public seller profiles, aircraft/category pages, and compliance pages

## Important compliance boundary

AeroTrace is a marketplace and sourcing tool. AeroTrace does not determine final airworthiness. Buyers, installers, mechanics, and operators are responsible for confirming eligibility, documentation, conformity, and regulatory compliance before installation. Uploaded documents are provided by sellers unless explicitly reviewed by platform admin. Platform verification is not regulatory approval. Export controls, customs, hazmat, and import/export restrictions may apply.

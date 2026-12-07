# Supah Store

A Nigeria-first multi-vendor marketplace where approved businesses create online storefronts and customers contact vendors directly through WhatsApp.

## MVP principles

- Customers can browse without creating an account.
- Vendors register and submit a store application.
- Admin approval is required before a store is public or its vendor can manage products.
- Approved vendors manage their own storefronts and physical product listings.
- Product orders begin in WhatsApp with a prefilled product, price, quantity, and variation summary.
- Payments and delivery are arranged directly between the customer and vendor; the MVP does not process payments.

## Planned stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- Vercel deployment

## Local development

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Supabase credentials are optional for the initial UI foundation. Add them before implementing authentication and data-backed features.

## Environment variables

See [.env.example](.env.example).

## Project status

Initial application foundation. Authentication, database migrations, vendor approval, product management, and WhatsApp order tracking are planned implementation phases.

## Security notes

- Never expose a Supabase service-role key in browser code.
- Store ownership, approval status, and admin authorization must be enforced server-side and with database Row Level Security—not only through UI checks.
- A WhatsApp order click is an enquiry handoff, not a confirmed sale or payment.

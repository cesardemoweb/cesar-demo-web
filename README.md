# Cesar Demo Web

A safe public demo storefront for an automotive accessories shop.

This project is intentionally separate from the private Cesar Store production
codebase. It contains only demo data, local product assets, and a Supabase-ready
schema for the next implementation phase.

## Current Demo Features

- Product catalog with search, category filters, and sorting.
- Cart with quantity controls and local checkout confirmation.
- Local SVG product assets, no external product data.
- No production credentials, customer data, or private automation code.
- Supabase schema draft for products and demo orders.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

The app works locally without Supabase during the first phase.

When Supabase is connected later, use `.env.local` locally and Vercel
Environment Variables in production:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Never commit `.env`, `.env.local`, or real secret values.

## Public Repo Safety

This repository is designed to be public:

- No `.git` history from the original Cesar Store repository.
- No `.env.local` file.
- No service role key in browser code.
- No real customer records.
- No production Supabase, Meta, Sentry, OpenAI, Upstash, or Vercel secrets.

## Next Phase

1. Create a fresh Supabase project.
2. Apply and review `supabase/schema.sql`.
3. Seed demo products.
4. Replace local checkout confirmation with demo order persistence.
5. Deploy through a separate GitHub and Vercel account.

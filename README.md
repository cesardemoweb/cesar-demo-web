# AutoCare Store

An automotive accessories storefront prepared for the hackathon submission.

Live app: https://cesar-demo-web.vercel.app

This project is intentionally separate from the private Cesar Store production
codebase. It contains competition-safe data, local product assets, and a
Supabase-backed catalog and order flow.

## Current Features

- Product catalog with search, category filters, and sorting.
- Cart with quantity controls and order submission.
- Atomic Supabase order creation through a database function.
- Customer order tracking by reference and phone number.
- Operations console for reviewing orders and changing fulfillment status.
- Customer-facing order status messages.
- Local SVG product assets, no external product data.
- No production credentials, real customer data, or private automation code.
- Supabase schema for products and orders.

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

1. Run TestSprite against the live URL.
2. Fix any failures from the TestSprite bundle.
3. Document each loop iteration in `LOOP.md`.
4. Submit the live URL, public repo, and TestSprite account in Discord.

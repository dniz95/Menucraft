# MenuForge agent guide

MenuForge (this repo is Menucraft) is a real-time menu for independent restaurants, cafes, and food trucks.

## Stack

- Next.js 15 App Router, TypeScript, Tailwind CSS
- Supabase for Postgres, Auth, and Row Level Security
- Stripe later, for subscriptions and then ordering
- xAI Grok API for suggestions, via `XAI_API_KEY` (optional; the menu works without it)
- Vercel for hosting

## Data

All menu data access goes through `getMenuRepository()` in `lib/repository.ts`. Supabase is used when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are both set. Otherwise the JSON file store is used and the dashboard stays open. Do not read or write menu data from a second path.

## How to work

- One roadmap step per branch and pull request. Always open a PR. Never push to `main`.
- Never commit secrets or real keys. `.env.example` holds empty placeholders only.
- Never create accounts, use real keys, or spend money without Dennis's approval.
- Each PR description lists its acceptance criteria and shows evidence: the tests, lint, and build that were run, plus a screenshot or short clip of the change working.

## Roadmap

1. Supabase and owner auth (this foundation).
2. Photos, sold-out toggles, and QR codes.
3. Vercel deploy.
4. Stripe subscriptions, then ordering.
5. Square POS sync, then other POS systems.
6. Grok pricing, descriptions, and forecasting, plus terms and privacy.

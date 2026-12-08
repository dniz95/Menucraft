# MenuForge AI (Menucraft)

Independent restaurants sit between delivery apps that take a high commission and menu tools that fall out of sync with the POS. MenuForge is a real-time menu for that gap: an owner edits a dish, and the page a guest is looking at updates live.

This repository is the first public version. The landing page is the product vision. The owner dashboard and the guest menu are the part that actually runs. Ordering, payments, QR codes, and POS sync are named on the roadmap and are not built.

Juniper & Rye, the bistro in the demo, is fictional.

## Screenshots

The landing page states what is built and what is still a plan.

![MenuForge landing page, with the live Juniper and Rye menu beside the pitch](docs/screenshots/landing.png)

The owner dashboard. Prices, descriptions, categories, order, hiding, and sold-out state are editable. Grok suggestions stay off until an API key is present.

![Owner dashboard editing the dry-aged burger, with a prompt to add XAI_API_KEY](docs/screenshots/dashboard.png)

The guest menu. Steelhead starts sold out, on purpose. The family meal plate is hidden, so it does not appear here.

![Juniper and Rye guest menu, with steelhead marked sold out](docs/screenshots/guest-menu.png)

Saving a new burger price in the dashboard updates the guest page on its own. The changed dish is highlighted and the header says it was updated just now.

![Guest menu after the burger price changes to $25 without a refresh](docs/screenshots/live-update.png)

## What runs today

| Feature | Status |
| --- | --- |
| Landing page: problem, product, roadmap, intended pricing | Built |
| Owner dashboard: add, edit, reorder, and delete categories and dishes | Built |
| Price, description, sold-out switch, and hide | Built |
| Public guest menu | Built |
| Live updates from the dashboard to the guest page | Built |
| Grok suggestions for a description or a price | Built, needs `XAI_API_KEY` |
| Owner sign-in and more than one restaurant | Built when Supabase is configured. Without those env vars the dashboard stays open on the JSON file. |
| Stripe ordering on a branded page | Planned |
| QR codes | Planned. The public URL is the stand-in. |
| Bi-directional POS sync for Toast, Square, Clover, and Lightspeed | Planned |
| Demand forecasting and waste signals | Planned |
| Voice phone ordering | Planned |
| Loyalty, multi-language menus, multi-location | Planned |

Suggestions never publish themselves. You apply one, then save the dish.

## Tech stack

- [Next.js 15](https://nextjs.org) App Router, React 19, TypeScript
- Tailwind CSS
- Grok API, OpenAI-compatible endpoint at `https://api.x.ai/v1` (model defaults to `grok-4.7`, override with `XAI_MODEL`)
- Local JSON file for the menu when Supabase is not configured, behind `getMenuRepository()`
- [Supabase](https://supabase.com) (Postgres and Auth) when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. Setup is in [docs/supabase-setup.md](docs/supabase-setup.md).
- Planned: [Stripe](https://stripe.com). [Vercel](https://vercel.com) is a natural host.

The file store is `data/menu.runtime.json` (gitignored). On Vercel the filesystem is read-only except for `/tmp`, and `/tmp` is not shared across instances, so a deployed demo would not keep a durable menu. `getMenuRepository()` in `lib/repository.ts` uses Supabase when those env vars are set, and the JSON file otherwise. Live updates use server-sent events on an in-process bus, plus a short poll so a dropped connection still catches up. A Supabase Realtime channel can replace that bus later.

## Run it locally

Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Guest menu: [http://localhost:3000/menu](http://localhost:3000/menu)
- Owner dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

Put the two pages side by side. Change a price, mark the steelhead available, reorder a dish, or hide a category. The guest page updates without a refresh. **Reset sample menu** puts Juniper & Rye back.

Owner sign-in stays off until you connect Supabase. The steps are in [docs/supabase-setup.md](docs/supabase-setup.md). Until then, the dashboard is open and the menu is the JSON file.

Grok suggestions are optional. Without `XAI_API_KEY`, the editor tells you to add one and the rest of the menu still works. Create a key at [console.x.ai](https://console.x.ai), put it in `.env.local`, and restart the dev server.

```bash
npm test
npm run lint
npm run build
npm start
```

## Environment

See `.env.example`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `XAI_API_KEY` | No | Enables Grok description and price suggestions |
| `XAI_MODEL` | No | Chat model for `https://api.x.ai/v1`. Defaults to `grok-4.7` |
| `MENU_STORE_PATH` | No | Override the JSON file location |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Turns on Supabase, together with the anon key |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Public Supabase key. Safe in the browser only because Row Level Security is on |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only. Not used by this step. Never expose it to the browser |
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL written into sign-in emails. Defaults to the request host |

Do not commit `.env.local`.

## Roadmap

1. **This repository.** Real-time menu editor, public menu, and Grok suggestions.
2. **Ordering.** A branded ordering page, Stripe Checkout, and a QR code that points at the live menu. Guests pay the restaurant, not a marketplace. Owner sign-in is already in the app when Supabase is configured. Staff roles besides the owner are still later.
3. **POS sync.** Bi-directional menu and ticket sync with Toast, Square, Clover, and Lightspeed, so an 86 in the POS is an 86 on the menu and an online order lands on the kitchen display.
4. **The rest of the floor.** Demand forecasting, voice phone ordering, loyalty, more than one language, and more than one location.

The intended business is freemium: a public menu at no charge, Pro planned at $99–199 per month for one location, and add-ons for voice, forecasting, and extra locations. An 80%+ gross margin is a target, not a result this MVP has earned. Nothing in the app bills a card.

The space already includes Chowly, MustHaveMenus, Menuboard Manager, GRUBBRR, and the POS companies’ own tools. MenuForge is aimed at independents who want the menu, the order, and the POS to agree.

## Why this repo is public

MenuForge is an early product. This is the version meant to be read next to an application to [Grok for Builders](https://grok.com/builders). The pages above are the vision. The dashboard-to-guest-menu loop is what runs today.

## License

[MIT](LICENSE)

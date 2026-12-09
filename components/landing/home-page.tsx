import Link from "next/link";

import { LiveMenuCard } from "@/components/menu/live-menu-card";
import { cx } from "@/lib/cx";
import type { StoreMode } from "@/lib/store-mode";
import type { PublicMenu } from "@/lib/types";

const pains = [
  {
    title: "Delivery apps keep the guest",
    body: "Marketplaces are convenient and expensive. Commission and fees take a serious cut of each order, and the relationship stays with the app instead of the restaurant.",
  },
  {
    title: "The menu drifts",
    body: "A PDF, a website, a specials board, and the POS item list fall out of date the moment something is 86’d. Guests try to order what the kitchen no longer has.",
  },
  {
    title: "The sync does not hold",
    body: "Design-only menu tools and chain-sized integrations leave independents stitching Toast, Square, Clover, or Lightspeed to a storefront by hand.",
  },
];

const built = [
  {
    title: "Owner dashboard",
    body: "Add, edit, reorder, and hide categories and dishes. Each dish has a price, a description, and an availability switch.",
  },
  {
    title: "Guest menu",
    body: "A public page for the sample bistro, Juniper & Rye. Sold-out dishes stay visible. Hidden dishes do not.",
  },
  {
    title: "Live updates",
    body: "Save in the dashboard and the guest page updates without a refresh. Open both and try it.",
  },
  {
    title: "Grok suggestions",
    body: "Ask for a clearer description or a price. Nothing changes until you apply the suggestion and save.",
  },
  {
    title: "Owner accounts",
    body: "When Supabase is connected, an owner signs in and can keep more than one restaurant. Without it, the dashboard stays open on the sample file.",
  },
];

const planned = [
  { title: "Staff logins", body: "Roles besides the owner. Owner sign-in is already in the app when Supabase is connected." },
  { title: "Stripe ordering", body: "Guests pay the restaurant directly from a branded page." },
  { title: "QR menus", body: "A code on the table that opens the live menu. The public URL stands in for it today." },
  {
    title: "POS sync",
    body: "Bi-directional menu and ticket sync for Toast, Square, Clover, and Lightspeed.",
  },
  { title: "Forecasting", body: "What is likely to sell, before it becomes waste." },
  { title: "Voice ordering", body: "A phone line that writes into the same menu and the same kitchen." },
];

const roadmap = [
  {
    when: "This repository",
    title: "Real-time menu",
    body: "Dashboard, public menu, live updates, and Grok suggestions. Menus stay in a JSON file until Supabase is connected. Then each owner signs in and keeps their own restaurants.",
  },
  {
    when: "Next",
    title: "Ordering",
    body: "Accounts, a branded ordering page, Stripe Checkout, and QR codes pointed at the live menu.",
  },
  {
    when: "Then",
    title: "POS sync",
    body: "An 86 in Toast, Square, Clover, or Lightspeed is an 86 on the menu, and an online order lands on the kitchen display.",
  },
  {
    when: "Later",
    title: "The rest of the floor",
    body: "Demand forecasting, voice phone ordering, loyalty, menus in more than one language, and more than one location.",
  },
];

function Status({ children, tone }: { children: string; tone: "built" | "planned" }) {
  return (
    <span
      className={cx(
        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
        tone === "built" ? "bg-sage-soft text-sage" : "bg-paper-deep text-ink-soft",
      )}
    >
      {children}
    </span>
  );
}

export function HomePage({ menu, mode }: { menu: PublicMenu | null; mode: StoreMode }) {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-8 pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:pt-20">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-copper-dark">
            For independent restaurants
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">
            A menu that stays true when the kitchen changes its mind.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft">
            Independents get stuck between delivery apps that take a high commission and menu
            tools whose POS sync is unreliable. MenuForge is the real-time menu in that gap: edit
            a dish once, and the page a guest is looking at updates live.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-full bg-copper px-5 py-3 text-sm font-semibold text-cream hover:bg-copper-dark"
            >
              Open the owner demo
            </Link>
            <Link
              href="/menu"
              className="rounded-full border border-line bg-cream px-5 py-3 text-sm font-semibold hover:border-ink/20"
            >
              See the guest menu
            </Link>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-6 text-ink-soft">
            {mode === "supabase"
              ? "Owners sign in to edit. Guests can still open a menu without an account. Ordering, payments, and POS sync are not built yet."
              : "First public version. The live menu runs with no account until Supabase is connected. Ordering, payments, and POS sync are not built yet."}
          </p>
        </div>
        <div>
          {menu ? (
            <LiveMenuCard initial={menu} />
          ) : (
            <div className="rounded-[2rem] bg-sage p-8 text-cream">
              <p className="font-display text-3xl tracking-tight">No public menu yet.</p>
              <p className="mt-3 text-sm leading-6 text-cream/80">
                Sign in, create a restaurant, and the guest page will show up here.
              </p>
            </div>
          )}
          <p className="mt-3 text-sm text-ink-soft">
            {menu
              ? "This card is the live guest menu, not a picture. Change a price in the dashboard and it moves here."
              : "The live card appears after the first restaurant is created."}
          </p>
        </div>
      </section>

      <section id="problem" className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-copper-dark">
            The problem
          </p>
          <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Two bad options, and a sync problem in the middle.
          </h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {pains.map((pain) => (
            <article key={pain.title} className="rounded-3xl border border-line bg-cream p-6">
              <h3 className="font-display text-2xl tracking-tight">{pain.title}</h3>
              <p className="mt-3 text-sm leading-6 text-ink-soft">{pain.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="product" className="mx-auto max-w-6xl px-5 py-8">
        <div className="rounded-[2rem] bg-ink px-6 py-10 text-cream sm:px-10 sm:py-12">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-copper">
            The product
          </p>
          <h2 className="mt-3 max-w-3xl font-display text-4xl tracking-tight sm:text-5xl">
            One menu, edited once, shown to the guest immediately.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-cream/75">
            The aim is a menu that stays true on the website, the QR code, and the POS. Today you
            can run the first slice of that: the editor and the public page. The ordering and
            kitchen-sync layers are the roadmap, named as such.
          </p>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div>
              <Status tone="built">In this MVP</Status>
              <ul className="mt-4 space-y-4">
                {built.map((feature) => (
                  <li key={feature.title}>
                    <p className="font-medium">{feature.title}</p>
                    <p className="mt-1 text-sm leading-6 text-cream/70">{feature.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Status tone="planned">Planned</Status>
              <ul className="mt-4 space-y-4">
                {planned.map((feature) => (
                  <li key={feature.title}>
                    <p className="font-medium">{feature.title}</p>
                    <p className="mt-1 text-sm leading-6 text-cream/70">{feature.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="demo" className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-copper-dark">
              Try the loop
            </p>
            <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
              Change it in one tab. Watch the other.
            </h2>
            <ol className="mt-6 space-y-4 text-sm leading-6 text-ink-soft">
              <li>
                <span className="font-medium text-ink">1. </span>
                Open the owner dashboard and the guest menu side by side.
              </li>
              <li>
                <span className="font-medium text-ink">2. </span>
                Mark the steelhead available, move a dish, or change the burger price. Save.
              </li>
              <li>
                <span className="font-medium text-ink">3. </span>
                The guest menu updates on its own. The seeded “Family meal plate” is hidden, so
                it never appears there.
              </li>
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="rounded-full bg-sage px-5 py-3 text-sm font-semibold text-cream"
              >
                Owner dashboard
              </Link>
              <Link
                href="/menu"
                className="rounded-full border border-line bg-cream px-5 py-3 text-sm font-semibold"
              >
                Guest menu
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-cream p-6 sm:p-8">
            <p className="font-display text-2xl tracking-tight">What the demo stores</p>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              Juniper & Rye is fictional. Without Supabase, the menu is a JSON file on the machine
              running the app. With Supabase, each owner signs in and the menu is stored per
              restaurant. There is no Stripe account to configure. Reset the sample from the
              dashboard whenever you want the original list back.
            </p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  Sample
                </dt>
                <dd className="mt-1 font-medium">15 dishes, 5 categories</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  Sold out
                </dt>
                <dd className="mt-1 font-medium">Steelhead, on purpose</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  Hidden
                </dt>
                <dd className="mt-1 font-medium">Family meal plate</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="roadmap" className="mx-auto max-w-6xl px-5 py-8">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-copper-dark">Roadmap</p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
          The menu is the foundation. Ordering and the POS come after it.
        </h2>
        <ol className="mt-10 space-y-0 border-l border-line">
          {roadmap.map((step) => (
            <li key={step.title} className="relative pl-8 pb-10">
              <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-copper" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                {step.when}
              </p>
              <h3 className="mt-1 font-display text-2xl tracking-tight">{step.title}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-copper-dark">
          Pricing, planned
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
          Free to publish a menu. Pro when the orders are yours.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-ink-soft">
          Nothing on this page is billed. There is no checkout in the repository. The numbers are
          the intended price band for a single independent location, not a live plan.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <article className="rounded-3xl border border-line bg-cream p-6">
            <Status tone="built">What this demo is</Status>
            <h3 className="mt-4 font-display text-3xl">Free</h3>
            <p className="mt-2 text-sm text-ink-soft">One public menu, edited live.</p>
            <ul className="mt-4 space-y-2 text-sm leading-6">
              <li>Guest page</li>
              <li>Dashboard on a single server</li>
              <li>Grok suggestions if you bring a key</li>
            </ul>
          </article>
          <article className="rounded-3xl bg-sage p-6 text-cream">
            <Status tone="planned">Planned</Status>
            <h3 className="mt-4 font-display text-3xl">Pro</h3>
            <p className="mt-2 text-sm text-cream/75">$99–199 per month, one location.</p>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-cream/90">
              <li>Stripe ordering on your page</li>
              <li>QR code for the live menu</li>
              <li>POS sync for one location</li>
              <li>Staff accounts</li>
            </ul>
          </article>
          <article className="rounded-3xl border border-line bg-cream p-6">
            <Status tone="planned">Planned</Status>
            <h3 className="mt-4 font-display text-3xl">Add-ons</h3>
            <p className="mt-2 text-sm text-ink-soft">Priced when they exist.</p>
            <ul className="mt-4 space-y-2 text-sm leading-6">
              <li>Voice phone ordering</li>
              <li>Forecasting and waste signals</li>
              <li>Extra locations</li>
              <li>Loyalty and translations</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-line bg-cream px-6 py-8 sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Start with the sample bistro.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
              {mode === "supabase"
                ? "Sign in to edit your restaurants. Suggestions stay off until an XAI_API_KEY is present."
                : "No signup until Supabase is connected. Reset the menu whenever the demo gets messy. Suggestions stay off until an XAI_API_KEY is present."}
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream"
          >
            Edit Juniper & Rye
          </Link>
        </div>
      </section>
    </>
  );
}

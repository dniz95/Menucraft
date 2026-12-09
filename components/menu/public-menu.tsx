"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/logo";
import { DishRow } from "@/components/menu/dish-row";
import { useLiveMenu } from "@/components/menu/use-live-menu";
import { changedItemIds } from "@/lib/public-diff";
import type { StoreMode } from "@/lib/store-mode";
import type { PublicMenu } from "@/lib/types";

export function PublicMenuView({
  initial,
  mode,
  others = [],
}: {
  initial: PublicMenu;
  mode: StoreMode;
  others?: { slug: string; name: string }[];
}) {
  const query = `restaurant=${encodeURIComponent(initial.restaurant.slug)}`;
  const { menu, connection, pulse } = useLiveMenu(
    initial,
    `/api/menu/events?${query}`,
    `/api/menu?${query}`,
  );
  const [highlights, setHighlights] = useState<string[]>([]);
  const previous = useRef(menu);

  useEffect(() => {
    if (previous.current === menu) return;
    const ids = changedItemIds(previous.current, menu);
    previous.current = menu;
    if (ids.length === 0) return;
    setHighlights(ids);
    const timeout = window.setTimeout(() => setHighlights([]), 2500);
    return () => window.clearTimeout(timeout);
  }, [menu]);

  const highlightSet = new Set(highlights);

  return (
    <div data-testid="guest-menu" className="min-h-screen bg-sage text-cream">
      <div className="no-print mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-5">
        <Logo tone="cream" />
        <p
          data-testid="live-status"
          className="inline-flex items-center gap-2 text-sm text-cream/80"
          aria-live="polite"
        >
          <span
            className={`h-2 w-2 rounded-full ${connection === "live" ? "bg-emerald-300" : "bg-copper"}`}
          />
          {pulse ? "Updated just now" : connection === "live" ? "Live" : "Reconnecting"}
        </p>
      </div>

      <article className="mx-auto max-w-3xl px-5 pb-16">
        <header className="border-b border-cream/15 pb-8">
          {menu.restaurant.neighborhood ? (
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-cream/65">
              {menu.restaurant.neighborhood}
            </p>
          ) : null}
          <h1 className="mt-3 font-display text-5xl tracking-tight sm:text-7xl">
            {menu.restaurant.name}
          </h1>
          {menu.restaurant.tagline ? (
            <p className="mt-4 max-w-xl text-lg leading-8 text-cream/80">{menu.restaurant.tagline}</p>
          ) : null}
          {menu.restaurant.hours ? <p className="mt-2 text-sm text-cream/65">{menu.restaurant.hours}</p> : null}
        </header>

        <div className="mt-8 rounded-[2rem] bg-cream px-3 py-6 text-ink shadow-[0_30px_80px_-40px_rgba(0,0,0,0.6)] sm:px-8 sm:py-10">
          {menu.categories.length === 0 ? (
            <p className="px-3 py-8 text-ink-soft">
              The kitchen is between services. Check back in a moment.
            </p>
          ) : (
            <div className="space-y-10">
              {menu.categories.map((category) => (
                <section key={category.id} aria-labelledby={`category-${category.id}`}>
                  <div className="px-3">
                    <h2
                      id={`category-${category.id}`}
                      className="font-display text-3xl tracking-tight text-sage"
                    >
                      {category.name}
                    </h2>
                    {category.description ? (
                      <p className="mt-1 text-sm text-ink-soft">{category.description}</p>
                    ) : null}
                  </div>
                  <div className="mt-3 space-y-1">
                    {category.items.map((item) => (
                      <DishRow
                        key={item.id}
                        item={item}
                        highlight={highlightSet.has(item.id)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <footer className="no-print mt-8 space-y-2 text-sm text-cream/65">
          <p>
            {mode === "file"
              ? `${menu.restaurant.name} is a fictional restaurant seeded for this demo. `
              : null}
            Revision {menu.revision}.
          </p>
          <p>
            Menu by MenuForge.{" "}
            <Link href="/dashboard" className="underline decoration-cream/30 underline-offset-4">
              Owner dashboard
            </Link>
            {mode === "file" ? " — open on purpose, no login yet." : ". Owners sign in to edit."}
          </p>
          {others.length > 0 ? (
            <p>
              Other menus:{" "}
              {others.map((restaurant, index) => (
                <span key={restaurant.slug}>
                  {index > 0 ? ", " : null}
                  <Link href={`/menu/${restaurant.slug}`} className="underline decoration-cream/30 underline-offset-4">
                    {restaurant.name}
                  </Link>
                </span>
              ))}
            </p>
          ) : null}
        </footer>
      </article>
    </div>
  );
}

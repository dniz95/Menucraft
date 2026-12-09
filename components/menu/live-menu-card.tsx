"use client";

import Link from "next/link";

import { DishRow } from "@/components/menu/dish-row";
import { useLiveMenu } from "@/components/menu/use-live-menu";
import type { PublicMenu } from "@/lib/types";

export function LiveMenuCard({ initial }: { initial: PublicMenu }) {
  const query = `restaurant=${encodeURIComponent(initial.restaurant.slug)}`;
  const { menu, connection, pulse } = useLiveMenu(
    initial,
    `/api/menu/events?${query}`,
    `/api/menu?${query}`,
  );
  const featured =
    menu.categories.find((category) => category.id === "cat-hearth") ?? menu.categories[0];

  return (
    <div className="rounded-[2rem] bg-sage p-3 text-cream shadow-[0_30px_70px_-36px_rgba(28,23,20,0.55)] sm:p-4">
      <div className="flex items-center justify-between px-3 py-2 text-xs uppercase tracking-[0.16em] text-cream/70">
        <span>Live guest menu</span>
        <span className="inline-flex items-center gap-2 normal-case tracking-normal">
          <span
            className={`h-1.5 w-1.5 rounded-full ${connection === "live" ? "bg-emerald-300" : "bg-copper"}`}
          />
          {pulse ? "Updated" : connection === "live" ? "Live" : "Connecting"}
        </span>
      </div>
      <div className="rounded-[1.5rem] bg-cream px-3 py-5 text-ink sm:px-5">
        {menu.restaurant.neighborhood ? (
          <p className="px-3 text-xs font-medium uppercase tracking-[0.16em] text-ink-soft">
            {menu.restaurant.neighborhood}
          </p>
        ) : null}
        <p className="mt-1 px-3 font-display text-3xl tracking-tight">{menu.restaurant.name}</p>
        {featured ? (
          <>
            <h2 className="mt-5 px-3 font-display text-xl text-sage">{featured.name}</h2>
            <div className="mt-2">
              {featured.items.slice(0, 5).map((item) => (
                <DishRow key={item.id} item={item} />
              ))}
            </div>
          </>
        ) : (
          <p className="mt-6 px-3 text-sm text-ink-soft">The guest menu is empty.</p>
        )}
        <div className="mt-4 px-3">
          <Link
            href={`/menu/${menu.restaurant.slug}`}
            className="text-sm font-medium text-copper-dark underline decoration-copper/40 underline-offset-4"
          >
            Open the full menu
          </Link>
        </div>
      </div>
    </div>
  );
}

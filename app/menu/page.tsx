import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { PublicMenuView } from "@/components/menu/public-menu";
import { loadGuestMenu } from "@/lib/guest-menu";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata(): Promise<Metadata> {
  const loaded = await loadGuestMenu();
  if (!loaded) {
    return { title: "Guest menu", description: "No public menu yet." };
  }
  return {
    title: loaded.menu.restaurant.name,
    description: loaded.menu.restaurant.tagline,
  };
}

export default async function MenuPage() {
  const loaded = await loadGuestMenu();
  if (!loaded) {
    return (
      <main id="content" className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5">
        <Logo />
        <h1 className="mt-8 font-display text-5xl tracking-tight">No public menu yet.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-soft">
          When an owner creates a restaurant, the guest page for it will show up here.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
        >
          Owner dashboard
        </Link>
      </main>
    );
  }

  return (
    <main id="content">
      <PublicMenuView initial={loaded.menu} mode={loaded.mode} others={loaded.others} />
    </main>
  );
}

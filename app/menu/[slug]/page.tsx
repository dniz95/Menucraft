import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicMenuView } from "@/components/menu/public-menu";
import { loadGuestMenu } from "@/lib/guest-menu";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadGuestMenu(slug);
  if (!loaded) return { title: "Guest menu" };
  return {
    title: loaded.menu.restaurant.name,
    description: loaded.menu.restaurant.tagline,
  };
}

export default async function MenuSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadGuestMenu(slug);
  if (!loaded) notFound();

  return (
    <main id="content">
      <PublicMenuView initial={loaded.menu} mode={loaded.mode} others={loaded.others} />
    </main>
  );
}

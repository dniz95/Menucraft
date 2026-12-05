import type { Metadata } from "next";

import { PublicMenuView } from "@/components/menu/public-menu";
import { toPublicMenu } from "@/lib/public-menu";
import { getMenuRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata(): Promise<Metadata> {
  const menu = await getMenuRepository().getMenu();
  return {
    title: menu.restaurant.name,
    description: menu.restaurant.tagline,
  };
}

export default async function MenuPage() {
  const menu = toPublicMenu(await getMenuRepository().getMenu());
  return (
    <main id="content">
      <PublicMenuView initial={menu} />
    </main>
  );
}

import type { Metadata } from "next";

import { DashboardApp } from "@/components/dashboard/dashboard-app";
import { getMenuRepository } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Owner dashboard",
  description: "Edit the sample menu. The guest page updates live.",
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function DashboardPage() {
  const menu = await getMenuRepository().getMenu();
  return (
    <main id="content">
      <DashboardApp initial={menu} />
    </main>
  );
}

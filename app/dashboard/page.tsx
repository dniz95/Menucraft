import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardApp } from "@/components/dashboard/dashboard-app";
import { NoRestaurant } from "@/components/dashboard/no-restaurant";
import { getMenuRepository } from "@/lib/repository";
import { getAuthUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Owner dashboard",
  description: "Edit the menu. The guest page updates live.",
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function DashboardPage() {
  const repository = getMenuRepository();
  const user = repository.kind === "supabase" ? await getAuthUser() : null;
  if (repository.kind === "supabase" && !user) redirect("/login?next=/dashboard");

  const restaurants = await repository.listRestaurants();
  const menu = await repository.getMenu();

  if (!menu) {
    return <NoRestaurant email={user?.email ?? null} />;
  }

  return (
    <main id="content">
      <DashboardApp
        initial={menu}
        account={{
          mode: repository.kind,
          email: user?.email ?? null,
          restaurants,
        }}
      />
    </main>
  );
}

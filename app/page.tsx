import { HomePage } from "@/components/landing/home-page";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { loadGuestMenu } from "@/lib/guest-menu";
import { getMenuRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Page() {
  const loaded = await loadGuestMenu();
  const mode = loaded?.mode ?? getMenuRepository().kind;

  return (
    <>
      <SiteHeader />
      <main id="content">
        <HomePage menu={loaded?.menu ?? null} mode={mode} />
      </main>
      <SiteFooter />
    </>
  );
}

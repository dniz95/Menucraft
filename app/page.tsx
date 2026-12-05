import { HomePage } from "@/components/landing/home-page";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { toPublicMenu } from "@/lib/public-menu";
import { getMenuRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Page() {
  const menu = toPublicMenu(await getMenuRepository().getMenu());

  return (
    <>
      <SiteHeader />
      <main id="content">
        <HomePage menu={menu} />
      </main>
      <SiteFooter />
    </>
  );
}

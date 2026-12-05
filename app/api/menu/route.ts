import { NextResponse } from "next/server";

import { getMenuRepository } from "@/lib/repository";
import { toPublicMenu } from "@/lib/public-menu";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const editor = new URL(request.url).searchParams.get("scope") === "editor";

  try {
    const menu = await getMenuRepository().getMenu();
    return NextResponse.json(editor ? menu : toPublicMenu(menu), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ message: "Menu unavailable." }, { status: 500 });
  }
}

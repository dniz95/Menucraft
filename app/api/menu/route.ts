import { NextResponse } from "next/server";

import { menuErrorMessage, resolveRequestedMenu } from "@/lib/menu-request";
import { toPublicMenu } from "@/lib/public-menu";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const resolved = await resolveRequestedMenu(request);
    if (!resolved.ok) {
      return NextResponse.json({ message: resolved.message }, { status: resolved.status });
    }
    return NextResponse.json(resolved.editor ? resolved.menu : toPublicMenu(resolved.menu), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return NextResponse.json({ message: menuErrorMessage(error) }, { status: 500 });
  }
}

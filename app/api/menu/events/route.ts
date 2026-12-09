import { NextResponse } from "next/server";

import { subscribeToMenu } from "@/lib/live-bus";
import { menuErrorMessage, resolveRequestedMenu } from "@/lib/menu-request";
import { toPublicMenu } from "@/lib/public-menu";
import type { Menu, PublicMenu } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const resolved = await resolveRequestedMenu(request);
    if (!resolved.ok) {
      return NextResponse.json({ message: resolved.message }, { status: resolved.status });
    }
    return menuEventStream(resolved.menu, resolved.editor);
  } catch (error) {
    return NextResponse.json({ message: menuErrorMessage(error) }, { status: 500 });
  }
}

function menuEventStream(initial: Menu, editor: boolean) {
  const restaurantId = initial.restaurant.id;
  const encoder = new TextEncoder();
  let closed = false;
  let unsubscribe = () => {};
  let keepalive: ReturnType<typeof setInterval> | undefined;
  let lastRevision = -1;

  const stream = new ReadableStream({
    start(controller) {
      const send = (menu: Menu) => {
        if (closed || menu.restaurant.id !== restaurantId || menu.revision <= lastRevision) return;
        lastRevision = menu.revision;
        const payload: Menu | PublicMenu = editor ? menu : toPublicMenu(menu);
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          closed = true;
        }
      };

      unsubscribe = subscribeToMenu(send);
      send(initial);

      keepalive = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`: ping\n\n`));
        } catch {
          closed = true;
        }
      }, 15000);
    },
    cancel() {
      closed = true;
      unsubscribe();
      if (keepalive) clearInterval(keepalive);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

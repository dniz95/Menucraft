import { subscribeToMenu } from "@/lib/live-bus";
import { toPublicMenu } from "@/lib/public-menu";
import { getMenuRepository } from "@/lib/repository";
import type { Menu, PublicMenu } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const editor = new URL(request.url).searchParams.get("scope") === "editor";
  const repository = getMenuRepository();
  const encoder = new TextEncoder();

  let closed = false;
  let unsubscribe = () => {};
  let keepalive: ReturnType<typeof setInterval> | undefined;
  let lastRevision = -1;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (menu: Menu) => {
        if (closed || menu.revision <= lastRevision) return;
        lastRevision = menu.revision;
        const payload: Menu | PublicMenu = editor ? menu : toPublicMenu(menu);
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          closed = true;
        }
      };

      unsubscribe = subscribeToMenu(send);

      try {
        send(await repository.getMenu());
      } catch {
        closed = true;
        unsubscribe();
        try {
          controller.close();
        } catch {
          // The stream is already closed.
        }
        return;
      }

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

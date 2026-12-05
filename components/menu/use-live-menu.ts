"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Revisioned = { revision: number };

/**
 * Keeps a menu in sync with the server. Server-sent events deliver the
 * change immediately; a short poll covers a dropped connection. Both can
 * later be replaced by a Supabase Realtime subscription.
 */
export function useLiveMenu<T extends Revisioned>(
  initial: T,
  eventsUrl: string,
  snapshotUrl: string,
) {
  const [menu, setMenu] = useState(initial);
  const [connection, setConnection] = useState<"live" | "connecting">("connecting");
  const [pulse, setPulse] = useState(false);
  const revision = useRef(initial.revision);

  const push = useCallback((next: T) => {
    if (next.revision === revision.current) return;
    revision.current = next.revision;
    setMenu(next);
    setPulse(true);
  }, []);

  useEffect(() => {
    if (!pulse) return;
    const timeout = window.setTimeout(() => setPulse(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [pulse]);

  useEffect(() => {
    let stopped = false;
    const source = new EventSource(eventsUrl);

    source.onopen = () => {
      if (!stopped) setConnection("live");
    };

    source.onmessage = (event) => {
      try {
        push(JSON.parse(event.data) as T);
        if (!stopped) setConnection("live");
      } catch {
        // Keep the menu we already have.
      }
    };

    source.onerror = () => {
      if (!stopped) setConnection("connecting");
    };

    const poll = window.setInterval(() => {
      void (async () => {
        try {
          const response = await fetch(snapshotUrl, { cache: "no-store" });
          if (!response.ok) return;
          push((await response.json()) as T);
        } catch {
          // The event stream remains the fast path.
        }
      })();
    }, 2000);

    return () => {
      stopped = true;
      source.close();
      window.clearInterval(poll);
    };
  }, [eventsUrl, snapshotUrl, push]);

  return { menu, connection, pulse, push };
}

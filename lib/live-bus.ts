import "server-only";

import type { Menu } from "./types";

type Listener = (menu: Menu) => void;

type MenuForgeGlobal = typeof globalThis & {
  __menuforgeListeners?: Set<Listener>;
  __menuforgeWrite?: Promise<unknown>;
};

function forgeGlobal(): MenuForgeGlobal {
  return globalThis as MenuForgeGlobal;
}

/**
 * Process-wide pub/sub. Next bundles server actions and route handlers
 * separately, so a module-level Set would not be shared. globalThis is.
 * A Supabase Realtime channel can replace publish/subscribe later.
 */
export function publishMenu(menu: Menu): void {
  const listeners = forgeGlobal().__menuforgeListeners;
  if (!listeners) return;
  for (const listener of listeners) listener(menu);
}

export function subscribeToMenu(listener: Listener): () => void {
  const globals = forgeGlobal();
  if (!globals.__menuforgeListeners) globals.__menuforgeListeners = new Set();
  globals.__menuforgeListeners.add(listener);
  return () => {
    globals.__menuforgeListeners?.delete(listener);
  };
}

/** Serializes read-modify-write so two dashboard saves cannot pass each other. */
export function enqueueMenuWrite<T>(task: () => Promise<T>): Promise<T> {
  const globals = forgeGlobal();
  const previous = globals.__menuforgeWrite ?? Promise.resolve();
  const run = previous.catch(() => undefined).then(task);
  globals.__menuforgeWrite = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

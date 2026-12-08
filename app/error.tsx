"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="content" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5">
      <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">MenuForge</p>
      <h1 className="mt-4 font-display text-5xl tracking-tight">The menu could not be loaded.</h1>
      <p className="mt-4 text-ink-soft">
        The menu store could not be read. If this app is still on the JSON file, delete
        data/menu.runtime.json and reload so the sample menu can be recreated. If Supabase is
        configured, check the env vars and that the SQL migration has been run.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
      >
        Try again
      </button>
    </main>
  );
}

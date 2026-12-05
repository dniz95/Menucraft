import Link from "next/link";

import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5">
      <Logo />
      <h1 className="mt-8 font-display text-5xl tracking-tight">That page is off the menu.</h1>
      <p className="mt-4 text-ink-soft">The link does not match anything in this demo.</p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
        >
          Home
        </Link>
        <Link
          href="/menu"
          className="rounded-full border border-line bg-cream px-5 py-2.5 text-sm font-medium"
        >
          Guest menu
        </Link>
      </div>
    </main>
  );
}

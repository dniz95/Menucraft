import Link from "next/link";

import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">
            MenuForge is an early-stage menu for independent restaurants, cafes, and food trucks.
            This repository is the first public version. Menucraft is the project name.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-ink-soft sm:items-end">
          <div className="flex gap-4">
            <Link href="/menu" className="hover:text-ink">
              Guest menu
            </Link>
            <Link href="/dashboard" className="hover:text-ink">
              Owner demo
            </Link>
          </div>
          <p>MIT License · 2026</p>
        </div>
      </div>
    </footer>
  );
}

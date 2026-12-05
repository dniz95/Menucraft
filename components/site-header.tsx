import Link from "next/link";

import { Logo } from "@/components/logo";

const links = [
  { href: "/#problem", label: "Problem" },
  { href: "/#product", label: "Product" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/#pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-ink-soft md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/menu"
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink sm:inline"
          >
            Guest menu
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream hover:bg-sage"
          >
            Owner demo
          </Link>
        </div>
      </div>
      <nav
        className="flex gap-4 overflow-x-auto border-t border-line/80 px-5 py-2 text-sm text-ink-soft md:hidden"
        aria-label="Sections"
      >
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 hover:text-ink">
            {link.label}
          </Link>
        ))}
        <Link href="/menu" className="shrink-0 hover:text-ink">
          Guest menu
        </Link>
      </nav>
    </header>
  );
}

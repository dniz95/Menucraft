import Link from "next/link";

export function Mark({
  ink = "#1c1714",
  paper = "#f4efe7",
  className = "h-8 w-8",
}: {
  ink?: string;
  paper?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill={ink} />
      <path
        d="M9 11.5h14M9 16h14M9 20.5h9"
        stroke={paper}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ tone = "ink" }: { tone?: "ink" | "cream" }) {
  const cream = tone === "cream";
  return (
    <Link href="/" className="inline-flex items-center gap-2.5">
      <Mark ink={cream ? "#f4efe7" : "#1e3b32"} paper={cream ? "#1e3b32" : "#f4efe7"} />
      <span
        className={`font-display text-[1.35rem] leading-none tracking-tight ${cream ? "text-cream" : "text-ink"}`}
      >
        MenuForge
        <span className="ml-1 align-super font-sans text-[0.62rem] font-semibold tracking-[0.14em] text-copper">
          AI
        </span>
      </span>
    </Link>
  );
}

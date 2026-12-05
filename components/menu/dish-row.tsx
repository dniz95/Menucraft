import { cx } from "@/lib/cx";
import { formatPrice } from "@/lib/money";
import type { PublicItem } from "@/lib/types";

export function DishRow({
  item,
  highlight = false,
}: {
  item: PublicItem;
  highlight?: boolean;
}) {
  return (
    <article
      data-testid={`dish-${item.id}`}
      className={cx(
        "rounded-2xl px-3 py-3 sm:px-4",
        highlight && "bg-copper/10 ring-1 ring-copper/40",
        !item.available && "opacity-80",
      )}
    >
      <div className="flex items-baseline gap-3">
        <h3 className="font-display text-2xl tracking-tight sm:text-[1.7rem]">{item.name}</h3>
        {!item.available ? (
          <span className="rounded-full bg-sold/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sold">
            Sold out
          </span>
        ) : null}
        <span className="hidden min-w-6 flex-1 border-b border-dotted border-line sm:block" />
        <p
          data-testid={`price-${item.id}`}
          className={cx(
            "ml-auto font-medium tabular-nums sm:ml-0",
            !item.available && "text-ink-soft line-through",
          )}
        >
          {formatPrice(item.priceCents)}
        </p>
      </div>
      {item.description ? (
        <p className="mt-1 max-w-xl text-sm leading-6 text-ink-soft">{item.description}</p>
      ) : null}
    </article>
  );
}

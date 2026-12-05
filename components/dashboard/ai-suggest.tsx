"use client";

import { useEffect, useState } from "react";

import { centsToDollarInput, dollarsToCents, formatPrice } from "@/lib/money";

type Suggestion =
  | { kind: "description"; description: string }
  | { kind: "price"; priceCents: number; reason: string };

type SuggestResponse =
  | ({ ok: true } & Suggestion)
  | { ok: false; code: "missing_key" | "error"; message: string };

export function AiSuggest({
  name,
  description,
  price,
  categoryName,
  onDescription,
  onPrice,
}: {
  name: string;
  description: string;
  price: string;
  categoryName: string;
  onDescription: (value: string) => void;
  onPrice: (cents: number) => void;
}) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [pending, setPending] = useState<"description" | "price" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"note" | "error">("note");
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/ai/suggest", { cache: "no-store" });
        const data = (await response.json()) as { configured?: boolean };
        if (!cancelled) setConfigured(Boolean(data.configured));
      } catch {
        if (!cancelled) setConfigured(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function ask(kind: "description" | "price") {
    setMessage(null);
    setSuggestion(null);

    if (!name.trim()) {
      setMessageTone("error");
      setMessage("Add a dish name before asking Grok.");
      return;
    }

    const priceCents = dollarsToCents(price);
    if (kind === "price" && priceCents === null) {
      setMessageTone("error");
      setMessage("Enter a current price first, like 24 or 24.00.");
      return;
    }

    setPending(kind);
    try {
      const response = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name,
          description,
          categoryName,
          priceCents,
        }),
      });
      const data = (await response.json()) as SuggestResponse;
      if (!data.ok) {
        setMessageTone(data.code === "missing_key" ? "note" : "error");
        setMessage(data.message);
        if (data.code === "missing_key") setConfigured(false);
        return;
      }
      setSuggestion(
        data.kind === "description"
          ? { kind: "description", description: data.description }
          : { kind: "price", priceCents: data.priceCents, reason: data.reason },
      );
    } catch {
      setMessageTone("error");
      setMessage("The suggestion request did not finish. Try again.");
    } finally {
      setPending(null);
    }
  }

  const missingKey = configured === false;

  return (
    <section className="rounded-2xl bg-sage-soft p-4" aria-label="Grok suggestions">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-xl tracking-tight text-sage">Grok suggestions</h3>
        <p className="text-xs text-sage/80">Apply, then save</p>
      </div>
      <p className="mt-1 text-sm leading-6 text-sage/90">
        Ask for a description or a price. Nothing is published until you save the dish.
      </p>

      {missingKey ? (
        <p
          data-testid="ai-key-message"
          className="mt-3 rounded-xl bg-cream px-3 py-3 text-sm leading-6 text-ink"
        >
          Add your <span className="font-semibold">XAI_API_KEY</span> to .env.local to turn on
          Grok suggestions. Copy .env.example, create a key at console.x.ai, and restart the
          server. The menu works without it.
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={missingKey || pending !== null}
          onClick={() => void ask("description")}
          className="rounded-full bg-sage px-3 py-2 text-sm font-medium text-cream disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending === "description" ? "Asking Grok…" : "Suggest a description"}
        </button>
        <button
          type="button"
          disabled={missingKey || pending !== null}
          onClick={() => void ask("price")}
          className="rounded-full border border-sage/20 bg-cream px-3 py-2 text-sm font-medium text-sage disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending === "price" ? "Asking Grok…" : "Suggest a price"}
        </button>
      </div>

      {message ? (
        <p
          role={messageTone === "error" ? "alert" : "status"}
          className={`mt-3 text-sm leading-6 ${messageTone === "error" ? "text-sold" : "text-ink"}`}
        >
          {message}
        </p>
      ) : null}

      {suggestion?.kind === "description" ? (
        <div className="mt-3 rounded-xl bg-cream p-3">
          <p className="text-sm leading-6">{suggestion.description}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => onDescription(suggestion.description)}
              className="rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-cream"
            >
              Use this description
            </button>
            <button
              type="button"
              onClick={() => setSuggestion(null)}
              className="rounded-full px-3 py-1.5 text-sm text-ink-soft"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      {suggestion?.kind === "price" ? (
        <div className="mt-3 rounded-xl bg-cream p-3">
          <p className="font-medium tabular-nums">{formatPrice(suggestion.priceCents)}</p>
          {suggestion.reason ? (
            <p className="mt-1 text-sm leading-6 text-ink-soft">{suggestion.reason}</p>
          ) : null}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => onPrice(suggestion.priceCents)}
              className="rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-cream"
            >
              Use {centsToDollarInput(suggestion.priceCents)}
            </button>
            <button
              type="button"
              onClick={() => setSuggestion(null)}
              className="rounded-full px-3 py-1.5 text-sm text-ink-soft"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

"use client";

import type { DeckBuildResult } from "@/lib/types";
import { BUDGET_RANGES } from "@/lib/types";
import { isWithinBudget } from "@/lib/pricing";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export function DeckView({ deckId }: { deckId: string }) {
  const [deck, setDeck] = useState<DeckBuildResult | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(`deck:${deckId}`);
    if (raw) setDeck(JSON.parse(raw) as DeckBuildResult);
  }, [deckId]);

  if (!deck) {
    return (
      <p className="text-[var(--muted)]">
        Deck not found.{" "}
        <Link href="/build" className="text-[var(--accent)]">
          Build a new deck
        </Link>
      </p>
    );
  }

  const inBudget = isWithinBudget(deck.totalPrice, deck.budgetTier);
  const grouped = {
    Pokémon: deck.slots.filter((s) => s.card.supertype === "Pokémon"),
    Trainer: deck.slots.filter((s) => s.card.supertype === "Trainer"),
    Energy: deck.slots.filter((s) => s.card.supertype === "Energy"),
  };

  const totalCards = deck.slots.reduce((s, x) => s + x.count, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h1 className="text-2xl font-bold">Your deck</h1>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <span>
            Total:{" "}
            <strong className="text-[var(--accent)]">
              ${deck.totalPrice.toFixed(2)}
            </strong>
          </span>
          <span>
            Target: {BUDGET_RANGES[deck.budgetTier].label}
            {!inBudget && (
              <span className="ml-1 text-[var(--danger)]">(outside band)</span>
            )}
          </span>
          <span>{totalCards} cards</span>
          <span className="capitalize">{deck.format}</span>
        </div>
        {deck.validation.valid ? (
          <p className="mt-2 text-sm text-[var(--success)]">
            Passes deck construction rules
          </p>
        ) : (
          <ul className="mt-2 text-sm text-[var(--danger)]">
            {deck.validation.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
      </div>

      {Object.entries(grouped).map(([group, slots]) =>
        slots.length === 0 ? null : (
          <section
            key={group}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <h2 className="mb-3 font-semibold">{group}</h2>
            <ul className="space-y-2">
              {slots.map((s) => (
                <li
                  key={`${s.card.id}-${s.variant}`}
                  className="flex items-center gap-3 border-b border-[var(--border)] pb-2 last:border-0"
                >
                  {s.card.images?.small && (
                    <Image
                      src={s.card.images.small}
                      alt=""
                      width={44}
                      height={62}
                      className="rounded"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">
                      {s.count}× {s.card.name}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {s.card.set?.name} · {s.card.rarity ?? "—"} ·{" "}
                      {s.variant}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div>${s.unitPrice.toFixed(2)} ea</div>
                    <div className="text-[var(--muted)]">
                      ${(s.unitPrice * s.count).toFixed(2)}
                    </div>
                    {s.card.tcgplayer?.url && (
                      <a
                        href={s.card.tcgplayer.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block text-xs text-[var(--accent)]"
                      >
                        TCGplayer →
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      )}

      <div className="flex gap-3">
        <Link
          href="/build"
          className="rounded-lg border border-[var(--border)] px-4 py-2"
        >
          Build another
        </Link>
        <button
          type="button"
          onClick={() => {
            const text = deck.slots
              .map(
                (s) =>
                  `${s.count} ${s.card.name} (${s.card.set?.name})`
              )
              .join("\n");
            void navigator.clipboard.writeText(text);
          }}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-black"
        >
          Copy list
        </button>
      </div>
    </div>
  );
}

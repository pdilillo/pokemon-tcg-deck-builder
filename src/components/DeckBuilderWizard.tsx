"use client";

import type {
  BudgetTier,
  DeckBuildResult,
  GameFormat,
  PokemonCard,
  PokemonType,
  Strategy,
} from "@/lib/types";
import { BUDGET_RANGES } from "@/lib/types";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const TYPES: PokemonType[] = [
  "Fire",
  "Water",
  "Grass",
  "Lightning",
  "Psychic",
  "Fighting",
  "Darkness",
  "Metal",
  "Dragon",
  "Colorless",
];

const STRATEGIES: { id: Strategy; label: string }[] = [
  { id: "aggressive", label: "Aggressive" },
  { id: "control", label: "Control" },
  { id: "mill", label: "Mill" },
  { id: "one_prizers", label: "One-prizers" },
  { id: "combo", label: "Combo" },
  { id: "spread", label: "Spread" },
];

const STEPS = ["Format", "Types", "Strategy", "Cards", "Budget", "Build"];

export function DeckBuilderWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [format, setFormat] = useState<GameFormat>("standard");
  const [types, setTypes] = useState<PokemonType[]>(["Fire"]);
  const [strategies, setStrategies] = useState<Strategy[]>(["aggressive"]);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("medium");
  const [pinned, setPinned] = useState<PokemonCard[]>([]);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<PokemonCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleType = (t: PokemonType) => {
    setTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const toggleStrategy = (s: Strategy) => {
    setStrategies((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const searchCards = useCallback(
    async (q: string) => {
      if (q.length < 2) {
        setSearchResults([]);
        return;
      }
      const res = await fetch(
        `/api/cards/search?q=${encodeURIComponent(q)}&format=${format}`
      );
      const json = await res.json();
      setSearchResults(json.data ?? []);
    },
    [format]
  );

  const addPinned = (card: PokemonCard) => {
    if (pinned.some((p) => p.id === card.id)) return;
    setPinned((p) => [...p, card]);
    setSearch("");
    setSearchResults([]);
  };

  const removePinned = (id: string) => {
    setPinned((p) => p.filter((c) => c.id !== id));
  };

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/decks/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format,
          types,
          strategies,
          budgetTier,
          pinnedCardIds: pinned.map((c) => c.id),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Build failed");
      sessionStorage.setItem(`deck:${json.id}`, JSON.stringify(json));
      router.push(`/deck/${json.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Build failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              i === step
                ? "bg-[var(--accent)] text-black"
                : "bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        {step === 0 && (
          <Step title="Competitive format">
            <div className="flex flex-wrap gap-3">
              {(
                [
                  ["standard", "Standard"],
                  ["expanded", "Expanded"],
                  ["casual", "Casual"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFormat(id)}
                  className={`rounded-lg border px-4 py-2 ${
                    format === id
                      ? "border-[var(--accent)] bg-[var(--accent)]/20"
                      : "border-[var(--border)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Step>
        )}

        {step === 1 && (
          <Step title="Energy types (pick one or more)">
            <div className="flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleType(t)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${
                    types.includes(t)
                      ? "border-[var(--accent)] bg-[var(--accent)]/20"
                      : "border-[var(--border)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            {types.length === 0 && (
              <p className="mt-2 text-sm text-[var(--danger)]">
                Select at least one type.
              </p>
            )}
          </Step>
        )}

        {step === 2 && (
          <Step title="Strategy">
            <div className="flex flex-wrap gap-2">
              {STRATEGIES.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleStrategy(id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${
                    strategies.includes(id)
                      ? "border-[var(--accent)] bg-[var(--accent)]/20"
                      : "border-[var(--border)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Step>
        )}

        {step === 3 && (
          <Step title="Suggested cards (optional)">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                void searchCards(e.target.value);
              }}
              placeholder="Search card name..."
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2"
            />
            {searchResults.length > 0 && (
              <ul className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-[var(--border)]">
                {searchResults.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => addPinned(c)}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-[var(--bg)]"
                    >
                      {c.images?.small && (
                        <Image
                          src={c.images.small}
                          alt=""
                          width={36}
                          height={50}
                          className="rounded"
                        />
                      )}
                      <span>
                        {c.name}{" "}
                        <span className="text-[var(--muted)]">
                          {c.set?.name}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {pinned.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {pinned.map((c) => (
                  <span
                    key={c.id}
                    className="flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-sm"
                  >
                    {c.name}
                    <button
                      type="button"
                      onClick={() => removePinned(c.id)}
                      className="text-[var(--danger)]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Step>
        )}

        {step === 4 && (
          <Step title="Budget tier">
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                Object.entries(BUDGET_RANGES) as [
                  BudgetTier,
                  (typeof BUDGET_RANGES)[BudgetTier],
                ][]
              ).map(([tier, range]) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setBudgetTier(tier)}
                  className={`rounded-xl border p-4 text-left ${
                    budgetTier === tier
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)]"
                  }`}
                >
                  <div className="font-semibold capitalize">{tier}</div>
                  <div className="text-sm text-[var(--muted)]">
                    {range.label} total
                  </div>
                </button>
              ))}
            </div>
          </Step>
        )}

        {step === 5 && (
          <Step title="Review & generate">
            <ul className="space-y-1 text-sm text-[var(--muted)]">
              <li>Format: {format}</li>
              <li>Types: {types.join(", ") || "—"}</li>
              <li>Strategy: {strategies.join(", ")}</li>
              <li>Budget: {BUDGET_RANGES[budgetTier].label}</li>
              <li>Suggested cards: {pinned.length}</li>
            </ul>
            {error && (
              <p className="mt-3 text-sm text-[var(--danger)]">{error}</p>
            )}
            <button
              type="button"
              disabled={loading || types.length === 0}
              onClick={() => void generate()}
              className="mt-4 rounded-lg bg-[var(--accent)] px-6 py-3 font-semibold text-black disabled:opacity-50"
            >
              {loading ? "Building deck…" : "Generate deck"}
            </button>
          </Step>
        )}
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => s - 1)}
          className="rounded-lg border border-[var(--border)] px-4 py-2 disabled:opacity-40"
        >
          Back
        </button>
        {step < 5 && (
          <button
            type="button"
            disabled={step === 1 && types.length === 0}
            onClick={() => setStep((s) => s + 1)}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-black disabled:opacity-40"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}

function Step({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

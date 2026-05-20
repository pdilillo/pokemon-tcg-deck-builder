import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
        <h1 className="text-3xl font-bold text-[var(--accent)]">
          Build a playable 60-card deck
        </h1>
        <p className="mt-3 max-w-xl text-[var(--muted)]">
          Answer a short questionnaire about types, strategy, and budget. We
          pull live card data and TCGplayer prices to assemble a rules-valid
          deck.
        </p>
        <Link
          href="/build"
          className="mt-6 inline-block rounded-lg bg-[var(--accent)] px-6 py-3 font-semibold text-black hover:bg-[var(--accent-dim)]"
        >
          Start building
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Live card data",
            text: "Attacks, types, legality, and evolution from the Pokémon TCG API.",
          },
          {
            title: "TCGplayer pricing",
            text: "Market prices per printing with deck cost totals by budget tier.",
          },
          {
            title: "Rules validation",
            text: "60 cards, 4-of rule, Basic Energy unlimited, format legality.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <h2 className="font-semibold">{f.title}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{f.text}</p>
          </div>
        ))}
      </section>

      <p className="text-sm text-[var(--muted)]">
        Budget tiers: Low $1–$20 · Medium $25–$40 · High $45+
      </p>
    </div>
  );
}

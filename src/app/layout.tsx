import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pokémon TCG Deck Builder",
  description: "Build legal 60-card Pokémon TCG decks with TCGplayer pricing",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <header className="border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold text-[var(--accent)]">
              PokéDeck Builder
            </Link>
            <nav className="flex gap-4 text-sm text-[var(--muted)]">
              <Link href="/" className="hover:text-[var(--text)]">
                Home
              </Link>
              <Link href="/build" className="hover:text-[var(--text)]">
                Build
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-4xl px-4 pb-8 text-center text-xs text-[var(--muted)]">
          This product uses TCGplayer data but is not endorsed or certified by
          TCGplayer.
        </footer>
      </body>
    </html>
  );
}

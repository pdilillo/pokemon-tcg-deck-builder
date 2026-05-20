import type { DeckSlot, GameFormat, PokemonCard } from "../types";

const STANDARD_REGULATION_MARKS = ["G", "H", "I"];

export function isBasicEnergy(card: PokemonCard): boolean {
  return (
    card.supertype === "Energy" &&
    (card.subtypes?.includes("Basic") ?? false)
  );
}

export function copyLimit(card: PokemonCard): number {
  if (isBasicEnergy(card)) return 60;
  return 4;
}

export function isLegalInFormat(
  card: PokemonCard,
  format: GameFormat
): boolean {
  if (format === "casual") return true;
  const leg = card.legalities?.[format];
  return leg === "Legal";
}

export function passesStandardRegulation(card: PokemonCard): boolean {
  if (!card.regulationMark) return false;
  return STANDARD_REGULATION_MARKS.includes(card.regulationMark);
}

export function isAceSpec(card: PokemonCard): boolean {
  return card.subtypes?.includes("ACE SPEC") ?? false;
}

export function isPrismStar(card: PokemonCard): boolean {
  return card.subtypes?.includes("Prism Star") ?? false;
}

export function isRadiant(card: PokemonCard): boolean {
  return card.subtypes?.includes("Radiant") ?? false;
}

export function isBasicPokemon(card: PokemonCard): boolean {
  return (
    card.supertype === "Pokémon" &&
    (card.subtypes?.includes("Basic") ?? false)
  );
}

export function countByName(slots: DeckSlot[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of slots) {
    m.set(s.card.name, (m.get(s.card.name) ?? 0) + s.count);
  }
  return m;
}

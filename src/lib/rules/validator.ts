import type { DeckSlot, GameFormat } from "../types";
import {
  copyLimit,
  countByName,
  isAceSpec,
  isBasicPokemon,
  isLegalInFormat,
  isPrismStar,
  isRadiant,
  passesStandardRegulation,
} from "./deckRules";

export function validateDeck(
  slots: DeckSlot[],
  format: GameFormat
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const total = slots.reduce((s, x) => s + x.count, 0);

  if (total !== 60) {
    errors.push(`Deck must have exactly 60 cards (has ${total}).`);
  }

  const byName = countByName(slots);
  for (const [name, count] of byName) {
    const sample = slots.find((s) => s.card.name === name)!.card;
    const limit = copyLimit(sample);
    if (count > limit) {
      errors.push(`Too many copies of "${name}" (${count}, max ${limit}).`);
    }
  }

  let aceSpec = 0;
  const prismNames = new Set<string>();
  let radiant = 0;

  for (const s of slots) {
    if (!isLegalInFormat(s.card, format)) {
      errors.push(`"${s.card.name}" is not legal in ${format}.`);
    }
    if (format === "standard" && !passesStandardRegulation(s.card)) {
      if (s.card.supertype !== "Energy" || !s.card.subtypes?.includes("Basic")) {
        errors.push(
          `"${s.card.name}" lacks a current Standard regulation mark.`
        );
      }
    }
    if (isAceSpec(s.card)) aceSpec += s.count;
    if (isPrismStar(s.card)) prismNames.add(s.card.name);
    if (isRadiant(s.card)) radiant += s.count;
  }

  if (aceSpec > 1) errors.push("Deck may include at most 1 ACE SPEC card.");
  if (prismNames.size > 1) {
    errors.push("Deck may include at most 1 Prism Star card name.");
  }
  for (const name of prismNames) {
    const c = byName.get(name) ?? 0;
    if (c > 1) errors.push(`Prism Star "${name}" limited to 1 copy.`);
  }
  if (radiant > 1) errors.push("Deck may include at most 1 Radiant Pokémon.");

  const hasBasic = slots.some(
    (s) => isBasicPokemon(s.card) && s.count > 0
  );
  if (!hasBasic) {
    errors.push("Deck must include at least one Basic Pokémon.");
  }

  return { valid: errors.length === 0, errors };
}

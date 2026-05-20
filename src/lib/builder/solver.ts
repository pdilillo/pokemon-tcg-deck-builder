import {
  findCardByName,
  getCardsByIds,
  searchEnergy,
  searchPokemonByTypes,
  searchTrainers,
} from "../api/pokemonTcg";
import { deckTotal, isWithinBudget, pickVariant } from "../pricing";
import { copyLimit, isBasicEnergy } from "../rules/deckRules";
import { validateDeck } from "../rules/validator";
import type {
  BudgetTier,
  DeckBuildRequest,
  DeckBuildResult,
  DeckSlot,
  PokemonCard,
  Strategy,
} from "../types";
import { BUDGET_RANGES } from "../types";
import { STAPLE_TRAINERS, STRATEGY_TRAINER_BIAS } from "./staples";

function addToSlots(
  slots: DeckSlot[],
  card: PokemonCard,
  count: number,
  tier: BudgetTier
): DeckSlot[] {
  const limit = copyLimit(card);
  const existing = slots.find((s) => s.card.id === card.id);
  const current = existing?.count ?? 0;
  const add = Math.min(count, limit - current);
  if (add <= 0) return slots;

  const { variant, unitPrice } = pickVariant(card, tier);

  if (existing) {
    return slots.map((s) =>
      s.card.id === card.id ? { ...s, count: s.count + add } : s
    );
  }
  return [...slots, { card, count: add, variant, unitPrice }];
}

function totalCards(slots: DeckSlot[]): number {
  return slots.reduce((s, x) => s + x.count, 0);
}

function scorePokemon(card: PokemonCard, types: string[]): number {
  let score = 0;
  if (card.types?.some((t) => types.includes(t))) score += 3;
  if (card.subtypes?.includes("Basic")) score += 2;
  if (card.subtypes?.includes("Stage 1")) score += 1;
  const damage = card.attacks?.[0]?.damage ?? "0";
  const num = parseInt(damage.replace(/\D/g, ""), 10) || 0;
  score += Math.min(num / 50, 3);
  return score;
}

async function resolveStaples(
  strategies: Strategy[],
  format: DeckBuildRequest["format"]
): Promise<PokemonCard[]> {
  const names = new Set<string>(STAPLE_TRAINERS);
  for (const s of strategies) {
    for (const n of STRATEGY_TRAINER_BIAS[s] ?? []) names.add(n);
  }
  const cards: PokemonCard[] = [];
  for (const name of names) {
    const c = await findCardByName(name, format);
    if (c && c.supertype === "Trainer") cards.push(c);
    if (cards.length >= 12) break;
  }
  return cards;
}

export async function buildDeck(
  req: DeckBuildRequest
): Promise<DeckBuildResult> {
  const id = crypto.randomUUID();
  let slots: DeckSlot[] = [];

  const pinned = await getCardsByIds(req.pinnedCardIds);
  for (const card of pinned) {
    slots = addToSlots(slots, card, 2, req.budgetTier);
  }

  const pokemonPool = await searchPokemonByTypes(
    req.types,
    req.format,
    50
  );
  const sortedPokemon = [...pokemonPool].sort(
    (a, b) =>
      scorePokemon(b, req.types) - scorePokemon(a, req.types)
  );

  const primaryLine = sortedPokemon.filter(
    (c) =>
      c.subtypes?.includes("Basic") ||
      c.subtypes?.includes("Stage 1")
  );

  for (const card of primaryLine.slice(0, 4)) {
    if (totalCards(slots) >= 60) break;
    const copies = card.subtypes?.includes("Basic") ? 3 : 2;
    slots = addToSlots(slots, card, copies, req.budgetTier);
  }

  const trainers = await resolveStaples(req.strategies, req.format);
  const extraTrainers = await searchTrainers(req.format, 30);
  const trainerPool = [...trainers, ...extraTrainers].filter(
    (c, i, arr) => arr.findIndex((x) => x.id === c.id) === i
  );

  for (const card of trainerPool) {
    if (totalCards(slots) >= 60) break;
    if (card.supertype !== "Trainer") continue;
    const isSupporter = card.subtypes?.includes("Supporter");
    const copies = isSupporter ? 2 : 3;
    slots = addToSlots(slots, card, copies, req.budgetTier);
    if (totalCards(slots) > 45) break;
  }

  const energies = await searchEnergy(req.types, req.format);
  for (const card of energies) {
    if (totalCards(slots) >= 60) break;
    slots = addToSlots(slots, card, 8, req.budgetTier);
  }

  let guard = 0;
  while (totalCards(slots) < 60 && guard < 80) {
    guard++;
    const card = trainerPool[guard % trainerPool.length];
    if (!card) break;
    slots = addToSlots(slots, card, 1, req.budgetTier);
  }

  while (totalCards(slots) > 60) {
    const idx = slots.findIndex(
      (s) => !isBasicEnergy(s.card) && s.count > 1
    );
    if (idx < 0) break;
    const s = slots[idx];
    if (s.count <= 1) slots = slots.filter((_, i) => i !== idx);
    else slots = slots.map((x, i) => (i === idx ? { ...x, count: x.count - 1 } : x));
  }

  const total = deckTotal(slots);
  const range = BUDGET_RANGES[req.budgetTier];

  if (!isWithinBudget(total, req.budgetTier) && req.budgetTier === "low") {
    slots = slots.map((s) => {
      const { variant, unitPrice } = pickVariant(s.card, "low");
      return { ...s, variant, unitPrice };
    });
  }

  const validation = validateDeck(slots, req.format);

  return {
    id,
    slots,
    totalPrice: deckTotal(slots),
    budgetTier: req.budgetTier,
    budgetRange: { min: range.min, max: range.max },
    format: req.format,
    strategies: req.strategies,
    validation,
    createdAt: new Date().toISOString(),
  };
}

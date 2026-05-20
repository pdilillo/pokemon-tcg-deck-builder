import type { BudgetTier, PokemonCard, TcgPlayerPriceVariant } from "./types";
import { BUDGET_RANGES } from "./types";

const VARIANT_ORDER_LOW = [
  "normal",
  "1stEditionNormal",
  "reverseHolofoil",
  "holofoil",
  "1stEditionHolofoil",
];

const VARIANT_ORDER_DEFAULT = [
  "normal",
  "reverseHolofoil",
  "holofoil",
  "1stEditionNormal",
  "1stEditionHolofoil",
];

function priceFromVariant(v?: TcgPlayerPriceVariant): number {
  if (!v) return 0;
  return v.market ?? v.mid ?? v.low ?? v.directLow ?? 0;
}

export function pickVariant(
  card: PokemonCard,
  tier: BudgetTier
): { variant: string; unitPrice: number } {
  const prices = card.tcgplayer?.prices ?? {};
  const order =
    tier === "low" ? VARIANT_ORDER_LOW : VARIANT_ORDER_DEFAULT;

  if (tier === "low") {
    let best = { variant: "normal", unitPrice: Infinity };
    for (const key of Object.keys(prices)) {
      const p = priceFromVariant(prices[key]);
      if (p > 0 && p < best.unitPrice) {
        best = { variant: key, unitPrice: p };
      }
    }
    if (best.unitPrice < Infinity) return best;
  }

  for (const key of order) {
    const p = priceFromVariant(prices[key]);
    if (p > 0) return { variant: key, unitPrice: p };
  }

  for (const [key, val] of Object.entries(prices)) {
    const p = priceFromVariant(val);
    if (p > 0) return { variant: key, unitPrice: p };
  }

  return { variant: "unknown", unitPrice: 0 };
}

export function deckTotal(
  slots: { count: number; unitPrice: number }[]
): number {
  return Math.round(slots.reduce((s, x) => s + x.count * x.unitPrice, 0) * 100) / 100;
}

export function isWithinBudget(total: number, tier: BudgetTier): boolean {
  const { min, max } = BUDGET_RANGES[tier];
  return total >= min && total <= max;
}

export function tcgplayerAttribution(): string {
  return "This product uses TCGplayer data but is not endorsed or certified by TCGplayer.";
}

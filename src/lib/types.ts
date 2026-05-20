export type GameFormat = "standard" | "expanded" | "casual";

export type BudgetTier = "low" | "medium" | "high";

export type Strategy =
  | "aggressive"
  | "control"
  | "mill"
  | "one_prizers"
  | "combo"
  | "spread";

export type PokemonType =
  | "Colorless"
  | "Darkness"
  | "Dragon"
  | "Fighting"
  | "Fire"
  | "Grass"
  | "Lightning"
  | "Metal"
  | "Psychic"
  | "Water";

export interface TcgPlayerPriceVariant {
  low?: number;
  mid?: number;
  high?: number;
  market?: number;
  directLow?: number;
}

export interface PokemonCard {
  id: string;
  name: string;
  supertype: string;
  subtypes?: string[];
  types?: string[];
  hp?: string;
  evolvesFrom?: string;
  attacks?: { cost?: string[]; name: string; damage?: string }[];
  retreatCost?: string[];
  rarity?: string;
  regulationMark?: string;
  legalities?: {
    standard?: string;
    expanded?: string;
    unlimited?: string;
  };
  set?: { id: string; name: string; ptcgoCode?: string };
  number?: string;
  images?: { small?: string; large?: string };
  tcgplayer?: {
    url?: string;
    updatedAt?: string;
    prices?: Record<string, TcgPlayerPriceVariant>;
  };
}

export interface DeckSlot {
  card: PokemonCard;
  count: number;
  variant: string;
  unitPrice: number;
}

export interface DeckBuildRequest {
  format: GameFormat;
  types: PokemonType[];
  strategies: Strategy[];
  budgetTier: BudgetTier;
  pinnedCardIds: string[];
}

export interface DeckBuildResult {
  id: string;
  slots: DeckSlot[];
  totalPrice: number;
  budgetTier: BudgetTier;
  budgetRange: { min: number; max: number };
  format: GameFormat;
  strategies: Strategy[];
  validation: { valid: boolean; errors: string[] };
  createdAt: string;
}

export const BUDGET_RANGES: Record<
  BudgetTier,
  { min: number; max: number; label: string }
> = {
  low: { min: 1, max: 20, label: "$1–$20" },
  medium: { min: 25, max: 40, label: "$25–$40" },
  high: { min: 45, max: 9999, label: "$45+" },
};

/** Trainer names commonly used across strategies (resolved via API at build time). */
export const STAPLE_TRAINERS = [
  "Professor's Research",
  "Iono",
  "Boss's Orders",
  "Ultra Ball",
  "Nest Ball",
  "Level Ball",
  "Rare Candy",
  "Super Rod",
  "Switch",
  "Escape Rope",
  "Arven",
  "Earthen Vessel",
];

export const STRATEGY_TRAINER_BIAS: Record<string, string[]> = {
  aggressive: ["Boss's Orders", "Rare Candy", "Nest Ball"],
  control: ["Iono", "Boss's Orders", "Counter Catcher"],
  mill: ["Iono", "Professor's Research"],
  one_prizers: ["Nest Ball", "Level Ball", "Boss's Orders"],
  combo: ["Ultra Ball", "Level Ball", "Professor's Research"],
  spread: ["Boss's Orders", "Nest Ball", "Iono"],
};

# Pokémon TCG Deck Builder

Build rules-valid 60-card Pokémon TCG decks using live card data and TCGplayer market prices.

## Setup

```bash
npm install
cp .env.example .env.local
# Add POKEMON_TCG_API_KEY from https://dev.pokemontcg.io/ (optional but recommended)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Multi-step questionnaire: format, types, strategy, suggested cards, budget
- Deck generation with legality checks (60 cards, 4-of, Basic Energy, ACE SPEC, etc.)
- TCGplayer pricing via Pokémon TCG API (`market` price by default)
- Budget tiers: Low $1–$20, Medium $25–$40, High $45+

## Attribution

This product uses TCGplayer data but is not endorsed or certified by TCGplayer.

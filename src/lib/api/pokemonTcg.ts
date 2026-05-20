import type { GameFormat, PokemonCard } from "../types";

const BASE = "https://api.pokemontcg.io/v2";

function headers(): HeadersInit {
  const key = process.env.POKEMON_TCG_API_KEY;
  return key ? { "X-Api-Key": key } : {};
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: headers(),
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    throw new Error(`Pokemon TCG API error: ${res.status} ${path}`);
  }
  return res.json() as Promise<T>;
}

export async function searchCards(
  query: string,
  pageSize = 20
): Promise<PokemonCard[]> {
  const q = encodeURIComponent(query);
  const data = await fetchJson<{ data: PokemonCard[] }>(
    `/cards?q=${q}&pageSize=${pageSize}&orderBy=-set.releaseDate`
  );
  return data.data;
}

export async function getCard(id: string): Promise<PokemonCard | null> {
  try {
    const data = await fetchJson<{ data: PokemonCard }>(`/cards/${id}`);
    return data.data;
  } catch {
    return null;
  }
}

export async function getCardsByIds(ids: string[]): Promise<PokemonCard[]> {
  if (ids.length === 0) return [];
  const unique = [...new Set(ids)];
  const q = encodeURIComponent(`id:${unique.join(" id:")}`);
  const data = await fetchJson<{ data: PokemonCard[] }>(
    `/cards?q=${q}&pageSize=250`
  );
  return data.data;
}

export function formatLegalityQuery(format: GameFormat): string {
  if (format === "casual") return "";
  return ` legalities.${format}:legal`;
}

export function buildTypeQuery(types: string[]): string {
  if (types.length === 0) return "";
  if (types.length === 1) return ` types:${types[0]}`;
  return ` (${types.map((t) => `types:${t}`).join(" OR ")})`;
}

export async function searchPokemonByTypes(
  types: string[],
  format: GameFormat,
  pageSize = 40
): Promise<PokemonCard[]> {
  const typeQ = buildTypeQuery(types);
  const legQ = formatLegalityQuery(format);
  const q = encodeURIComponent(`supertype:Pokémon${typeQ}${legQ}`);
  const data = await fetchJson<{ data: PokemonCard[] }>(
    `/cards?q=${q}&pageSize=${pageSize}&orderBy=-set.releaseDate`
  );
  return data.data;
}

export async function searchTrainers(
  format: GameFormat,
  pageSize = 60
): Promise<PokemonCard[]> {
  const legQ = formatLegalityQuery(format);
  const q = encodeURIComponent(`supertype:Trainer${legQ}`);
  const data = await fetchJson<{ data: PokemonCard[] }>(
    `/cards?q=${q}&pageSize=${pageSize}&orderBy=-set.releaseDate`
  );
  return data.data;
}

export async function searchEnergy(
  types: string[],
  format: GameFormat
): Promise<PokemonCard[]> {
  const legQ = formatLegalityQuery(format);
  const results: PokemonCard[] = [];

  const basicNames =
    types.length > 0
      ? types
      : ["Grass", "Fire", "Water", "Lightning", "Psychic", "Fighting"];

  for (const t of basicNames.slice(0, 3)) {
    const q = encodeURIComponent(
      `name:"${t} Energy" subtypes:Basic supertype:Energy${legQ}`
    );
    try {
      const data = await fetchJson<{ data: PokemonCard[] }>(
        `/cards?q=${q}&pageSize=5&orderBy=-set.releaseDate`
      );
      if (data.data[0]) results.push(data.data[0]);
    } catch {
      /* skip */
    }
  }

  return results;
}

export async function findCardByName(
  name: string,
  format: GameFormat
): Promise<PokemonCard | null> {
  const legQ = formatLegalityQuery(format);
  const q = encodeURIComponent(`name:"${name}"${legQ}`);
  const data = await fetchJson<{ data: PokemonCard[] }>(
    `/cards?q=${q}&pageSize=1&orderBy=-set.releaseDate`
  );
  return data.data[0] ?? null;
}

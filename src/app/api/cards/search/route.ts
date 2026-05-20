import { searchCards } from "@/lib/api/pokemonTcg";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");
  if (!q || q.length < 2) {
    return NextResponse.json({ data: [] });
  }

  try {
    const format = request.nextUrl.searchParams.get("format");
    const leg =
      format && format !== "casual"
        ? ` legalities.${format}:legal`
        : "";
    const cards = await searchCards(`name:${q}*${leg}`, 15);
    return NextResponse.json({ data: cards });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

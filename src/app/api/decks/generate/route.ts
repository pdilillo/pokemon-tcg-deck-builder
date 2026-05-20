import { buildDeck } from "@/lib/builder/solver";
import type { DeckBuildRequest } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DeckBuildRequest;

    if (!body.format || !body.budgetTier) {
      return NextResponse.json(
        { error: "format and budgetTier are required" },
        { status: 400 }
      );
    }

    const result = await buildDeck({
      format: body.format,
      types: body.types ?? [],
      strategies: body.strategies?.length ? body.strategies : ["aggressive"],
      budgetTier: body.budgetTier,
      pinnedCardIds: body.pinnedCardIds ?? [],
    });

    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Build failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

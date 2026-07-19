import { NextResponse } from "next/server";

import { getServerEnv } from "@/lib/env";
import { getMarketQuote } from "@/lib/market/adapter";
import { getLiveMarketQuoteWithOpenAI } from "@/lib/market/live-market-provider";
import { mockMarketProvider } from "@/lib/market/mock-market-provider";
import {
  marketContextRequestSchema,
  marketContextResponseSchema,
} from "@/lib/market/schema";

export const runtime = "nodejs";
export const maxDuration = 30;

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: { code: "INVALID_JSON", message: "Invalid JSON." } }, 400);
  }

  const requestResult = marketContextRequestSchema.safeParse(body);
  if (!requestResult.success) {
    return jsonResponse(
      { error: { code: "INVALID_REQUEST", message: "A named market entity is required." } },
      400,
    );
  }

  const env = getServerEnv();
  const { entity } = requestResult.data;
  const fixtureQuote = await getMarketQuote(entity.symbol, mockMarketProvider);

  if (!env.OPENAI_API_KEY) {
    return jsonResponse(
      marketContextResponseSchema.parse({
        quote: fixtureQuote,
        source: "fixture",
        model: null,
        warning: "OPENAI_API_KEY is not configured; using market fixtures.",
      }),
    );
  }

  try {
    const quote = await getLiveMarketQuoteWithOpenAI(entity, {
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL,
    });

    return jsonResponse(
      marketContextResponseSchema.parse({
        quote: quote ?? fixtureQuote,
        source: quote ? "openai" : "fixture",
        model: quote ? env.OPENAI_MODEL : null,
        warning: quote ? undefined : "No verified live quote was returned; using a fixture.",
      }),
    );
  } catch {
    return jsonResponse(
      marketContextResponseSchema.parse({
        quote: fixtureQuote,
        source: "fixture",
        model: null,
        warning: "Live market lookup failed; using a fixture.",
      }),
    );
  }
}

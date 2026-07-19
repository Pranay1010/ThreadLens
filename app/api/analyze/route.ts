import { NextResponse } from "next/server";

import { analyzeConversationWithOpenAI } from "@/lib/analysis/analyze-conversation";
import {
  analysisApiResponseSchema,
  analyzeConversationRequestSchema,
} from "@/lib/analysis/api-schema";
import { getFallbackAnalysis } from "@/lib/analysis/fallback";
import { getServerEnv } from "@/lib/env";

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
    return jsonResponse(
      {
        error: {
          code: "INVALID_JSON",
          message: "The request body must be valid JSON.",
        },
      },
      400,
    );
  }

  const requestResult = analyzeConversationRequestSchema.safeParse(body);
  if (!requestResult.success) {
    return jsonResponse(
      {
        error: {
          code: "INVALID_REQUEST",
          message: "A conversation with at least one valid message is required.",
        },
      },
      400,
    );
  }

  const { conversation } = requestResult.data;
  const env = getServerEnv();

  if (!env.OPENAI_API_KEY) {
    return jsonResponse(
      analysisApiResponseSchema.parse({
        analysis: getFallbackAnalysis(conversation),
        source: "fixture",
        model: null,
        warning: "OPENAI_API_KEY is not configured; using validated demo analysis.",
      }),
    );
  }

  try {
    const analysis = await analyzeConversationWithOpenAI(conversation, {
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL,
    });

    return jsonResponse(
      analysisApiResponseSchema.parse({
        analysis,
        source: "openai",
        model: env.OPENAI_MODEL,
      }),
    );
  } catch {
    return jsonResponse(
      analysisApiResponseSchema.parse({
        analysis: getFallbackAnalysis(conversation),
        source: "fixture",
        model: null,
        warning: "Live analysis failed; using validated demo analysis.",
      }),
    );
  }
}

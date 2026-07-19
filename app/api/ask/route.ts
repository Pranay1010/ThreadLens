import { NextResponse } from "next/server";

import { getServerEnv } from "@/lib/env";
import { askConversationWithOpenAI } from "@/lib/qa/ask-conversation";
import { getGroundedFallbackAnswer } from "@/lib/qa/fallback";
import {
  askConversationRequestSchema,
  askConversationResponseSchema,
} from "@/lib/qa/schema";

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
      { error: { code: "INVALID_JSON", message: "The request body must be valid JSON." } },
      400,
    );
  }

  const requestResult = askConversationRequestSchema.safeParse(body);
  if (!requestResult.success) {
    return jsonResponse(
      {
        error: {
          code: "INVALID_REQUEST",
          message: "A conversation and a question of at least two characters are required.",
        },
      },
      400,
    );
  }

  const env = getServerEnv();
  const { conversation, question } = requestResult.data;

  if (!env.OPENAI_API_KEY) {
    return jsonResponse(
      askConversationResponseSchema.parse({
        answer: getGroundedFallbackAnswer(conversation, question),
        source: "fixture",
        model: null,
        warning: "OPENAI_API_KEY is not configured; using the local demo responder.",
      }),
    );
  }

  try {
    const result = await askConversationWithOpenAI(requestResult.data, {
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL,
    });

    return jsonResponse(
      askConversationResponseSchema.parse({
        answer: result.answer,
        source: "openai",
        model: env.OPENAI_MODEL,
        sources: result.sources,
      }),
    );
  } catch {
    return jsonResponse(
      askConversationResponseSchema.parse({
        answer: getGroundedFallbackAnswer(conversation, question),
        source: "fixture",
        model: null,
        warning: "Live Q&A failed; using the local demo responder.",
      }),
    );
  }
}

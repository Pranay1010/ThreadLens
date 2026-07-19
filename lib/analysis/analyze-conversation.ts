import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import type { AnalyzableConversation } from "./api-schema";
import {
  conversationAnalysisSchema,
  type ConversationAnalysis,
} from "./schema";
import {
  ANALYSIS_INSTRUCTIONS,
  buildConversationAnalysisInput,
} from "./prompts";

interface AnalyzeConversationOptions {
  apiKey: string;
  model: string;
  client?: OpenAI;
}

export async function analyzeConversationWithOpenAI(
  conversation: AnalyzableConversation,
  { apiKey, model, client }: AnalyzeConversationOptions,
): Promise<ConversationAnalysis> {
  const openai = client ?? new OpenAI({ apiKey });
  const response = await openai.responses.parse({
    model,
    reasoning: { effort: "none" },
    store: false,
    max_output_tokens: 1_200,
    input: [
      { role: "system", content: ANALYSIS_INSTRUCTIONS },
      { role: "user", content: buildConversationAnalysisInput(conversation) },
    ],
    text: {
      format: zodTextFormat(conversationAnalysisSchema, "conversation_analysis"),
    },
  });

  if (!response.output_parsed) {
    throw new Error("OpenAI returned no parsed conversation analysis.");
  }

  return conversationAnalysisSchema.parse(response.output_parsed);
}

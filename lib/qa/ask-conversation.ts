import OpenAI from "openai";

import {
  CONVERSATION_ASSISTANT_INSTRUCTIONS,
  buildConversationQuestionInput,
} from "./prompts";
import {
  groundedAnswerSchema,
  answerSourceSchema,
  type AnswerSource,
  type AskConversationRequest,
} from "./schema";
import { normalizeAssistantText } from "./format-answer";

interface AskConversationOptions {
  apiKey: string;
  model: string;
  client?: OpenAI;
}

export async function askConversationWithOpenAI(
  request: AskConversationRequest,
  { apiKey, model, client }: AskConversationOptions,
): Promise<{ answer: string; sources: AnswerSource[] }> {
  const openai = client ?? new OpenAI({ apiKey });
  const response = await openai.responses.create({
    model,
    reasoning: { effort: "none" },
    store: false,
    max_output_tokens: 500,
    instructions: CONVERSATION_ASSISTANT_INSTRUCTIONS,
    input: buildConversationQuestionInput(request),
    tools: [
      {
        type: "web_search",
        search_context_size: "low",
        user_location: {
          type: "approximate",
          country: "US",
          timezone: "America/Chicago",
        },
      },
    ],
  });

  const sources = response.output.flatMap((item) =>
    item.type === "message"
      ? item.content.flatMap((content) =>
          content.type === "output_text"
            ? content.annotations
                .filter((annotation) => annotation.type === "url_citation")
                .map(({ title, url }) => ({ title, url }))
            : [],
        )
      : [],
  );
  const uniqueSources = Array.from(
    new Map(sources.map((source) => [source.url, source])).values(),
  ).slice(0, 6);

  return {
    answer: groundedAnswerSchema.parse(normalizeAssistantText(response.output_text)),
    sources: answerSourceSchema.array().parse(uniqueSources),
  };
}

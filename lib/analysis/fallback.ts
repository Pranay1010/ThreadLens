import fallbackFixture from "@/data/analysis-fallbacks.json";

import type { AnalyzableConversation } from "./api-schema";
import {
  conversationAnalysisSchema,
  type ConversationAnalysis,
} from "./schema";
import { z } from "zod";

const fallbackAnalyses = z
  .record(z.string(), conversationAnalysisSchema)
  .parse(fallbackFixture);

const recognizedMarkets = [
  { pattern: /\b(gold|xau)\b/i, name: "Gold", type: "commodity" as const, symbol: "XAU" },
  { pattern: /\b(silver|xag)\b/i, name: "Silver", type: "commodity" as const, symbol: "XAG" },
  { pattern: /\b(nvidia|nvda)\b/i, name: "NVIDIA", type: "equity" as const, symbol: "NVDA" },
  { pattern: /\b(tesla|tsla)\b/i, name: "Tesla", type: "equity" as const, symbol: "TSLA" },
];

export function getFallbackAnalysis(
  conversation: AnalyzableConversation,
): ConversationAnalysis {
  const fixture = fallbackAnalyses[conversation.id];
  const latestUserMessage = conversation.messages.findLast(({ role }) => role === "user");
  const latestMarket = latestUserMessage
    ? recognizedMarkets.find(({ pattern }) => pattern.test(latestUserMessage.content))
    : undefined;

  if (fixture && !latestMarket) return fixture;

  if (fixture && latestMarket) {
    const previousPoints = fixture?.discussionPoints ?? [];
    return conversationAnalysisSchema.parse({
      category: "finance",
      title: `${latestMarket.name} Market Context`,
      entities: [
        {
          name: latestMarket.name,
          type: latestMarket.type,
          symbol: latestMarket.symbol,
        },
        ...(fixture?.entities.filter(({ symbol }) => symbol !== latestMarket.symbol) ?? []),
      ],
      summary: `The conversation now includes a request for current ${latestMarket.name} market information alongside its earlier discussion.`,
      discussionPoints: [
        ...previousPoints.slice(0, 6),
        `Asked: ${latestUserMessage?.content.slice(0, 150)}`,
      ].slice(-7),
      suggestedWidget: "market",
      confidence: 0.92,
    });
  }

  return conversationAnalysisSchema.parse({
    category: "general",
    title: conversation.title,
    entities: [],
    summary: `The conversation discussed ${conversation.title.toLowerCase()}.`,
    discussionPoints: [`Discussed ${conversation.title}`],
    suggestedWidget: "none",
    confidence: 0.6,
  });
}

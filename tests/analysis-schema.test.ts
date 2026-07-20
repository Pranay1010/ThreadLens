import { describe, expect, it } from "vitest";

import {
  conversationAnalysisSchema,
  parseConversationAnalysis,
} from "@/lib/analysis/schema";

const validAnalysis = {
  category: "finance",
  title: "Gold Price Outlook",
  entities: [
    {
      name: "Gold",
      type: "commodity",
      symbol: "XAU",
    },
  ],
  summary:
    "The conversation reviewed gold prices, market outlook, and possible downside scenarios.",
  discussionPoints: [
    "Reviewed the current gold price",
    "Compared bullish and bearish analyst expectations",
    "Discussed possible support levels",
  ],
  suggestedWidget: "market",
  widgetData: { type: "market" },
  confidence: 0.96,
} as const;

describe("conversationAnalysisSchema", () => {
  it("accepts the expected finance analysis contract", () => {
    expect(parseConversationAnalysis(validAnalysis)).toEqual(validAnalysis);
  });

  it("rejects confidence values outside the normalized range", () => {
    const result = conversationAnalysisSchema.safeParse({
      ...validAnalysis,
      confidence: 1.4,
    });

    expect(result.success).toBe(false);
  });

  it("rejects unexpected model response fields", () => {
    const result = conversationAnalysisSchema.safeParse({
      ...validAnalysis,
      untrustedExplanation: "extra model output",
    });

    expect(result.success).toBe(false);
  });

  it("requires an explicit null when an entity has no market symbol", () => {
    const result = conversationAnalysisSchema.safeParse({
      ...validAnalysis,
      entities: [{ name: "Retirement planning", type: "other" }],
    });

    expect(result.success).toBe(false);
  });

  it("accepts compact software widget data", () => {
    const result = conversationAnalysisSchema.safeParse({
      ...validAnalysis,
      category: "software",
      suggestedWidget: "software",
      widgetData: {
        type: "software",
        milestone: "Beta release",
        progress: 75,
        blockers: ["Mobile QA"],
        completedTasks: ["Widget routing"],
        recentDecisions: ["Use fixture fallbacks"],
      },
    });

    expect(result.success).toBe(true);
  });
});

import { describe, expect, it } from "vitest";

import type { AnalyzableConversation } from "@/lib/analysis/api-schema";
import { getGroundedFallbackAnswer } from "@/lib/qa/fallback";

const goldConversation: AnalyzableConversation = {
  id: "gold-price-outlook",
  title: "Gold price outlook",
  messages: [
    { role: "user", content: "What could move gold lower?" },
    {
      role: "assistant",
      content: "Gold can fall if real yields rise or safe-haven demand fades.",
    },
  ],
};

describe("grounded Q&A fallback", () => {
  it("answers known gold questions from the fixture conversation", () => {
    const answer = getGroundedFallbackAnswer(
      goldConversation,
      "What support levels did we discuss?",
    );

    expect(answer).toContain("50-day moving average");
    expect(answer).toContain("did not give exact price targets");
  });

  it("retrieves a relevant assistant message for other conversations", () => {
    const answer = getGroundedFallbackAnswer(
      { ...goldConversation, id: "other" },
      "Why can gold fall when yields rise?",
    );

    expect(answer).toContain("real yields rise");
  });

  it("acknowledges when the conversation does not contain an answer", () => {
    const answer = getGroundedFallbackAnswer(
      { ...goldConversation, id: "other" },
      "What did we say about vacation plans?",
    );

    expect(answer).toBe("That was not discussed in this conversation.");
  });

  it("responds naturally to conversational checks", () => {
    const answer = getGroundedFallbackAnswer(goldConversation, "Is this working?");

    expect(answer).toContain("ThreadLens is working");
    expect(answer).toContain("normal questions");
  });
});

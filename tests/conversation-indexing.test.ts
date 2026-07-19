import { describe, expect, it } from "vitest";

import { getDiscussionPointTargetId } from "@/lib/conversation-indexing";
import type { Conversation } from "@/types/conversation";

const conversation: Conversation = {
  id: "gold",
  projectId: "stocks",
  title: "Gold",
  updatedAt: "2026-07-19T00:00:00.000Z",
  messages: [
    { id: "price-question", role: "user", content: "What is driving the current gold price?", createdAt: "2026-07-19T00:00:00.000Z" },
    { id: "price-answer", role: "assistant", content: "Central-bank buying is one driver.", createdAt: "2026-07-19T00:01:00.000Z" },
    { id: "costco-question", role: "user", content: "What about Costco gold bars and storage?", createdAt: "2026-07-19T00:02:00.000Z" },
    { id: "costco-answer", role: "assistant", content: "Compare premiums and insurance.", createdAt: "2026-07-19T00:03:00.000Z" },
  ],
};

describe("conversation index navigation", () => {
  it("targets the exchange that best matches a discussion point", () => {
    expect(
      getDiscussionPointTargetId(conversation, "Considered Costco bars and storage", 1, 2),
    ).toBe("message-costco-question");
  });

  it("falls back to the proportional exchange when no keywords match", () => {
    expect(getDiscussionPointTargetId(conversation, "Unrelated summary", 1, 2)).toBe(
      "message-costco-question",
    );
  });
});

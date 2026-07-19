import { describe, expect, it } from "vitest";

import {
  CONVERSATION_ASSISTANT_INSTRUCTIONS,
  buildConversationQuestionInput,
} from "@/lib/qa/prompts";

describe("conversation assistant prompt", () => {
  it("allows natural answers while retaining conversation context", () => {
    expect(CONVERSATION_ASSISTANT_INSTRUCTIONS).toContain(
      "respond naturally like a normal ChatGPT assistant",
    );
    expect(CONVERSATION_ASSISTANT_INSTRUCTIONS).toContain(
      "answer from that context",
    );
  });

  it("keeps the conversation and user message clearly separated", () => {
    const input = buildConversationQuestionInput({
      conversation: {
        id: "example",
        title: "Example",
        messages: [{ role: "user", content: "Earlier question" }],
      },
      question: "Is this working?",
    });

    expect(input).toContain("Current conversation context:");
    expect(input).toContain("User message:");
    expect(input).toContain("Is this working?");
  });
});

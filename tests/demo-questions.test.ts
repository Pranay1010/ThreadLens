import { describe, expect, it } from "vitest";

import { getDemoQuestions } from "@/lib/demo-questions";

describe("demo questions", () => {
  it("provides concise prompts for the featured gold conversation", () => {
    expect(getDemoQuestions("gold-price-outlook")).toEqual([
      "What support levels did we discuss?",
      "What were the tradeoffs of Costco gold bars?",
    ]);
  });

  it("returns an empty list for an unknown conversation", () => {
    expect(getDemoQuestions("unknown")).toEqual([]);
  });
});

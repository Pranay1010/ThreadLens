import { describe, expect, it } from "vitest";

import { conversations, getProjectConversations, projects } from "@/lib/fixtures";

describe("demo fixtures", () => {
  it("keeps every project conversation reference valid", () => {
    const conversationIds = new Set(conversations.map(({ id }) => id));

    for (const project of projects) {
      expect(project.conversationIds.every((id) => conversationIds.has(id))).toBe(true);
    }
  });

  it("opens the gold conversation first in Stocks", () => {
    const stocks = projects.find(({ id }) => id === "stocks");

    expect(stocks).toBeDefined();
    expect(getProjectConversations(stocks!)[0]?.id).toBe("gold-price-outlook");
  });

  it("provides non-empty message histories", () => {
    expect(conversations.length).toBeGreaterThanOrEqual(3);
    expect(conversations.every(({ messages }) => messages.length > 0)).toBe(true);
  });
});

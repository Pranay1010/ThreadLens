import { describe, expect, it } from "vitest";

import { normalizeAssistantText } from "@/lib/qa/format-answer";

describe("assistant answer formatting", () => {
  it("removes unsupported inline Markdown from API text", () => {
    expect(
      normalizeAssistantText(
        "Check the **silver spot price** on [the source](https://example.com) and `compare` it.",
      ),
    ).toBe("Check the silver spot price on the source and compare it.");
  });
});

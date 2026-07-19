import { afterEach, describe, expect, it } from "vitest";

import { POST } from "@/app/api/ask/route";
import { askConversationResponseSchema } from "@/lib/qa/schema";

const originalApiKey = process.env.OPENAI_API_KEY;

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalApiKey;
});

function createRequest(body: unknown): Request {
  return new Request("http://localhost/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const conversation = {
  id: "gold-price-outlook",
  title: "Gold price outlook",
  messages: [
    { role: "user", content: "Could gold fall further?" },
    {
      role: "assistant",
      content: "Gold could fall if real yields rise or safe-haven demand fades.",
    },
  ],
};

describe("POST /api/ask", () => {
  it("returns a validated grounded fallback without an API key", async () => {
    delete process.env.OPENAI_API_KEY;
    const response = await POST(
      createRequest({ conversation, question: "Could the price fall further?" }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(askConversationResponseSchema.safeParse(body).success).toBe(true);
    expect(body.source).toBe("fixture");
    expect(body.answer).toContain("real yields");
  });

  it("rejects an empty question", async () => {
    const response = await POST(createRequest({ conversation, question: " " }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("INVALID_REQUEST");
  });
});

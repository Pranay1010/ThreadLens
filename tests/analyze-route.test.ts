import { afterEach, describe, expect, it } from "vitest";

import { POST } from "@/app/api/analyze/route";
import { analysisApiResponseSchema } from "@/lib/analysis/api-schema";

const originalApiKey = process.env.OPENAI_API_KEY;

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalApiKey;
});

function createRequest(body: unknown): Request {
  return new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/analyze", () => {
  it("returns a validated fixture response when no API key is configured", async () => {
    delete process.env.OPENAI_API_KEY;
    const response = await POST(
      createRequest({
        conversation: {
          id: "gold-price-outlook",
          title: "Gold price outlook",
          messages: [{ role: "user", content: "What is driving gold?" }],
        },
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(analysisApiResponseSchema.safeParse(body).success).toBe(true);
    expect(body.source).toBe("fixture");
    expect(body.analysis.entities[0].symbol).toBe("XAU");
  });

  it("rejects malformed conversation requests", async () => {
    const response = await POST(createRequest({ conversation: { messages: [] } }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("INVALID_REQUEST");
  });

  it("rejects invalid JSON", async () => {
    const response = await POST(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        body: "{not-json",
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "INVALID_JSON" },
    });
  });
});

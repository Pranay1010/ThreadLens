import { afterEach, describe, expect, it } from "vitest";

import { POST } from "@/app/api/market/route";
import { marketContextResponseSchema } from "@/lib/market/schema";

const originalApiKey = process.env.OPENAI_API_KEY;

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalApiKey;
});

function createRequest(body: unknown): Request {
  return new Request("http://localhost/api/market", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/market", () => {
  it("returns a validated fixture quote without an API key", async () => {
    delete process.env.OPENAI_API_KEY;
    const response = await POST(
      createRequest({ entity: { name: "Silver", symbol: "XAG" } }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(marketContextResponseSchema.safeParse(body).success).toBe(true);
    expect(body.source).toBe("fixture");
    expect(body.quote).toMatchObject({ name: "Silver", symbol: "XAG" });
  });

  it("rejects malformed market requests", async () => {
    const response = await POST(createRequest({ entity: { name: "Silver" } }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("INVALID_REQUEST");
  });
});

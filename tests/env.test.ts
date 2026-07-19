import { afterEach, describe, expect, it } from "vitest";

import { getServerEnv } from "@/lib/env";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("getServerEnv", () => {
  it("uses safe defaults when optional integrations are not configured", () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_MODEL;
    delete process.env.MARKET_DATA_API_KEY;
    delete process.env.MARKET_DATA_PROVIDER;

    expect(getServerEnv()).toEqual({
      OPENAI_MODEL: "gpt-5.6",
      MARKET_DATA_PROVIDER: "mock",
    });
  });

  it("rejects unsupported market provider values", () => {
    process.env.MARKET_DATA_PROVIDER = "scraper";

    expect(() => getServerEnv()).toThrow();
  });
});

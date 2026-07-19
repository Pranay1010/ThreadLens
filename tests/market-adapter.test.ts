import { describe, expect, it } from "vitest";

import { getMarketQuote } from "@/lib/market/adapter";
import { mockMarketProvider } from "@/lib/market/mock-market-provider";
import { marketQuoteSchema } from "@/lib/market/schema";

describe("market data adapter", () => {
  it("normalizes symbols before querying a provider", async () => {
    const quote = await getMarketQuote(" xau ", mockMarketProvider);

    expect(quote?.name).toBe("Gold");
    expect(quote?.symbol).toBe("XAU");
  });

  it("returns null for unavailable assets", async () => {
    await expect(getMarketQuote("UNKNOWN", mockMarketProvider)).resolves.toBeNull();
  });

  it("provides market fixtures for the other demo conversations", async () => {
    const quotes = await Promise.all(
      ["XAG", "NVDA", "TSLA"].map((symbol) => getMarketQuote(symbol, mockMarketProvider)),
    );

    expect(quotes.map((quote) => quote?.symbol)).toEqual(["XAG", "NVDA", "TSLA"]);
    expect(quotes.every((quote) => marketQuoteSchema.safeParse(quote).success)).toBe(true);
  });

  it("provides a validated seven-day gold series", async () => {
    const quote = await getMarketQuote("XAU", mockMarketProvider);

    expect(marketQuoteSchema.safeParse(quote).success).toBe(true);
    expect(quote?.history).toHaveLength(7);
    expect(quote?.price).toBe(quote?.history.at(-1)?.value);
    expect(quote?.change).toBeCloseTo(
      (quote?.history.at(-1)?.value ?? 0) - (quote?.history.at(-2)?.value ?? 0),
    );
  });
});

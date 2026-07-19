import marketDataFixture from "@/data/market-data.json";
import type { MarketQuote } from "@/types/market";

import type { MarketDataProvider } from "./adapter";
import { marketQuotesSchema } from "./schema";

const quotes = marketQuotesSchema.parse(marketDataFixture) as MarketQuote[];

export const mockMarketProvider: MarketDataProvider = {
  async getQuote(symbol) {
    return quotes.find((quote) => quote.symbol === symbol) ?? null;
  },
};

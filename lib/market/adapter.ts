import type { MarketQuote } from "@/types/market";

export interface MarketDataProvider {
  getQuote(symbol: string): Promise<MarketQuote | null>;
}

export async function getMarketQuote(
  symbol: string,
  provider: MarketDataProvider,
): Promise<MarketQuote | null> {
  return provider.getQuote(symbol.trim().toUpperCase());
}

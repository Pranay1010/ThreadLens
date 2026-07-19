export interface MarketDataPoint {
  date: string;
  value: number;
}

export interface MarketQuote {
  name: string;
  symbol: string;
  currency: string;
  price: number;
  change: number;
  changePercent: number;
  history: MarketDataPoint[];
  updatedAt: string;
  source: "mock" | "live";
}

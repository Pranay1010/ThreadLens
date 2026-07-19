import { z } from "zod";

export const marketDataPointSchema = z.strictObject({
  date: z.iso.date(),
  value: z.number().positive(),
});

export const marketQuoteSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  symbol: z.string().trim().min(1).max(20),
  currency: z.string().trim().length(3),
  price: z.number().positive(),
  change: z.number(),
  changePercent: z.number(),
  history: z.array(marketDataPointSchema).min(2).max(30),
  updatedAt: z.iso.datetime(),
  source: z.enum(["mock", "live"]),
});

export const marketQuotesSchema = z.array(marketQuoteSchema);

export const marketContextRequestSchema = z.strictObject({
  entity: z.strictObject({
    name: z.string().trim().min(1).max(100),
    symbol: z.string().trim().min(1).max(20),
  }),
});

export const marketContextResponseSchema = z.strictObject({
  quote: marketQuoteSchema.nullable(),
  source: z.enum(["openai", "fixture"]),
  model: z.string().nullable(),
  warning: z.string().optional(),
});

export type MarketContextRequest = z.infer<typeof marketContextRequestSchema>;
export type MarketContextResponse = z.infer<typeof marketContextResponseSchema>;

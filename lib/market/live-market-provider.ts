import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";

import type { MarketQuote } from "@/types/market";

import { marketQuoteSchema } from "./schema";

const liveQuoteResultSchema = z.strictObject({
  quote: marketQuoteSchema.extend({ source: z.literal("live") }).nullable(),
});

interface LiveMarketQuoteOptions {
  apiKey: string;
  model: string;
  client?: OpenAI;
}

export async function getLiveMarketQuoteWithOpenAI(
  entity: { name: string; symbol: string },
  { apiKey, model, client }: LiveMarketQuoteOptions,
): Promise<MarketQuote | null> {
  const openai = client ?? new OpenAI({ apiKey });
  const response = await openai.responses.parse({
    model,
    reasoning: { effort: "none" },
    store: false,
    max_output_tokens: 1_200,
    instructions: `Find current market information for a ThreadLens finance widget.

Always use web search. Return a quote only when the asset and its latest price can be identified reliably.
- Use USD unless the primary market convention clearly requires another currency.
- Include the latest available price, daily dollar movement, and daily percentage movement.
- Include seven recent daily price observations in chronological order for the mini chart. The final point should represent the displayed price.
- If markets are closed, use the latest available session and its timestamp.
- Use recognized market symbols. For precious-metal spot prices, use XAU for gold and XAG for silver.
- Set source to live. Return null instead of inventing unavailable values.`,
    input: `Asset name: ${entity.name}\nMarket symbol: ${entity.symbol}\nCurrent date: ${new Date().toISOString()}`,
    tools: [
      {
        type: "web_search",
        search_context_size: "medium",
        user_location: {
          type: "approximate",
          country: "US",
          timezone: "America/Chicago",
        },
      },
    ],
    text: {
      format: zodTextFormat(liveQuoteResultSchema, "live_market_quote"),
    },
  });

  if (!response.output_parsed) {
    throw new Error("OpenAI returned no parsed market quote.");
  }

  return liveQuoteResultSchema.parse(response.output_parsed).quote;
}

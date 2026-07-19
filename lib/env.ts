import { z } from "zod";

const serverEnvSchema = z.object({
  OPENAI_API_KEY: z.string().trim().min(1).optional(),
  OPENAI_MODEL: z.string().trim().min(1).default("gpt-5.6"),
  MARKET_DATA_API_KEY: z.string().trim().min(1).optional(),
  MARKET_DATA_PROVIDER: z.enum(["mock", "live"]).default("mock"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be read in the browser.");
  }

  return serverEnvSchema.parse({
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || undefined,
    OPENAI_MODEL: process.env.OPENAI_MODEL || undefined,
    MARKET_DATA_API_KEY: process.env.MARKET_DATA_API_KEY || undefined,
    MARKET_DATA_PROVIDER: process.env.MARKET_DATA_PROVIDER || undefined,
  });
}

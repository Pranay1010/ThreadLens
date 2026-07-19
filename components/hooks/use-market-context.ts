"use client";

import { useEffect, useState } from "react";

import type { ConversationEntity } from "@/lib/analysis/schema";
import { marketContextResponseSchema } from "@/lib/market/schema";
import type { MarketQuote } from "@/types/market";

export type ContextualMarketState =
  | { status: "idle" }
  | { status: "loading"; key: string }
  | { status: "ready"; key: string; quote: MarketQuote; source: "openai" | "fixture" }
  | { status: "empty"; key: string }
  | { status: "error"; key: string; message: string };

export function useMarketContext(entity?: ConversationEntity) {
  const [resolvedState, setResolvedState] = useState<ContextualMarketState>({ status: "idle" });
  const symbol = entity?.symbol ?? "";
  const name = entity?.name ?? "";
  const entityKey = symbol ? `${name}:${symbol}` : "";

  useEffect(() => {
    if (!entityKey || !symbol) return;

    const controller = new AbortController();

    async function loadMarketContext() {
      try {
        const response = await fetch("/api/market", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entity: { name, symbol } }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Market request failed.");

        const result = marketContextResponseSchema.parse(await response.json());
        if (controller.signal.aborted) return;

        setResolvedState(
          result.quote
            ? { status: "ready", key: entityKey, quote: result.quote, source: result.source }
            : { status: "empty", key: entityKey },
        );
      } catch {
        if (!controller.signal.aborted) {
          setResolvedState({
            status: "error",
            key: entityKey,
            message: `Market data for ${symbol} is temporarily unavailable.`,
          });
        }
      }
    }

    void loadMarketContext();
    return () => controller.abort();
  }, [entityKey, name, symbol]);

  if (!entityKey) return { status: "idle" } as const;
  if (resolvedState.status !== "idle" && resolvedState.key === entityKey) return resolvedState;
  return { status: "loading", key: entityKey } as const;
}

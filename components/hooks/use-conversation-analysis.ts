"use client";

import { useCallback, useEffect, useState } from "react";

import {
  analysisApiResponseSchema,
  type AnalysisApiResponse,
} from "@/lib/analysis/api-schema";
import { toAnalyzableConversation } from "@/lib/conversation-payload";
import type { Conversation } from "@/types/conversation";

export type ConversationAnalysisState =
  | { status: "loading"; conversationId: string }
  | ({ status: "ready"; conversationId: string } & AnalysisApiResponse)
  | { status: "error"; conversationId: string; message: string };

export function useConversationAnalysis(conversation?: Conversation) {
  const [requestVersion, setRequestVersion] = useState(0);
  const [resolvedState, setResolvedState] = useState<ConversationAnalysisState>();
  const conversationId = conversation?.id ?? "";

  useEffect(() => {
    if (!conversation) return;

    const controller = new AbortController();

    async function loadAnalysis() {
      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversation: toAnalyzableConversation(conversation!) }),
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Analysis request failed.");

        const result = analysisApiResponseSchema.parse(await response.json());
        if (!controller.signal.aborted) {
          setResolvedState({
            status: "ready",
            conversationId: conversation!.id,
            ...result,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResolvedState({
            status: "error",
            conversationId: conversation!.id,
            message: "Conversation analysis is temporarily unavailable.",
          });
        }
      }
    }

    void loadAnalysis();
    return () => controller.abort();
  }, [conversation, requestVersion]);

  const retry = useCallback(() => setRequestVersion((value) => value + 1), []);
  const state: ConversationAnalysisState =
    resolvedState?.conversationId === conversationId
      ? resolvedState
      : { status: "loading", conversationId };

  return { state, retry };
}

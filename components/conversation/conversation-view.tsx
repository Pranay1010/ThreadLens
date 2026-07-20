"use client";

import { useEffect, useRef } from "react";

import type { AnswerSource } from "@/lib/qa/schema";
import type { Conversation } from "@/types/conversation";
import type { MarketWidgetState } from "@/components/widgets/widget-state";
import type { ConversationAnalysisState } from "@/components/hooks/use-conversation-analysis";
import type { WidgetData } from "@/lib/analysis/schema";

import { WidgetRenderer } from "@/components/widgets/widget-renderer";
import { AskConversation } from "./ask-conversation";
import { ConversationIndex } from "./conversation-index";
import { ConversationMessage } from "./conversation-message";

interface ConversationViewProps {
  conversation: Conversation;
  suggestedWidget: "market" | "software" | "travel" | "job" | "none";
  marketState?: MarketWidgetState;
  widgetData?: WidgetData;
  analysisState: ConversationAnalysisState;
  onRetryAnalysis: () => void;
  onQuestionStarted: (question: string) => void;
  onAnswerReceived: (answer: string, sources: AnswerSource[], modelLabel: string) => void;
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function ConversationView({
  conversation,
  suggestedWidget,
  marketState,
  widgetData,
  analysisState,
  onRetryAnalysis,
  onQuestionStarted,
  onAnswerReceived,
}: ConversationViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const previousConversationIdRef = useRef(conversation.id);
  const previousMessageCountRef = useRef(conversation.messages.length);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (previousConversationIdRef.current !== conversation.id) {
      container.scrollTop = 0;
      previousConversationIdRef.current = conversation.id;
    } else if (conversation.messages.length > previousMessageCountRef.current) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }

    previousMessageCountRef.current = conversation.messages.length;
  }, [conversation.id, conversation.messages.length]);

  return (
    <div className="flex min-h-0 flex-1 flex-col" key={conversation.id}>
      <div ref={scrollContainerRef} id="conversation-content" tabIndex={-1} className="min-h-0 flex-1 scroll-mt-4 overflow-y-auto outline-none">
        <div className="mx-auto w-full max-w-[56rem] px-5 pb-16 pt-7 sm:px-8 sm:pt-9 lg:px-10">
          <WidgetRenderer suggestedWidget={suggestedWidget} marketState={marketState} widgetData={widgetData} />
          <ConversationIndex
            conversation={conversation}
            state={analysisState}
            onRetry={onRetryAnalysis}
          />

          <div className="mb-10 mt-9 border-b border-black/[0.07] pb-7 dark:border-white/[0.08]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-neutral-500 dark:text-neutral-400">
              Stocks · Conversation
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-neutral-900 dark:text-neutral-50 sm:text-[1.75rem]">
              {conversation.title}
            </h1>
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              {conversation.messages.length} messages · Updated {formatUpdatedAt(conversation.updatedAt)}
            </p>
          </div>

          <div className="space-y-9 sm:space-y-10">
            {conversation.messages.map((message) => (
              <ConversationMessage key={message.id} message={message} />
            ))}
          </div>

          <p className="mt-16 text-center text-[11px] text-neutral-400 dark:text-neutral-500">
            Demo conversation · Information shown is illustrative
          </p>
        </div>
      </div>
      <AskConversation
        key={conversation.id}
        conversation={conversation}
        onQuestionStarted={onQuestionStarted}
        onAnswerReceived={onAnswerReceived}
      />
    </div>
  );
}

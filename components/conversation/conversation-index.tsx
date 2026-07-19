"use client";

import { useState } from "react";

import type { ConversationAnalysisState } from "@/components/hooks/use-conversation-analysis";
import { getDiscussionPointTargetId } from "@/lib/conversation-indexing";
import type { Conversation } from "@/types/conversation";

interface ConversationIndexProps {
  conversation: Conversation;
  state: ConversationAnalysisState;
  onRetry: () => void;
}

export function ConversationIndex({ conversation, state, onRetry }: ConversationIndexProps) {
  const [isOpen, setIsOpen] = useState(true);

  const jumpToMessage = (targetId?: string) => {
    if (!targetId) return;
    setIsOpen(false);

    window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      if (!target) return;

      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
      target.focus({ preventScroll: true });
    });
  };

  if (state.status === "loading") {
    return (
      <section
        aria-label="Loading conversation index"
        aria-busy="true"
        className="mt-4 rounded-2xl border border-black/[0.07] bg-white/60 px-5 py-4 dark:border-white/[0.08] dark:bg-white/[0.025]"
      >
        <div className="flex items-center gap-3">
          <div className="h-4 w-32 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-4 w-16 animate-pulse rounded-full bg-neutral-100 dark:bg-neutral-800" />
        </div>
        <div className="mt-3 h-3 w-4/5 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-black/[0.07] bg-white/60 px-5 py-4 dark:border-white/[0.08] dark:bg-white/[0.025]">
        <div>
          <p className="text-sm font-semibold">Conversation Index unavailable</p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{state.message}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium transition hover:bg-black/[0.04] dark:border-white/10 dark:hover:bg-white/[0.06]"
        >
          Retry
        </button>
      </section>
    );
  }

  const { analysis } = state;

  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-black/[0.07] bg-white/60 dark:border-white/[0.08] dark:bg-white/[0.025]">
      <button
        data-testid="conversation-index-toggle"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="flex h-[5.5rem] w-full items-center gap-3 px-5 text-left transition hover:bg-black/[0.025] dark:hover:bg-white/[0.025]"
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-neutral-900 text-[11px] font-semibold text-white dark:bg-white dark:text-neutral-900">
          {analysis.discussionPoints.length}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
              Conversation Index
            </span>
            <span className="rounded-full bg-black/[0.045] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">
              {state.source === "openai" ? "GPT-5.6" : "Demo analysis"}
            </span>
          </span>
          <span className="mt-1 block truncate text-xs text-neutral-500 dark:text-neutral-400">
            {analysis.summary}
          </span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className={`size-4 shrink-0 text-neutral-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
        </svg>
      </button>

      {isOpen ? (
        <div data-testid="conversation-index-panel" className="h-44 overflow-y-auto overscroll-contain border-t border-black/[0.055] px-3 py-2 dark:border-white/[0.065] sm:pl-12">
          <ul className="space-y-0.5">
            {analysis.discussionPoints.map((point, index) => {
              const targetId = getDiscussionPointTargetId(
                conversation,
                point,
                index,
                analysis.discussionPoints.length,
              );

              return (
                <li key={point}>
                  <button
                    type="button"
                    disabled={!targetId}
                    onClick={() => jumpToMessage(targetId)}
                    className="group flex w-full gap-3 rounded-lg px-3 py-2 text-left text-[13px] leading-5 text-neutral-600 transition hover:bg-black/[0.035] hover:text-neutral-950 disabled:cursor-default dark:text-neutral-300 dark:hover:bg-white/[0.045] dark:hover:text-white"
                  >
                    <span className="mt-[0.48rem] size-1 shrink-0 rounded-full bg-amber-500 transition-transform group-hover:scale-150" />
                    <span className="flex-1">{point}</span>
                    <span aria-hidden="true" className="mt-0.5 text-neutral-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-neutral-600">
                      ↓
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

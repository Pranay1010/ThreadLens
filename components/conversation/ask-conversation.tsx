"use client";

import { useRef, useState, type FormEvent } from "react";

import { getDemoQuestions } from "@/lib/demo-questions";
import { toAnalyzableConversation } from "@/lib/conversation-payload";
import { askConversationResponseSchema } from "@/lib/qa/schema";
import type { AnswerSource } from "@/lib/qa/schema";
import type { Conversation } from "@/types/conversation";

interface AskConversationProps {
  conversation: Conversation;
  onQuestionStarted: (question: string) => void;
  onAnswerReceived: (answer: string, sources: AnswerSource[], modelLabel: string) => void;
}

export function AskConversation({
  conversation,
  onQuestionStarted,
  onAnswerReceived,
}: AskConversationProps) {
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const demoQuestions = getDemoQuestions(conversation.id);

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (trimmedQuestion.length < 2 || isSubmitting) return;

    setIsSubmitting(true);
    setError(undefined);
    setHasSubmitted(true);
    setQuestion("");
    onQuestionStarted(trimmedQuestion);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation: toAnalyzableConversation(conversation),
          question: trimmedQuestion,
        }),
      });

      if (!response.ok) throw new Error("Question request failed.");

      const result = askConversationResponseSchema.parse(await response.json());
      onAnswerReceived(
        result.answer,
        result.sources ?? [],
        result.source === "openai"
          ? result.sources?.length
            ? "GPT-5.6 · Web"
            : "GPT-5.6"
          : "Demo retrieval",
      );
    } catch {
      setError("I couldn't complete that response. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="shrink-0 border-t border-black/[0.06] bg-[color:var(--surface-translucent)] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl dark:border-white/[0.07] sm:px-6">
      <div className="mx-auto max-w-[52rem]">
        {error ? <p role="alert" className="mb-2 px-1 text-xs text-rose-600 dark:text-rose-400">{error}</p> : null}

        {!hasSubmitted && !question && demoQuestions.length > 0 ? (
          <div aria-label="Suggested questions" className="demo-prompts mb-2 flex gap-2 overflow-x-auto pb-0.5">
            {demoQuestions.map((demoQuestion) => (
              <button
                key={demoQuestion}
                type="button"
                onClick={() => {
                  setQuestion(demoQuestion);
                  inputRef.current?.focus();
                }}
                className="shrink-0 rounded-full border border-black/[0.08] bg-white/70 px-3 py-1.5 text-[11px] font-medium text-neutral-600 transition hover:border-black/15 hover:text-neutral-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:border-white/20 dark:hover:text-white"
              >
                {demoQuestion}
              </button>
            ))}
          </div>
        ) : null}

        <form aria-busy={isSubmitting} onSubmit={submitQuestion} className="relative flex items-center rounded-2xl border border-black/[0.11] bg-white p-1.5 pl-4 shadow-[0_5px_22px_rgba(0,0,0,0.07)] transition focus-within:border-black/20 dark:border-white/[0.12] dark:bg-[#292929] dark:focus-within:border-white/25">
          <label htmlFor={`ask-${conversation.id}`} className="sr-only">
            Ask this conversation
          </label>
          <input
            ref={inputRef}
            id={`ask-${conversation.id}`}
            aria-describedby={`ask-help-${conversation.id}`}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask this conversation"
            maxLength={500}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
          />
          <button
            type="submit"
            disabled={question.trim().length < 2 || isSubmitting}
            aria-label={isSubmitting ? "Asking conversation" : "Ask question"}
            className="ml-2 grid size-9 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-30 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {isSubmitting ? (
              <>
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span className="sr-only">Asking conversation</span>
              </>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
                <path d="M10 15V5m0 0L6.5 8.5M10 5l3.5 3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
              </svg>
            )}
          </button>
        </form>
        <p id={`ask-help-${conversation.id}`} className="mt-1.5 text-center text-[9px] text-neutral-400 dark:text-neutral-500">
          Uses conversation context · searches the web when needed
        </p>
      </div>
    </div>
  );
}

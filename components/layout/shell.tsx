"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

import { ConversationView } from "@/components/conversation/conversation-view";
import { useConversationAnalysis } from "@/components/hooks/use-conversation-analysis";
import { useMarketContext } from "@/components/hooks/use-market-context";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import type { MarketWidgetState } from "@/components/widgets/widget-state";
import type { AnswerSource } from "@/lib/qa/schema";
import type { Conversation } from "@/types/conversation";
import type { MarketQuote } from "@/types/market";
import type { Project } from "@/types/project";

import { ProjectSidebar } from "./project-sidebar";
import { ThreadLensMark } from "./threadlens-mark";

interface ShellProps {
  project: Project;
  conversations: Conversation[];
  marketQuote: MarketQuote | null;
  marketDataError?: string;
}

export function Shell({
  project,
  conversations,
  marketQuote,
  marketDataError,
}: ShellProps) {
  const [selectedConversationId, setSelectedConversationId] = useState(
    conversations[0]?.id ?? "",
  );
  const [conversationHistory, setConversationHistory] = useState(conversations);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileSidebarRef = useRef<HTMLDivElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);

  const selectedConversation = useMemo(
    () =>
      conversationHistory.find(({ id }) => id === selectedConversationId) ?? conversationHistory[0],
    [conversationHistory, selectedConversationId],
  );

  const appendQuestion = (conversationId: string, question: string) => {
    const createdAt = new Date().toISOString();
    setConversationHistory((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              updatedAt: createdAt,
              messages: [
                ...conversation.messages,
                {
                  id: `user-${crypto.randomUUID()}`,
                  role: "user" as const,
                  content: question,
                  createdAt,
                },
              ],
            }
          : conversation,
      ),
    );
  };

  const appendAnswer = (
    conversationId: string,
    answer: string,
    sources: AnswerSource[],
    modelLabel: string,
  ) => {
    const createdAt = new Date().toISOString();
    setConversationHistory((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              updatedAt: createdAt,
              messages: [
                ...conversation.messages,
                {
                  id: `assistant-${crypto.randomUUID()}`,
                  role: "assistant" as const,
                  content: answer,
                  createdAt,
                  sources,
                  modelLabel,
                },
              ],
            }
          : conversation,
      ),
    );
  };

  const { state: analysisState, retry: retryAnalysis } =
    useConversationAnalysis(selectedConversation);
  const fallbackWidget = selectedConversation?.id === "gold-price-outlook" ? "market" : "none";
  const suggestedWidget =
    analysisState.status === "ready"
      ? analysisState.analysis.suggestedWidget
      : fallbackWidget;
  const widgetData =
    analysisState.status === "ready"
      ? analysisState.analysis.widgetData
      : fallbackWidget === "market"
        ? { type: "market" as const }
        : { type: "none" as const };
  const primaryMarketEntity =
    analysisState.status === "ready"
      ? analysisState.analysis.entities.find(({ symbol }) => symbol)
      : selectedConversation?.id === "gold-price-outlook"
        ? { name: "Gold", type: "commodity" as const, symbol: "XAU" }
        : undefined;
  const contextualMarketState = useMarketContext(primaryMarketEntity);
  const showsMarketWidget = suggestedWidget === "market";
  const marketState: MarketWidgetState | undefined = showsMarketWidget
    ? contextualMarketState.status === "ready"
      ? { status: "ready", quote: contextualMarketState.quote }
      : contextualMarketState.status === "empty"
        ? {
            status: "empty",
            message: `No quote is available for ${primaryMarketEntity?.name ?? "this market"} right now.`,
          }
        : contextualMarketState.status === "error"
          ? primaryMarketEntity?.symbol === "XAU" && marketQuote
            ? { status: "ready", quote: marketQuote }
            : { status: "error", message: contextualMarketState.message }
          : primaryMarketEntity?.symbol === "XAU" && marketQuote
            ? { status: "ready", quote: marketQuote }
            : marketDataError
              ? { status: "error", message: marketDataError }
              : { status: "loading" }
    : undefined;

  useEffect(() => {
    if (!isMobileSidebarOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileSidebarOpen(false);
    };
    const opener = mobileMenuButtonRef.current;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    mobileCloseButtonRef.current?.focus();
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      opener?.focus();
    };
  }, [isMobileSidebarOpen]);

  const trapMobileSidebarFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;

    const focusableElements = mobileSidebarRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusableElements?.length) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  };

  const selectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    setIsMobileSidebarOpen(false);
  };

  if (!selectedConversation) {
    return (
      <main className="grid min-h-screen place-items-center bg-[var(--background)] px-6 text-center">
        <div>
          <h1 className="text-xl font-semibold">No conversations yet</h1>
          <p className="mt-2 text-sm text-neutral-500">Add a conversation fixture to open this project.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex h-dvh min-h-[32rem] overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
      <a
        href="#conversation-content"
        className="fixed left-4 top-3 z-[70] -translate-y-20 rounded-lg bg-neutral-950 px-3 py-2 text-sm font-medium text-white shadow-lg transition focus:translate-y-0 dark:bg-white dark:text-neutral-950"
      >
        Skip to conversation
      </a>
      <ProjectSidebar
        className="hidden lg:flex"
        project={project}
        conversations={conversationHistory}
        selectedConversationId={selectedConversation.id}
        onSelectConversation={selectConversation}
      />

      {isMobileSidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div
            ref={mobileSidebarRef}
            id="mobile-project-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Project navigation"
            onKeyDown={trapMobileSidebarFocus}
            className="relative h-full w-[min(88vw,20rem)] shadow-2xl"
          >
            <ProjectSidebar
              className="flex h-full w-full"
              project={project}
              conversations={conversationHistory}
              selectedConversationId={selectedConversation.id}
              onSelectConversation={selectConversation}
            />
            <button
              ref={mobileCloseButtonRef}
              type="button"
              aria-label="Close project navigation"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="absolute right-3 top-4 grid size-8 place-items-center rounded-lg text-neutral-500 transition hover:bg-black/[0.06] hover:text-neutral-900 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>
        </div>
      ) : null}

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center border-b border-black/[0.06] bg-[color:var(--surface-translucent)] px-4 backdrop-blur-xl dark:border-white/[0.07] sm:px-5">
          <button
            ref={mobileMenuButtonRef}
            type="button"
            aria-label="Open project navigation"
            aria-controls="mobile-project-navigation"
            aria-expanded={isMobileSidebarOpen}
            onClick={() => setIsMobileSidebarOpen(true)}
            className="mr-3 grid size-9 place-items-center rounded-lg text-neutral-600 transition hover:bg-black/[0.05] hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.07] dark:hover:text-white lg:hidden"
          >
            <MenuIcon className="size-5" />
          </button>

          <div className="mr-3 lg:hidden">
            <ThreadLensMark />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>{project.name}</span>
              <span aria-hidden="true">/</span>
              <span>Conversation</span>
            </div>
            <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
              {selectedConversation.title}
            </p>
          </div>

          <div aria-live="polite" className="ml-3 hidden items-center gap-1.5 rounded-full border border-black/[0.07] bg-white/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-400 sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {analysisState.status === "ready" && analysisState.source === "openai"
              ? "GPT-5.6 live"
              : "Fixture mode"}
          </div>
        </header>

        <ConversationView
          conversation={selectedConversation}
          suggestedWidget={suggestedWidget}
          marketState={marketState}
          widgetData={widgetData}
          analysisState={analysisState}
          onRetryAnalysis={retryAnalysis}
          onQuestionStarted={(question) => appendQuestion(selectedConversation.id, question)}
          onAnswerReceived={(answer, sources, modelLabel) =>
            appendAnswer(selectedConversation.id, answer, sources, modelLabel)
          }
        />
      </section>
    </main>
  );
}

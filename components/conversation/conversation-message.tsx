import { SparkleIcon } from "@/components/ui/icons";
import type { ConversationMessage as ConversationMessageType } from "@/types/conversation";

interface ConversationMessageProps {
  message: ConversationMessageType;
}

export function ConversationMessage({ message }: ConversationMessageProps) {
  const focusClasses =
    "scroll-mt-24 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500/55 focus:ring-offset-4 focus:ring-offset-[var(--background)]";

  if (message.role === "user") {
    return (
      <article
        id={`message-${message.id}`}
        tabIndex={-1}
        aria-label="You"
        className={`flex justify-end pl-10 sm:pl-24 ${focusClasses}`}
      >
        <div className="max-w-[36rem] rounded-[1.4rem] rounded-br-md bg-[#ecece7] px-4 py-3 text-[15px] leading-6 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-100">
          {message.content}
        </div>
      </article>
    );
  }

  return (
    <article
      id={`message-${message.id}`}
      tabIndex={-1}
      aria-label="ThreadLens assistant"
      className={`flex gap-3 pr-2 sm:gap-4 sm:pr-12 ${focusClasses}`}
    >
      <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-black/10 bg-white text-neutral-700 shadow-sm dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-200">
        <SparkleIcon className="size-3.5" />
      </div>
      <div className="min-w-0 pt-0.5">
        <div className="mb-1.5 flex items-center gap-2">
          <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-100">ThreadLens AI</p>
          {message.modelLabel ? (
            <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-neutral-400 dark:text-neutral-500">
              {message.modelLabel}
            </span>
          ) : null}
        </div>
        <p className="whitespace-pre-wrap text-[15px] leading-7 text-neutral-700 dark:text-neutral-200">
          {message.content}
        </p>
        {message.sources?.length ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-neutral-400 dark:text-neutral-500">
              Sources
            </span>
            {message.sources.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="max-w-48 truncate rounded-full border border-black/[0.07] bg-black/[0.025] px-2.5 py-1 text-[10px] text-neutral-600 underline-offset-2 hover:underline dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-neutral-300"
              >
                {source.title}
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

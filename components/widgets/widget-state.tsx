import type { MarketQuote } from "@/types/market";

export type MarketWidgetState =
  | { status: "loading" }
  | { status: "ready"; quote: MarketQuote }
  | { status: "empty"; message?: string }
  | { status: "error"; message: string };

interface WidgetStateCardProps {
  state: Exclude<MarketWidgetState, { status: "ready" }>;
}

export function WidgetStateCard({ state }: WidgetStateCardProps) {
  if (state.status === "loading") {
    return (
      <section
        aria-label="Loading market context"
        aria-busy="true"
        className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-5 shadow-[0_8px_30px_rgba(35,31,24,0.04)] dark:border-white/[0.09] dark:bg-[#222]"
      >
        <div className="h-3 w-24 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-700" />
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <div className="h-6 w-32 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-700" />
            <div className="mt-4 h-9 w-40 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-700" />
            <div className="mt-3 h-4 w-28 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
          </div>
          <div className="h-24 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-800" />
        </div>
      </section>
    );
  }

  const isError = state.status === "error";

  return (
    <section
      role="status"
      className="rounded-2xl border border-black/[0.08] bg-white px-5 py-6 shadow-[0_8px_30px_rgba(35,31,24,0.04)] dark:border-white/[0.09] dark:bg-[#222]"
    >
      <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
        {isError ? "Market context unavailable" : "No market context found"}
      </p>
      <p className="mt-1.5 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
        {state.message ?? "This conversation does not have market data to display."}
      </p>
    </section>
  );
}

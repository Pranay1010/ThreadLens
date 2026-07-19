import type { MarketQuote } from "@/types/market";

import { MarketChart } from "./market-chart";

interface MarketWidgetProps {
  quote: MarketQuote;
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
  }).format(new Date(value));
}

export function MarketWidget({ quote }: MarketWidgetProps) {
  const isPositive = quote.change >= 0;
  const movementColor = isPositive
    ? "text-emerald-700 dark:text-emerald-400"
    : "text-rose-600 dark:text-rose-400";
  const sign = isPositive ? "+" : "−";
  const startingPrice = quote.history[0]?.value ?? quote.price;
  const trendChangePercent = ((quote.price - startingPrice) / startingPrice) * 100;
  const trendSign = trendChangePercent >= 0 ? "+" : "−";
  const assetMark = quote.symbol === "XAU" ? "Au" : quote.symbol === "XAG" ? "Ag" : quote.symbol.slice(0, 2);
  const sourceLabel = quote.source === "live" ? "Live" : "Simulated";

  return (
    <section
      data-testid="market-widget"
      aria-label={`${quote.name} market context`}
      className="h-[5.5rem] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_35px_rgba(48,38,20,0.055)] dark:border-white/[0.09] dark:bg-[#222]"
    >
      <div className="grid h-full grid-cols-[auto_auto_minmax(5.5rem,1fr)] items-center gap-3 px-4 sm:grid-cols-[10rem_11rem_minmax(10rem,1fr)] sm:gap-5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-8 shrink-0 place-items-center rounded-full border border-[#d6ad4c]/25 bg-gradient-to-br from-[#fff5c9] to-[#d5a62e] text-[9px] font-bold text-[#6b4b08] shadow-inner dark:from-[#8c6a20] dark:to-[#4e370d] dark:text-[#fff2bf]">
            {assetMark}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                {quote.name}
              </h2>
              <span className={`hidden rounded-full px-1.5 py-0.5 text-[7px] font-semibold uppercase tracking-[0.08em] sm:inline ${
                quote.source === "live"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
              }`}>
                {sourceLabel}
              </span>
            </div>
            <p className="truncate text-[9px] font-medium uppercase tracking-[0.08em] text-neutral-400 dark:text-neutral-500">
              {quote.symbol} · {quote.currency}
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <p className="truncate text-lg font-semibold tracking-[-0.035em] text-neutral-950 dark:text-white sm:text-xl">
            {formatCurrency(quote.price, quote.currency)}
          </p>
          <p className={`truncate text-[10px] font-semibold sm:text-xs ${movementColor}`}>
            {sign}{formatCurrency(Math.abs(quote.change), quote.currency)} ({sign}
            {Math.abs(quote.changePercent).toFixed(2)}%)
          </p>
        </div>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-neutral-400 dark:text-neutral-500">
              7D trend
            </p>
            <p className={`text-[9px] font-semibold ${movementColor}`}>
              {trendSign}{Math.abs(trendChangePercent).toFixed(2)}%
            </p>
          </div>
          <MarketChart data={quote.history} isPositive={isPositive} assetName={quote.name} />
          <p className="truncate text-[8px] text-neutral-400 dark:text-neutral-500">
            Updated {formatUpdatedAt(quote.updatedAt)}
          </p>
        </div>
      </div>
    </section>
  );
}

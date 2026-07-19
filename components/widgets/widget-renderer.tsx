import { MarketWidget } from "./market-widget";
import type { MarketWidgetState } from "./widget-state";
import { WidgetStateCard } from "./widget-state";

interface WidgetRendererProps {
  suggestedWidget: "market" | "none";
  marketState?: MarketWidgetState;
}

export function WidgetRenderer({ suggestedWidget, marketState }: WidgetRendererProps) {
  if (suggestedWidget === "none") return null;

  if (!marketState) {
    return <WidgetStateCard state={{ status: "empty" }} />;
  }

  if (marketState.status === "ready") {
    return <MarketWidget quote={marketState.quote} />;
  }

  return <WidgetStateCard state={marketState} />;
}

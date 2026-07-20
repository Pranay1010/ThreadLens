import { MarketWidget } from "./market-widget";
import { ContextWidget } from "./context-widget";
import type { WidgetData } from "@/lib/analysis/schema";
import type { MarketWidgetState } from "./widget-state";
import { WidgetStateCard } from "./widget-state";

interface WidgetRendererProps {
  suggestedWidget: "market" | "software" | "travel" | "job" | "none";
  marketState?: MarketWidgetState;
  widgetData?: WidgetData;
}

export function WidgetRenderer({ suggestedWidget, marketState, widgetData }: WidgetRendererProps) {
  if (suggestedWidget === "none") return null;

  if (widgetData && widgetData.type !== "market" && widgetData.type !== "none") {
    return <ContextWidget data={widgetData} />;
  }

  if (!marketState) {
    return <WidgetStateCard state={{ status: "empty" }} />;
  }

  if (marketState.status === "ready") {
    return <MarketWidget quote={marketState.quote} />;
  }

  return <WidgetStateCard state={marketState} />;
}

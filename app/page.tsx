import { Shell } from "@/components/layout/shell";
import { getProjectConversations, projects } from "@/lib/fixtures";
import { getMarketQuote } from "@/lib/market/adapter";
import { mockMarketProvider } from "@/lib/market/mock-market-provider";

export default async function Home() {
  const stocksProject = projects.find(({ id }) => id === "stocks") ?? projects[0];

  if (!stocksProject) {
    return <main>No project fixtures found.</main>;
  }

  const marketResult = await getMarketQuote("XAU", mockMarketProvider)
    .then((quote) => ({ quote, error: undefined }))
    .catch(() => ({
      quote: null,
      error: "The market data provider could not be reached. Try again shortly.",
    }));

  return (
    <Shell
      project={stocksProject}
      conversations={getProjectConversations(stocksProject)}
      marketQuote={marketResult.quote}
      marketDataError={marketResult.error}
    />
  );
}

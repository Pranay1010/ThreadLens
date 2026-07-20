import fallbackFixture from "@/data/analysis-fallbacks.json";

import type { AnalyzableConversation } from "./api-schema";
import {
  conversationAnalysisSchema,
  type ConversationAnalysis,
} from "./schema";
import { z } from "zod";

const fallbackAnalyses = z
  .record(z.string(), conversationAnalysisSchema)
  .parse(fallbackFixture);

const recognizedMarkets = [
  { pattern: /\b(gold|xau)\b/i, name: "Gold", type: "commodity" as const, symbol: "XAU" },
  { pattern: /\b(silver|xag)\b/i, name: "Silver", type: "commodity" as const, symbol: "XAG" },
  { pattern: /\b(nvidia|nvda)\b/i, name: "NVIDIA", type: "equity" as const, symbol: "NVDA" },
  { pattern: /\b(tesla|tsla)\b/i, name: "Tesla", type: "equity" as const, symbol: "TSLA" },
];

function getSelectedFlightAnalysis(conversation: AnalyzableConversation): ConversationAnalysis | null {
  const text = conversation.messages.map(({ content }) => content).join("\n");
  if (!/(?:\b(?:RDU|DFW)\b|departure:\s*\d)/i.test(text)) return null;

  const flightNumber = text.match(/\b(?:American Airlines\s+)?([A-Z]{2}\d{2,4})\b/i)?.[1]?.toUpperCase();
  const route = text.match(/\b([A-Z]{3})\s*(?:to|→|-)\s*([A-Z]{3})\b/i);
  const origin = route?.[1]?.toUpperCase() ?? (text.match(/\bDFW\b/i) ? "DFW" : "Not discussed");
  const destination = route?.[2]?.toUpperCase() ?? (text.match(/\bRDU\b/i) ? "RDU" : "Not discussed");
  const date = text.match(/\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+([A-Z][a-z]+\s+\d{1,2},\s+\d{4})/i)?.[1]
    ?? text.match(/\b([A-Z][a-z]+\s+\d{1,2},\s+\d{4})/i)?.[1];
  const departure = text.match(/departure:\s*(\d{1,2}):(\d{2})\s*([ap])\.?m\.?(?:\s*(CDT|CST|EDT|EST|PDT|PST))?/i);
  const offsetByZone: Record<string, string> = { CDT: "-05:00", CST: "-06:00", EDT: "-04:00", EST: "-05:00", PDT: "-07:00", PST: "-08:00" };
  let departureAt: string | null = null;

  if (date && departure) {
    const hour12 = Number(departure[1]);
    const minutes = departure[2];
    const hour24 = (hour12 % 12) + (departure[3].toLowerCase() === "p" ? 12 : 0);
    const parsedDate = new Date(`${date} UTC`);
    const datePart = Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString().slice(0, 10);
    const offset = offsetByZone[departure[4]?.toUpperCase() ?? ""] ?? "-05:00";
    if (datePart) departureAt = `${datePart}T${String(hour24).padStart(2, "0")}:${minutes}:00${offset}`;
  }

  return conversationAnalysisSchema.parse({
    category: "travel",
    title: "Selected flight",
    entities: [
      { name: origin, type: "other", symbol: null },
      { name: destination, type: "other", symbol: null },
    ],
    summary: `The latest conversation selected ${flightNumber ?? "a flight"} from ${origin} to ${destination}${date ? ` on ${date}` : ""}.`,
    discussionPoints: [
      `Selected ${flightNumber ?? "a flight"} from ${origin} to ${destination}`,
      date ? `Confirmed departure date: ${date}` : "Departure date still needed",
      departureAt ? "Added a live departure countdown" : "Waiting for an exact departure time",
    ],
    suggestedWidget: "travel",
    widgetData: {
      type: "travel",
      destination: destination === "RDU" ? "Raleigh-Durham (RDU)" : destination,
      weather: "Live weather not checked",
      tripCountdown: departureAt ? "Countdown active" : "Departure time needed",
      flightStatus: `${flightNumber ?? "Flight"} · ${departureAt ? "Selected" : "Planning"}`,
      hotel: "Not discussed",
      departureAt,
    },
    confidence: departureAt ? 0.94 : 0.77,
  });
}

export function getFallbackAnalysis(
  conversation: AnalyzableConversation,
): ConversationAnalysis {
  const fixture = fallbackAnalyses[conversation.id];
  const selectedFlight = getSelectedFlightAnalysis(conversation);
  if (selectedFlight) return selectedFlight;
  const latestUserMessage = conversation.messages.findLast(({ role }) => role === "user");
  const latestMarket = latestUserMessage
    ? recognizedMarkets.find(({ pattern }) => pattern.test(latestUserMessage.content))
    : undefined;

  if (fixture && !latestMarket) return fixture;

  if (fixture && latestMarket) {
    const previousPoints = fixture?.discussionPoints ?? [];
    return conversationAnalysisSchema.parse({
      category: "finance",
      title: `${latestMarket.name} Market Context`,
      entities: [
        {
          name: latestMarket.name,
          type: latestMarket.type,
          symbol: latestMarket.symbol,
        },
        ...(fixture?.entities.filter(({ symbol }) => symbol !== latestMarket.symbol) ?? []),
      ],
      summary: `The conversation now includes a request for current ${latestMarket.name} market information alongside its earlier discussion.`,
      discussionPoints: [
        ...previousPoints.slice(0, 6),
        `Asked: ${latestUserMessage?.content.slice(0, 150)}`,
      ].slice(-7),
      suggestedWidget: "market",
      widgetData: { type: "market" },
      confidence: 0.92,
    });
  }

  return conversationAnalysisSchema.parse({
    category: "general",
    title: conversation.title,
    entities: [],
    summary: `The conversation discussed ${conversation.title.toLowerCase()}.`,
    discussionPoints: [`Discussed ${conversation.title}`],
    suggestedWidget: "none",
    widgetData: { type: "none" },
    confidence: 0.6,
  });
}

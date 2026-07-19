import type { AnalyzableConversation } from "@/lib/analysis/api-schema";

import { groundedAnswerSchema } from "./schema";

const STOP_WORDS = new Set([
  "about",
  "could",
  "from",
  "have",
  "should",
  "that",
  "the",
  "this",
  "what",
  "when",
  "where",
  "which",
  "with",
  "would",
]);

const goldAnswers = [
  {
    terms: ["driver", "driving", "why", "moved"],
    answer:
      "The conversation attributed gold's strength to expectations for easier monetary policy, central-bank buying, geopolitical uncertainty, and demand for a hedge. It also noted that firm real yields and a stronger dollar can work against gold.",
  },
  {
    terms: ["support", "level", "pullback"],
    answer:
      "The conversation did not give exact price targets. It suggested watching the prior breakout area, the 50-day moving average, and the last major consolidation zone as potential support references.",
  },
  {
    terms: ["costco", "bar", "physical", "premium", "storage"],
    answer:
      "The conversation described Costco bars as a convenient physical-gold option when the premium over spot is competitive. It also emphasized resale spreads, storage, insurance, and lower liquidity compared with an exchange-traded product.",
  },
  {
    terms: ["fall", "down", "downside", "premature", "risk"],
    answer:
      "Yes—the conversation said gold could fall if real yields rise, the dollar strengthens, or safe-haven demand fades. For long-term diversification, it suggested staged purchases instead of relying on one perfect entry.",
  },
  {
    terms: ["bull", "bullish", "bear", "bearish", "outlook"],
    answer:
      "The bullish case was sustained official-sector demand, eventual rate cuts, and renewed ETF inflows. The bearish case was sticky inflation, restrictive policy, and a stronger dollar drawing investors toward yielding assets.",
  },
];

function keywords(value: string): string[] {
  return value
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter((word) => word.length > 2 && !STOP_WORDS.has(word)) ?? [];
}

function excerpt(value: string): string {
  const sentences = value.match(/[^.!?]+[.!?]+/g) ?? [value];
  return sentences.slice(0, 2).join(" ").trim().slice(0, 900);
}

export function getGroundedFallbackAnswer(
  conversation: AnalyzableConversation,
  question: string,
): string {
  const normalizedQuestion = question.trim().toLowerCase();

  if (/\b(is this working|does this work|is it working)\b/.test(normalizedQuestion)) {
    return "Yes—ThreadLens is working. I can answer normal questions and use this conversation as context when it is relevant.";
  }

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!.?\s]*$/.test(normalizedQuestion)) {
    return "Hello! Ask me anything, or ask a follow-up about the conversation above.";
  }

  if (/^(thanks|thank you|thx)[!.?\s]*$/.test(normalizedQuestion)) {
    return "You're welcome!";
  }

  if (/\b(silver|xag)\b/.test(normalizedQuestion) && /\b(price|quote|trading|today|current)\b/.test(normalizedQuestion)) {
    return "The demo market feed currently shows silver (XAG) at $56.37, up $0.82 (+1.48%) for the latest session. The market widget has switched to silver so you can see its seven-day trend and update time.";
  }

  if (/\b(nvidia|nvda)\b/.test(normalizedQuestion) && /\b(price|quote|trading|today|current)\b/.test(normalizedQuestion)) {
    return "The demo market feed currently shows NVIDIA (NVDA) at $183.45, up $2.31 (+1.28%) for the latest session. The widget above now reflects NVIDIA's market context.";
  }

  if (/\b(tesla|tsla)\b/.test(normalizedQuestion) && /\b(price|quote|trading|today|current)\b/.test(normalizedQuestion)) {
    return "The demo market feed currently shows Tesla (TSLA) at $326.10, down $4.25 (−1.29%) for the latest session. The widget above now reflects Tesla's market context.";
  }

  const questionWords = keywords(question);

  if (conversation.id === "gold-price-outlook") {
    const knownAnswer = goldAnswers.find(({ terms }) =>
      terms.some((term) => questionWords.includes(term)),
    );
    if (knownAnswer) return groundedAnswerSchema.parse(knownAnswer.answer);
  }

  const scoredMessages = conversation.messages
    .filter(({ role }) => role === "assistant")
    .map((message) => {
      const messageWords = new Set(keywords(message.content));
      const score = questionWords.filter((word) => messageWords.has(word)).length;
      return { message, score };
    })
    .sort((a, b) => b.score - a.score);
  const bestMatch = scoredMessages[0];

  if (!bestMatch || bestMatch.score === 0) {
    return "That was not discussed in this conversation.";
  }

  return groundedAnswerSchema.parse(`The conversation explained: ${excerpt(bestMatch.message.content)}`);
}

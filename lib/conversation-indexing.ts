import type { Conversation, ConversationMessage } from "@/types/conversation";

const STOP_WORDS = new Set([
  "about",
  "asked",
  "considered",
  "discussed",
  "during",
  "from",
  "into",
  "looked",
  "possible",
  "reviewed",
  "that",
  "the",
  "their",
  "this",
  "with",
]);

function keywords(value: string): string[] {
  return (
    value
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter((word) => word.length > 2 && !STOP_WORDS.has(word)) ?? []
  );
}

interface ConversationExchange {
  targetMessage: ConversationMessage;
  content: string;
}

function getExchanges(conversation: Conversation): ConversationExchange[] {
  return conversation.messages.flatMap((message, index) => {
    if (message.role !== "user") return [];

    const response = conversation.messages[index + 1];
    return [
      {
        targetMessage: message,
        content: `${message.content} ${response?.role === "assistant" ? response.content : ""}`,
      },
    ];
  });
}

export function getDiscussionPointTargetId(
  conversation: Conversation,
  discussionPoint: string,
  pointIndex: number,
  pointCount: number,
): string | undefined {
  const exchanges = getExchanges(conversation);
  if (exchanges.length === 0) return undefined;

  const pointWords = keywords(discussionPoint);
  const ranked = exchanges
    .map((exchange, index) => {
      const exchangeWords = new Set(keywords(exchange.content));
      return {
        exchange,
        index,
        score: pointWords.filter((word) => exchangeWords.has(word)).length,
      };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const bestMatch = ranked[0];
  const fallbackIndex = Math.min(
    Math.floor((pointIndex * exchanges.length) / Math.max(pointCount, 1)),
    exchanges.length - 1,
  );
  const target = bestMatch && bestMatch.score > 0 ? bestMatch.exchange : exchanges[fallbackIndex];

  return target ? `message-${target.targetMessage.id}` : undefined;
}

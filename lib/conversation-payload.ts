import type { AnalyzableConversation } from "@/lib/analysis/api-schema";
import type { Conversation } from "@/types/conversation";

export function toAnalyzableConversation(
  conversation: Conversation,
): AnalyzableConversation {
  return {
    id: conversation.id,
    title: conversation.title,
    messages: conversation.messages.map(({ role, content }) => ({ role, content })),
  };
}

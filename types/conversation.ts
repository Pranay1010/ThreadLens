export type ConversationRole = "user" | "assistant";

export interface ConversationSource {
  title: string;
  url: string;
}

export interface ConversationMessage {
  id: string;
  role: ConversationRole;
  content: string;
  createdAt: string;
  sources?: ConversationSource[];
  modelLabel?: string;
}

export interface Conversation {
  id: string;
  projectId: string;
  title: string;
  updatedAt: string;
  messages: ConversationMessage[];
}

import { z } from "zod";

export const conversationEntitySchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  type: z.enum([
    "commodity",
    "equity",
    "fund",
    "index",
    "currency",
    "other",
  ]),
  symbol: z.string().trim().min(1).max(20).nullable(),
});

export const conversationAnalysisSchema = z.strictObject({
  category: z.enum(["finance", "general"]),
  title: z.string().trim().min(1).max(120),
  entities: z.array(conversationEntitySchema).max(12),
  summary: z.string().trim().min(1).max(500),
  discussionPoints: z.array(z.string().trim().min(1).max(180)).min(1).max(10),
  suggestedWidget: z.enum(["market", "none"]),
  confidence: z.number().min(0).max(1),
});

export type ConversationEntity = z.infer<typeof conversationEntitySchema>;
export type ConversationAnalysis = z.infer<typeof conversationAnalysisSchema>;

export function parseConversationAnalysis(input: unknown): ConversationAnalysis {
  return conversationAnalysisSchema.parse(input);
}

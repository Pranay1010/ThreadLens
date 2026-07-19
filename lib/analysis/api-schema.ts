import { z } from "zod";

import { conversationAnalysisSchema } from "./schema";

export const analyzableMessageSchema = z.strictObject({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(10_000),
});

export const analyzableConversationSchema = z.strictObject({
  id: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(120),
  messages: z.array(analyzableMessageSchema).min(1).max(100),
});

export const analyzeConversationRequestSchema = z.strictObject({
  conversation: analyzableConversationSchema,
});

export const analysisApiResponseSchema = z.strictObject({
  analysis: conversationAnalysisSchema,
  source: z.enum(["openai", "fixture"]),
  model: z.string().nullable(),
  warning: z.string().optional(),
});

export type AnalyzableConversation = z.infer<typeof analyzableConversationSchema>;
export type AnalysisApiResponse = z.infer<typeof analysisApiResponseSchema>;

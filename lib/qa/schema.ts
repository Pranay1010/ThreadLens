import { z } from "zod";

import { analyzableConversationSchema } from "@/lib/analysis/api-schema";

export const askConversationRequestSchema = z.strictObject({
  conversation: analyzableConversationSchema,
  question: z.string().trim().min(2).max(500),
});

export const groundedAnswerSchema = z.string().trim().min(1).max(2_000);

export const answerSourceSchema = z.strictObject({
  title: z.string().trim().min(1).max(300),
  url: z.url().refine((value) => value.startsWith("https://") || value.startsWith("http://")),
});

export const askConversationResponseSchema = z.strictObject({
  answer: groundedAnswerSchema,
  source: z.enum(["openai", "fixture"]),
  model: z.string().nullable(),
  sources: z.array(answerSourceSchema).max(6).optional(),
  warning: z.string().optional(),
});

export type AskConversationRequest = z.infer<typeof askConversationRequestSchema>;
export type AskConversationResponse = z.infer<typeof askConversationResponseSchema>;
export type AnswerSource = z.infer<typeof answerSourceSchema>;

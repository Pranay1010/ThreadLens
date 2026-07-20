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

const marketWidgetDataSchema = z.strictObject({ type: z.literal("market") });

const softwareWidgetDataSchema = z.strictObject({
  type: z.literal("software"),
  milestone: z.string().trim().min(1).max(100),
  progress: z.number().min(0).max(100),
  blockers: z.array(z.string().trim().min(1).max(120)).max(3),
  completedTasks: z.array(z.string().trim().min(1).max(120)).max(3),
  recentDecisions: z.array(z.string().trim().min(1).max(120)).max(3),
});

const travelWidgetDataSchema = z.strictObject({
  type: z.literal("travel"),
  destination: z.string().trim().min(1).max(100),
  weather: z.string().trim().min(1).max(100),
  tripCountdown: z.string().trim().min(1).max(80),
  flightStatus: z.string().trim().min(1).max(120),
  hotel: z.string().trim().min(1).max(120),
  departureAt: z.iso.datetime({ offset: true }).nullable(),
});

const jobWidgetDataSchema = z.strictObject({
  type: z.literal("job"),
  stage: z.string().trim().min(1).max(100),
  upcomingInterview: z.string().trim().min(1).max(120),
  resumeVersion: z.string().trim().min(1).max(80),
  actionItems: z.array(z.string().trim().min(1).max(120)).max(4),
});

const noneWidgetDataSchema = z.strictObject({ type: z.literal("none") });

export const widgetDataSchema = z.discriminatedUnion("type", [
  marketWidgetDataSchema,
  softwareWidgetDataSchema,
  travelWidgetDataSchema,
  jobWidgetDataSchema,
  noneWidgetDataSchema,
]);

export const conversationAnalysisSchema = z.strictObject({
  category: z.enum(["finance", "software", "travel", "job", "general"]),
  title: z.string().trim().min(1).max(120),
  entities: z.array(conversationEntitySchema).max(12),
  summary: z.string().trim().min(1).max(500),
  discussionPoints: z.array(z.string().trim().min(1).max(180)).min(1).max(10),
  suggestedWidget: z.enum(["market", "software", "travel", "job", "none"]),
  widgetData: widgetDataSchema,
  confidence: z.number().min(0).max(1),
});

export type ConversationEntity = z.infer<typeof conversationEntitySchema>;
export type ConversationAnalysis = z.infer<typeof conversationAnalysisSchema>;
export type WidgetData = z.infer<typeof widgetDataSchema>;

export function parseConversationAnalysis(input: unknown): ConversationAnalysis {
  return conversationAnalysisSchema.parse(input);
}

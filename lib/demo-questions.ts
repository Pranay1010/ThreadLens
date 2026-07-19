const demoQuestionsByConversation: Record<string, string[]> = {
  "gold-price-outlook": [
    "What support levels did we discuss?",
    "What were the tradeoffs of Costco gold bars?",
  ],
  "nvidia-valuation": [
    "What warning signs should I watch?",
    "Why is P/E not enough here?",
  ],
  "index-fund-comparison": [
    "Would holding both improve diversification?",
    "What matters more than small allocation differences?",
  ],
  "tesla-earnings": [
    "What is the earnings checklist?",
    "Which margins should I watch?",
  ],
};

export function getDemoQuestions(conversationId: string): string[] {
  return demoQuestionsByConversation[conversationId] ?? [];
}

import conversationsFixture from "@/data/conversations.json";
import projectsFixture from "@/data/projects.json";
import type { Conversation } from "@/types/conversation";
import type { Project } from "@/types/project";

export const conversations = conversationsFixture as Conversation[];
export const projects = projectsFixture as Project[];

export function getProjectConversations(project: Project): Conversation[] {
  const byId = new Map(conversations.map((conversation) => [conversation.id, conversation]));

  return project.conversationIds.flatMap((id) => {
    const conversation = byId.get(id);
    return conversation ? [conversation] : [];
  });
}

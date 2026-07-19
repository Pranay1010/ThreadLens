import type { Conversation } from "@/types/conversation";
import type { Project } from "@/types/project";

import { FolderIcon, MessageIcon } from "@/components/ui/icons";
import { ThreadLensMark } from "./threadlens-mark";

interface ProjectSidebarProps {
  className?: string;
  project: Project;
  conversations: Conversation[];
  selectedConversationId: string;
  onSelectConversation: (conversationId: string) => void;
}

export function ProjectSidebar({
  className = "",
  project,
  conversations,
  selectedConversationId,
  onSelectConversation,
}: ProjectSidebarProps) {
  return (
    <aside
      className={`min-h-0 w-[19rem] shrink-0 flex-col border-r border-black/[0.07] bg-[#f4f4f0] text-neutral-800 dark:border-white/[0.08] dark:bg-[#202020] dark:text-neutral-100 ${className}`}
    >
      <div className="flex h-16 items-center gap-3 px-4">
        <ThreadLensMark />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold tracking-tight">ThreadLens</p>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
            Independent prototype
          </p>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 pt-3">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
          Projects
        </p>

        <div className="mt-2">
          <div className="flex items-center gap-2 rounded-lg bg-black/[0.055] px-3 py-2.5 dark:bg-white/[0.07]">
            <FolderIcon className="size-[17px] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{project.name}</p>
              <p className="mt-0.5 truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                {conversations.length} conversations
              </p>
            </div>
          </div>

          <nav aria-label={`${project.name} conversations`} className="mt-1.5 space-y-0.5 pl-2">
            {conversations.map((conversation) => {
              const isSelected = conversation.id === selectedConversationId;

              return (
                <button
                  key={conversation.id}
                  type="button"
                  aria-current={isSelected ? "page" : undefined}
                  onClick={() => onSelectConversation(conversation.id)}
                  className={`group flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${
                    isSelected
                      ? "bg-white font-medium text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-neutral-700 dark:text-white"
                      : "text-neutral-600 hover:bg-black/[0.045] hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  <MessageIcon className="size-4 shrink-0 opacity-70" />
                  <span className="truncate">{conversation.title}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-black/[0.06] p-3 dark:border-white/[0.07]">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#ddd5c7] text-xs font-semibold text-[#5b4d39] dark:bg-[#4a4339] dark:text-[#e8dcc9]">
            TL
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">Build Week demo</p>
            <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">Local fixture mode</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

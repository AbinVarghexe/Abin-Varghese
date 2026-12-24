import { create } from "zustand";
import type { AnswerCard } from "@/lib/agent/answer-cards";
import type { AgentAction } from "@/lib/agent/tools";

/** What a reply shows besides its words. */
export interface ReplyVisuals {
  actions: AgentAction[];
  cards: AnswerCard[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  visuals?: ReplyVisuals;
}

interface JarvisState {
  isOpen: boolean;
  isThinking: boolean;
  isModelLoaded: boolean; // **New state for preloader sync**
  messages: Message[];
  openJarvis: () => void;
  /** A question another part of the page asked the agent to answer. */
  pendingQuestion: string | null;
  askJarvis: (question: string) => void;
  clearPendingQuestion: () => void;
  closeJarvis: () => void;
  setIsModelLoaded: (loaded: boolean) => void; // **New action**
  addMessage: (content: string, role: "user" | "assistant", visuals?: ReplyVisuals) => void;
  clearHistory: () => void;
  setThinking: (thinking: boolean) => void;
}

export const useJarvisStore = create<JarvisState>((set) => ({
  isOpen: false,
  isThinking: false,
  isModelLoaded: false, // Default to false
  messages: [
    {
      role: "assistant",
      content: "Hey! I'm Abin's AI agent. Ask me about his work, skills, projects or how to hire him.",
      timestamp: Date.now(),
    },
  ],
  openJarvis: () => set({ isOpen: true }),
  pendingQuestion: null,
  askJarvis: (question) => set({ isOpen: true, pendingQuestion: question }),
  clearPendingQuestion: () => set({ pendingQuestion: null }),
  closeJarvis: () => set({ isOpen: false }),
  setIsModelLoaded: (loaded) => set({ isModelLoaded: loaded }),
  addMessage: (content, role, visuals) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { role, content, timestamp: Date.now(), visuals },
      ],
    })),
  clearHistory: () =>
    set({
      messages: [
        {
          role: "assistant",
          content: "Fresh start! What would you like to know about Abin?",
          timestamp: Date.now(),
        },
      ],
    }),
  setThinking: (thinking) => set({ isThinking: thinking }),
}));

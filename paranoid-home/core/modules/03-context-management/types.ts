import type { UnifiedInputContext } from "../../shared/types";

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface SessionContext {
  sessionId: string;
  userId: string;
  startTime: string;
  messages: ConversationMessage[];
  contextState: {
    topicsDiscussed: string[];
    crisisFlagsRaised: number;
    userMoods: string[];
    // Memory tags for counseling continuity (Module 4)
    tags: string[];
  };
}

export type MemoryStoreAdapter = {
  saveSession(session: SessionContext): Promise<void>;
  getSession(sessionId: string): Promise<SessionContext | null>;
  appendMessage(sessionId: string, message: ConversationMessage): Promise<void>;
  updateContextState(sessionId: string, features: Partial<SessionContext["contextState"]>): Promise<void>;
};

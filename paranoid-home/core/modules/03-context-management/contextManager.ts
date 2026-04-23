import { SessionContext, ConversationMessage, MemoryStoreAdapter } from "./types";
import { v4 as uuidv4 } from "uuid";

/**
 * Module 3 - Context Management Engine
 * Handles session memory, short-term conversational context, and memory tags.
 * Acts as the bridge between Input (Module 1/2) and Counseling Engine (Module 4).
 */
export class ContextManager {
  private adapter: MemoryStoreAdapter;

  constructor(adapter: MemoryStoreAdapter) {
    this.adapter = adapter;
  }

  async initializeSession(userId: string): Promise<SessionContext> {
    const session: SessionContext = {
      sessionId: uuidv4(),
      userId,
      startTime: new Date().toISOString(),
      messages: [],
      contextState: {
        topicsDiscussed: [],
        crisisFlagsRaised: 0,
        userMoods: [],
        tags: [],
      },
    };
    await this.adapter.saveSession(session);
    return session;
  }

  async getContext(sessionId: string): Promise<SessionContext> {
    const session = await this.adapter.getSession(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }
    return session;
  }

  async addMessage(sessionId: string, message: Omit<ConversationMessage, "id" | "timestamp">): Promise<void> {
    const fullMsg: ConversationMessage = {
      ...message,
      id: uuidv4(),
      timestamp: new Date().toISOString(),
    };
    await this.adapter.appendMessage(sessionId, fullMsg);
  }

  async enrichContext(sessionId: string, features: { topics?: string[], crisisFlag?: boolean, primaryEmotion?: string }): Promise<void> {
    const session = await this.getContext(sessionId);
    const updates: Partial<SessionContext["contextState"]> = {};
    
    if (features.topics) {
      updates.topicsDiscussed = Array.from(new Set([...session.contextState.topicsDiscussed, ...features.topics]));
    }
    if (features.crisisFlag) {
      updates.crisisFlagsRaised = session.contextState.crisisFlagsRaised + 1;
    }
    if (features.primaryEmotion && features.primaryEmotion !== "neutral") {
      updates.userMoods = [...session.contextState.userMoods, features.primaryEmotion];
    }

    if (Object.keys(updates).length > 0) {
      await this.adapter.updateContextState(sessionId, updates);
    }
  }
}

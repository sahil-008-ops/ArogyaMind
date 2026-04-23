import { ContextManager } from "../../03-context-management/contextManager";
import { MemoryStoreAdapter, SessionContext, ConversationMessage } from "../../03-context-management/types";

class MockMemoryAdapter implements MemoryStoreAdapter {
  private store: Map<string, SessionContext> = new Map();

  async saveSession(session: SessionContext): Promise<void> {
    this.store.set(session.sessionId, session);
  }

  async getSession(sessionId: string): Promise<SessionContext | null> {
    return this.store.get(sessionId) || null;
  }

  async appendMessage(sessionId: string, message: ConversationMessage): Promise<void> {
    const session = this.store.get(sessionId);
    if (session) {
      session.messages.push(message);
    }
  }

  async updateContextState(sessionId: string, features: Partial<SessionContext["contextState"]>): Promise<void> {
    const session = this.store.get(sessionId);
    if (session) {
      session.contextState = { ...session.contextState, ...features };
    }
  }
}

describe("Context Manager", () => {
  it("should initialize a new session", async () => {
    const adapter = new MockMemoryAdapter();
    const manager = new ContextManager(adapter);
    
    const session = await manager.initializeSession("user-1");
    expect(session.userId).toBe("user-1");
    expect(session.messages.length).toBe(0);
    expect(session.sessionId).toBeDefined();
    expect(session.contextState.topicsDiscussed).toEqual([]);
  });

  it("should allow enriching context state", async () => {
    const adapter = new MockMemoryAdapter();
    const manager = new ContextManager(adapter);
    
    const session = await manager.initializeSession("user-2");
    
    await manager.enrichContext(session.sessionId, { topics: ["stress", "work"] });
    let updatedSession = await manager.getContext(session.sessionId);
    expect(updatedSession.contextState.topicsDiscussed).toContain("stress");
    
    await manager.enrichContext(session.sessionId, { crisisFlag: true });
    updatedSession = await manager.getContext(session.sessionId);
    expect(updatedSession.contextState.crisisFlagsRaised).toBe(1);
  });
});

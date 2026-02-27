import { db } from "./db";
import {
  chatSessions,
  messages,
  documents,
  type ChatSessionResponse,
  type MessageResponse,
  type DocumentResponse,
  type CreateChatSessionRequest,
  type UpdateChatSessionRequest,
  type CreateMessageRequest,
  type CreateDocumentRequest,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getChatSessions(): Promise<ChatSessionResponse[]>;
  getChatSession(id: number): Promise<ChatSessionResponse | undefined>;
  createChatSession(session: CreateChatSessionRequest): Promise<ChatSessionResponse>;
  updateChatSession(id: number, session: UpdateChatSessionRequest): Promise<ChatSessionResponse>;
  deleteChatSession(id: number): Promise<void>;

  getMessages(sessionId: number): Promise<MessageResponse[]>;
  createMessage(message: CreateMessageRequest & { sessionId: number }): Promise<MessageResponse>;

  getDocuments(): Promise<DocumentResponse[]>;
  createDocument(doc: CreateDocumentRequest): Promise<DocumentResponse>;
  deleteDocument(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getChatSessions(): Promise<ChatSessionResponse[]> {
    return await db.select().from(chatSessions).orderBy(chatSessions.createdAt);
  }

  async getChatSession(id: number): Promise<ChatSessionResponse | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return session;
  }

  async createChatSession(session: CreateChatSessionRequest): Promise<ChatSessionResponse> {
    const [newSession] = await db.insert(chatSessions).values(session).returning();
    return newSession;
  }

  async updateChatSession(id: number, session: UpdateChatSessionRequest): Promise<ChatSessionResponse> {
    const [updated] = await db
      .update(chatSessions)
      .set({ ...session, updatedAt: new Date() })
      .where(eq(chatSessions.id, id))
      .returning();
    return updated;
  }

  async deleteChatSession(id: number): Promise<void> {
    await db.delete(messages).where(eq(messages.sessionId, id));
    await db.delete(chatSessions).where(eq(chatSessions.id, id));
  }

  async getMessages(sessionId: number): Promise<MessageResponse[]> {
    return await db.select().from(messages).where(eq(messages.sessionId, sessionId)).orderBy(messages.createdAt);
  }

  async createMessage(message: CreateMessageRequest & { sessionId: number }): Promise<MessageResponse> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getDocuments(): Promise<DocumentResponse[]> {
    return await db.select().from(documents).orderBy(documents.createdAt);
  }

  async createDocument(doc: CreateDocumentRequest): Promise<DocumentResponse> {
    const [newDoc] = await db.insert(documents).values(doc).returning();
    return newDoc;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }
}

export const storage = new DatabaseStorage();

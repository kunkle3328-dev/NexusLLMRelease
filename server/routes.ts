import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.chatSessions.list.path, async (req, res) => {
    try {
      const sessions = await storage.getChatSessions();
      res.json(sessions);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  app.get(api.chatSessions.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const session = await storage.getChatSession(id);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch chat session" });
    }
  });

  app.post(api.chatSessions.create.path, async (req, res) => {
    try {
      const input = api.chatSessions.create.input.parse(req.body);
      const session = await storage.createChatSession(input);
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Failed to create chat session" });
    }
  });

  app.put(api.chatSessions.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.chatSessions.update.input.parse(req.body);
      const session = await storage.updateChatSession(id, input);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Failed to update chat session" });
    }
  });

  app.delete(api.chatSessions.delete.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteChatSession(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete chat session" });
    }
  });

  app.get(api.messages.list.path, async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messages = await storage.getMessages(sessionId);
      res.json(messages);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post(api.messages.create.path, async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const input = api.messages.create.input.parse(req.body);
      const message = await storage.createMessage({ ...input, sessionId });
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get(api.documents.list.path, async (req, res) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post(api.documents.create.path, async (req, res) => {
    try {
      const input = api.documents.create.input.parse(req.body);
      const doc = await storage.createDocument(input);
      res.status(201).json(doc);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  app.delete(api.documents.delete.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Basic streaming endpoint
  app.post(api.chat.stream.path, async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    res.write('data: {"content": "Backend integration for cloud models is pending..."}\n\n');
    res.write('data: {"done": true}\n\n');
    res.end();
  });

  return httpServer;
}

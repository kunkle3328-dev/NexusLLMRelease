import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertChatSession, type ChatSession } from "@shared/routes";

export function useChatSessions() {
  return useQuery({
    queryKey: [api.chatSessions.list.path],
    queryFn: async () => {
      const res = await fetch(api.chatSessions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch sessions");
      return api.chatSessions.list.responses[200].parse(await res.json());
    },
  });
}

export function useChatSession(id?: number) {
  return useQuery({
    queryKey: [api.chatSessions.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.chatSessions.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch session");
      return api.chatSessions.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateChatSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertChatSession) => {
      const res = await fetch(api.chatSessions.create.path, {
        method: api.chatSessions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create session");
      return api.chatSessions.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.chatSessions.list.path] });
      queryClient.setQueryData([api.chatSessions.get.path, data.id], data);
    },
  });
}

export function useDeleteChatSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.chatSessions.delete.path, { id });
      const res = await fetch(url, { method: api.chatSessions.delete.method, credentials: "include" });
      if (!res.ok && res.status !== 404) throw new Error("Failed to delete session");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.chatSessions.list.path] });
    },
  });
}

export function useUpdateChatSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertChatSession>) => {
      const url = buildUrl(api.chatSessions.update.path, { id });
      const res = await fetch(url, {
        method: api.chatSessions.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update session");
      return api.chatSessions.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.chatSessions.list.path] });
      queryClient.setQueryData([api.chatSessions.get.path, data.id], data);
    },
  });
}

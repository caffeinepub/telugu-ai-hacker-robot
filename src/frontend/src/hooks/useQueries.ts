import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Message } from "../backend.d";
import { useActor } from "./useActor";

export function useGetMessages(limit = 50n) {
  const { actor, isFetching } = useActor();
  return useQuery<Message[]>({
    queryKey: ["messages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMessages(limit);
    },
    enabled: !!actor && !isFetching,
    refetchOnWindowFocus: false,
  });
}

export function useAddUserMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addUserMessage(content);
    },
    onSuccess: (data) => {
      // Update messages cache with both messages
      queryClient.setQueryData<Message[]>(["messages"], (old = []) => {
        const existing = new Set(old.map((m) => m.id.toString()));
        const newMessages: Message[] = [];
        if (!existing.has(data.userMessage.id.toString())) {
          newMessages.push(data.userMessage);
        }
        if (!existing.has(data.aiMessage.id.toString())) {
          newMessages.push(data.aiMessage);
        }
        return [...old, ...newMessages];
      });
    },
  });
}

export function useClearConversation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.clearConversation();
    },
    onSuccess: () => {
      queryClient.setQueryData(["messages"], []);
    },
  });
}

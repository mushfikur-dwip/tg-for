import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type BotStatusResponse, type BotLog, type ProcessedMessage } from "@shared/schema";
import { apiUrl } from "@/lib/queryClient";

// Polling interval for live dashboard updates
const POLLING_INTERVAL = 5000;

export function useBotStatus() {
  return useQuery({
    queryKey: [api.status.get.path],
    queryFn: async () => {
      const res = await fetch(apiUrl(api.status.get.path));
      if (!res.ok) throw new Error("Failed to fetch bot status");
      return api.status.get.responses[200].parse(await res.json());
    },
    refetchInterval: POLLING_INTERVAL,
  });
}

export function useBotLogs() {
  return useQuery({
    queryKey: [api.logs.list.path],
    queryFn: async () => {
      const res = await fetch(apiUrl(api.logs.list.path));
      if (!res.ok) throw new Error("Failed to fetch bot logs");
      return api.logs.list.responses[200].parse(await res.json());
    },
    refetchInterval: POLLING_INTERVAL,
  });
}

export function useBotHistory() {
  return useQuery({
    queryKey: [api.history.list.path],
    queryFn: async () => {
      const res = await fetch(apiUrl(api.history.list.path));
      if (!res.ok) throw new Error("Failed to fetch bot history");
      return api.history.list.responses[200].parse(await res.json());
    },
    refetchInterval: POLLING_INTERVAL,
  });
}

export function useSyncStatus() {
  return useQuery({
    queryKey: [api.sync.status.path],
    queryFn: async () => {
      const res = await fetch(apiUrl(api.sync.status.path));
      if (!res.ok) throw new Error("Failed to fetch sync status");
      return api.sync.status.responses[200].parse(await res.json());
    },
    refetchInterval: 2000, // Faster polling during sync
  });
}

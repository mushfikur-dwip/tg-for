import { z } from "zod";
import type { BotLog, BotStatusResponse, ProcessedMessage, SyncResult } from "./schema";

export const api = {
  status: {
    get: {
      method: "GET" as const,
      path: "/api/status",
      responses: {
        200: z.custom<BotStatusResponse>(),
      },
    },
  },
  history: {
    list: {
      method: "GET" as const,
      path: "/api/history",
      responses: {
        200: z.array(z.custom<ProcessedMessage>()),
      },
    },
    clear: {
      method: "DELETE" as const,
      path: "/api/history",
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
  },
  logs: {
    list: {
      method: "GET" as const,
      path: "/api/logs",
      responses: {
        200: z.array(z.custom<BotLog>()),
      },
    },
    clear: {
      method: "DELETE" as const,
      path: "/api/logs",
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
  },
  config: {
    get: {
      method: "GET" as const,
      path: "/api/config",
      responses: {
        200: z.object({
          adminUserIds: z.string(),
          sourceChatId: z.string(),
          targetChatId: z.string(),
          hasToken: z.boolean(),
        }),
      },
    },
    update: {
      method: "POST" as const,
      path: "/api/config",
      input: z.object({
        botToken: z.string().optional(),
        adminUserIds: z.string().optional(),
        sourceChatId: z.string().optional(),
        targetChatId: z.string().optional(),
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
        400: z.object({ message: z.string() }),
      },
    },
  },
  sync: {
    status: {
      method: "GET" as const,
      path: "/api/sync/status",
      responses: {
        200: z.object({
          isSyncing: z.boolean(),
          total: z.number(),
          processed: z.number(),
          success: z.number(),
          failed: z.number(),
          skipped: z.number(),
          filtered: z.number(),
          activeBots: z.number(),
          contentFilter: z.string(),
        }),
      },
    },
    start: {
      method: "POST" as const,
      path: "/api/sync/start",
      input: z.object({
        startMessageId: z.number().optional(),
        endMessageId: z.number().optional(),
        contentFilter: z.enum(["all", "photo", "video", "photo_video"]).optional(),
        removeCaption: z.boolean().optional(),
      }),
      responses: {
        200: z.object({ message: z.string(), startMessageId: z.number() }),
        400: z.object({ error: z.string() }),
      },
    },
    cancel: {
      method: "POST" as const,
      path: "/api/sync/cancel",
      responses: {
        200: z.object({ cancelled: z.boolean() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

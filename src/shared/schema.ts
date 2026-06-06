export type ProcessedMessage = {
  id: number;
  sourceChatId: string;
  targetChatId: string | null;
  messageId: number;
  targetMessageId: number | null;
  status: string;
  copiedAt: number | null;
};

export type BotLog = {
  id: number;
  level: string;
  message: string;
  meta: string | null;
  createdAt: number | null;
};

export type SyncResult = {
  id: number;
  sourceChatId: string;
  messageId: number;
  status: string;
  errorMessage: string | null;
  createdAt: number | null;
};

export type BotToken = {
  id: number;
  name: string;
  token: string;
  isActive: number;
  createdAt: number | null;
};

export type BotStatusResponse = {
  isRunning: boolean;
  isPaused: boolean;
  sourceChatId: string | null;
  targetChatId: string | null;
  targetChatIds: string[];
  uptime: number;
  processedCount: number;
  updateMode: "webhook" | "polling" | "none";
};

import { useBotStatus, useBotLogs, useBotHistory } from "@/hooks/use-bot-data";
import { StatusCard } from "@/components/StatusCard";
import { LogViewer } from "@/components/LogViewer";
import { HistoryTable } from "@/components/HistoryTable";
import { SyncCard } from "@/components/SyncCard";
import { SyncResultsCard } from "@/components/SyncResultsCard";
import { BotTokensCard } from "@/components/BotTokensCard";
import { motion } from "framer-motion";
import { Bot } from "lucide-react";

export default function Dashboard() {
  const { data: status, isLoading: statusLoading } = useBotStatus();
  const { data: logs, isLoading: logsLoading } = useBotLogs();
  const { data: history, isLoading: historyLoading } = useBotHistory();

  return (
    <div className="min-h-screen bg-background text-foreground p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6">
      <motion.div 
        className="flex items-center gap-3 border-b border-border/40 pb-4"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0">
          <Bot className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground font-display truncate">
            Relay Bot Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Monitor automated message forwarding
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="space-y-4">
            <StatusCard 
              status={status || {
                isRunning: false,
                isPaused: false,
                sourceChatId: null,
                targetChatId: null,
                targetChatIds: [],
                uptime: 0,
                processedCount: 0,
                updateMode: 'none'
              }} 
              isLoading={statusLoading} 
            />
            <SyncCard />
          </div>

          <div className="space-y-4">
            <BotTokensCard />
            <LogViewer logs={logs || []} isLoading={logsLoading} />
          </div>

          <div className="md:col-span-2 lg:col-span-1">
            <SyncResultsCard />
          </div>
        </div>

        <div className="w-full">
          <HistoryTable messages={history || []} isLoading={historyLoading} />
        </div>
      </div>
    </div>
  );
}

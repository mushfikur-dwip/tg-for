import { BotStatusResponse } from "@shared/schema";
import { Activity, PauseCircle, Clock, Send, Radio, Wifi, WifiOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatusCardProps {
  status: BotStatusResponse;
  isLoading: boolean;
}

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

export function StatusCard({ status, isLoading }: StatusCardProps) {
  if (isLoading) {
    return (
      <Card className="p-4 animate-pulse bg-card/50">
        <div className="h-5 w-28 bg-muted rounded mb-3" />
        <div className="space-y-2">
          <div className="h-4 w-full bg-muted/50 rounded" />
          <div className="h-4 w-2/3 bg-muted/50 rounded" />
        </div>
      </Card>
    );
  }

  const targets = status.targetChatIds && status.targetChatIds.length > 0
    ? status.targetChatIds
    : (status.targetChatId ? [status.targetChatId] : []);
  const isConfigured = status.sourceChatId && targets.length > 0;
  const isHealthy = status.isRunning && !status.isPaused && isConfigured;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className={cn(
        "relative overflow-hidden border-0 shadow-lg transition-all duration-300",
        isHealthy ? "bg-gradient-to-br from-card via-card to-green-500/5" : "bg-card"
      )}>
        <div className="p-4 relative z-10">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Activity className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">System Status</h3>
            </div>
            <div className={cn(
              "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1",
              status.isRunning && !status.isPaused
                ? "bg-green-500/15 text-green-600 dark:text-green-400"
                : "bg-orange-500/15 text-orange-600 dark:text-orange-400"
            )}>
              {status.isRunning && !status.isPaused ? (
                <>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
                  </span>
                  Active
                </>
              ) : (
                <>
                  <PauseCircle className="w-3 h-3" />
                  Paused
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-muted/40 p-2.5 rounded-lg">
              <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                <Send className="w-3 h-3" />
                <span className="text-[10px] font-medium uppercase">Processed</span>
              </div>
              <p className="text-lg font-mono font-bold text-foreground">
                {status.processedCount.toLocaleString()}
              </p>
            </div>
            
            <div className="bg-muted/40 p-2.5 rounded-lg">
              <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                <Clock className="w-3 h-3" />
                <span className="text-[10px] font-medium uppercase">Uptime</span>
              </div>
              <p className="text-lg font-mono font-bold text-foreground">
                {formatUptime(status.uptime)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                {status.updateMode === 'webhook' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />} Mode
              </span>
              <code className={cn(
                "px-1.5 py-0.5 rounded text-[10px] font-mono",
                status.updateMode === 'webhook' 
                  ? "bg-green-500/15 text-green-600 dark:text-green-400" 
                  : "bg-muted/60 text-foreground"
              )}>
                {status.updateMode === 'webhook' ? 'Webhook' : status.updateMode === 'polling' ? 'Polling' : 'Offline'}
              </code>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Radio className="w-3 h-3" /> Source
              </span>
              <code className="bg-muted/60 px-1.5 py-0.5 rounded text-[10px] font-mono text-foreground max-w-[140px] truncate">
                {status.sourceChatId || "Not Set"}
              </code>
            </div>
            <div className="flex justify-between items-start gap-2">
              <span className="text-muted-foreground flex items-center gap-1.5 shrink-0">
                <Send className="w-3 h-3" /> {targets.length > 1 ? `Targets (${targets.length})` : "Target"}
              </span>
              <div className="flex flex-col items-end gap-1 max-w-[180px]" data-testid="text-targets">
                {targets.length === 0 ? (
                  <code className="bg-muted/60 px-1.5 py-0.5 rounded text-[10px] font-mono text-foreground truncate">
                    Not Set
                  </code>
                ) : (
                  targets.map((t) => (
                    <code
                      key={t}
                      className="bg-muted/60 px-1.5 py-0.5 rounded text-[10px] font-mono text-foreground truncate max-w-full"
                      title={t}
                    >
                      {t}
                    </code>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

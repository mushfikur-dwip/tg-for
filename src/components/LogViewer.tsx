import { BotLog } from "@shared/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { AlertCircle, Info, AlertTriangle, Terminal, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { apiUrl, queryClient } from "@/lib/queryClient";

interface LogViewerProps {
  logs: BotLog[];
  isLoading: boolean;
}

export function LogViewer({ logs, isLoading }: LogViewerProps) {
  const { toast } = useToast();

  const clearLogs = async () => {
    try {
      const res = await fetch(apiUrl("/api/logs"), { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear logs");
      toast({ title: "Logs Cleared", description: "All system logs have been removed." });
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <motion.div 
      className="flex flex-col bg-card rounded-xl border-0 shadow-lg overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <div className="p-3 border-b border-border/50 bg-muted/20 flex items-center justify-between gap-2">
        <h3 className="font-semibold flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
          <Terminal className="w-3.5 h-3.5" />
          System Logs
        </h3>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 bg-muted rounded">
            {logs.length}
          </span>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={clearLogs}
            disabled={logs.length === 0}
            data-testid="button-clear-logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-2 bg-background/50 h-[200px] sm:h-[250px]">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-2 animate-pulse">
                <div className="w-12 h-3 bg-muted rounded" />
                <div className="flex-1 h-3 bg-muted/60 rounded" />
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-1 py-6">
            <Terminal className="w-6 h-6 opacity-20" />
            <p className="text-xs">No logs yet</p>
          </div>
        ) : (
          <div className="space-y-1 font-mono text-[10px] sm:text-xs">
            {logs.map((log) => (
              <div 
                key={log.id} 
                className="group flex gap-2 p-1.5 rounded-lg hover:bg-muted/40 transition-colors"
              >
                <div className={cn(
                  "shrink-0 w-10 font-bold uppercase flex items-center gap-1",
                  log.level === 'error' ? "text-red-500" :
                  log.level === 'warn' ? "text-amber-500" :
                  "text-blue-500"
                )}>
                  {log.level === 'error' ? <AlertCircle className="w-2.5 h-2.5" /> :
                   log.level === 'warn' ? <AlertTriangle className="w-2.5 h-2.5" /> :
                   <Info className="w-2.5 h-2.5" />}
                  <span className="hidden sm:inline">{log.level}</span>
                </div>
                <div className="flex-1 text-foreground/90 break-all leading-relaxed">
                  {log.message}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </motion.div>
  );
}

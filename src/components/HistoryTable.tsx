import { ProcessedMessage } from "@shared/schema";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, SkipForward, ArrowRight, MessageSquare, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiUrl, queryClient } from "@/lib/queryClient";

interface HistoryTableProps {
  messages: ProcessedMessage[];
  isLoading: boolean;
}

export function HistoryTable({ messages, isLoading }: HistoryTableProps) {
  const { toast } = useToast();

  const clearHistory = async () => {
    try {
      const res = await fetch(apiUrl("/api/history"), { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear history");
      toast({ title: "History Cleared", description: "All message history has been removed." });
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Card className="overflow-hidden border border-border shadow-sm">
        <div className="p-4 border-b bg-muted/20 flex items-center justify-between gap-2">
          <h3 className="font-semibold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            Recent Activity
          </h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearHistory}
            disabled={messages.length === 0}
            data-testid="button-clear-history"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Clear
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="w-[150px] font-semibold">Time</TableHead>
                <TableHead className="font-semibold">Message ID Mapping</TableHead>
                <TableHead className="text-right font-semibold">Source Chat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-16 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-32 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-muted rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : messages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No messages processed yet.
                  </TableCell>
                </TableRow>
              ) : (
                messages.map((msg) => (
                  <TableRow key={msg.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={
                          msg.status === 'success' ? 'bg-green-500/10 text-green-600 border-green-200' :
                          msg.status === 'failed' ? 'bg-red-500/10 text-red-600 border-red-200' :
                          'bg-gray-500/10 text-gray-600 border-gray-200'
                        }
                      >
                        <span className="flex items-center gap-1.5">
                          {msg.status === 'success' ? <CheckCircle2 className="w-3 h-3" /> :
                           msg.status === 'failed' ? <XCircle className="w-3 h-3" /> :
                           <SkipForward className="w-3 h-3" />}
                          {msg.status}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {msg.copiedAt ? format(new Date(msg.copiedAt * 1000), "MMM d, HH:mm:ss") : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="bg-muted px-1.5 py-0.5 rounded text-muted-foreground">#{msg.messageId}</span>
                        <ArrowRight className="w-3 h-3 text-muted-foreground/50" />
                        {msg.targetMessageId ? (
                          <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded">#{msg.targetMessageId}</span>
                        ) : (
                          <span className="text-muted-foreground italic">Pending/Failed</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">
                      {msg.sourceChatId}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </motion.div>
  );
}

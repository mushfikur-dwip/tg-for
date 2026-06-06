import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { XCircle, Trash2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiUrl, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import type { SyncResult } from "@shared/schema";

export function SyncResultsCard() {
  const { toast } = useToast();
  
  const { data: results = [], isLoading } = useQuery<SyncResult[]>({
    queryKey: ["/api/sync/results"],
    queryFn: async () => {
      const res = await fetch(apiUrl("/api/sync/results"));
      if (!res.ok) throw new Error("Failed to fetch sync results");
      return res.json();
    },
    refetchInterval: 5000,
  });

  const clearResults = async () => {
    try {
      const res = await fetch(apiUrl("/api/sync/results"), { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear sync results");
      toast({ title: "Cleared", description: "All sync results have been removed." });
      queryClient.invalidateQueries({ queryKey: ["/api/sync/results"] });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const failedResults = results.filter(r => r.status === 'failed');
  const skippedResults = results.filter(r => r.status === 'skipped');

  if (results.length === 0 && !isLoading) {
    return null;
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertTriangle className="h-5 w-5 text-yellow-500" />
          Sync Issues
        </CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={clearResults}
          disabled={results.length === 0}
          data-testid="button-clear-sync-results"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Clear
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {failedResults.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-red-500 mb-2 flex items-center gap-1">
                    <XCircle className="w-4 h-4" />
                    Failed Messages ({failedResults.length})
                  </h4>
                  <div className="space-y-2">
                    {failedResults.map((result) => (
                      <div 
                        key={result.id} 
                        className="p-3 rounded-lg border border-red-200 bg-red-500/5"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-200">
                            Message #{result.messageId}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {result.createdAt ? format(new Date(result.createdAt * 1000), "MMM d, HH:mm") : '-'}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 break-all">
                          {result.errorMessage || 'Unknown error'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {skippedResults.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-yellow-600 mb-2">
                    Skipped Messages ({skippedResults.length})
                  </h4>
                  <div className="space-y-2">
                    {skippedResults.map((result) => (
                      <div 
                        key={result.id} 
                        className="p-3 rounded-lg border border-yellow-200 bg-yellow-500/5"
                      >
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-200">
                            Message #{result.messageId}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {result.createdAt ? format(new Date(result.createdAt * 1000), "MMM d, HH:mm") : '-'}
                          </span>
                        </div>
                        {result.errorMessage && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {result.errorMessage}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

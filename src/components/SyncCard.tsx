import { useState } from "react";
import { useSyncStatus } from "@/hooks/use-bot-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { RefreshCw, Play, Square, CheckCircle, XCircle, SkipForward, Bot, Filter, MessageSquareOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiUrl, queryClient } from "@/lib/queryClient";

export function SyncCard() {
  const { data: syncStatus, isLoading } = useSyncStatus();
  const [startId, setStartId] = useState("1");
  const [endId, setEndId] = useState("");
  const [contentFilter, setContentFilter] = useState("all");
  const [removeCaption, setRemoveCaption] = useState(false);
  const { toast } = useToast();

  const filterLabels: Record<string, string> = {
    all: "All Content",
    photo: "Photos Only",
    video: "Videos Only",
    photo_video: "Photos & Videos",
  };

  const startSync = async () => {
    try {
      const res = await fetch(apiUrl("/api/sync/start"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startMessageId: parseInt(startId) || 1,
          endMessageId: endId ? parseInt(endId) : undefined,
          contentFilter,
          removeCaption,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to start sync");
      }

      toast({
        title: "Sync Started",
        description: `Syncing ${filterLabels[contentFilter]?.toLowerCase() || "all content"} to target channel...`,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/sync/status"] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const cancelSync = async () => {
    try {
      await fetch(apiUrl("/api/sync/cancel"), { method: "POST" });
      toast({
        title: "Sync Cancelled",
        description: "The sync operation has been stopped.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/sync/status"] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to cancel sync",
        variant: "destructive",
      });
    }
  };

  const isSyncing = syncStatus?.isSyncing || false;
  const progress = syncStatus?.processed || 0;
  const activeBots = syncStatus?.activeBots || 1;

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-card via-card to-blue-500/5">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <div className="p-1.5 rounded-lg bg-blue-500/10">
            <RefreshCw className={`h-4 w-4 text-blue-500 ${isSyncing ? "animate-spin" : ""}`} />
          </div>
          Bulk Sync
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-4">
        {!isSyncing ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="startId" className="text-[10px] uppercase tracking-wider text-muted-foreground">Start ID</Label>
                <Input
                  id="startId"
                  type="number"
                  value={startId}
                  onChange={(e) => setStartId(e.target.value)}
                  placeholder="1"
                  className="h-8 text-sm"
                  data-testid="input-start-id"
                />
              </div>
              <div>
                <Label htmlFor="endId" className="text-[10px] uppercase tracking-wider text-muted-foreground">End ID</Label>
                <Input
                  id="endId"
                  type="number"
                  value={endId}
                  onChange={(e) => setEndId(e.target.value)}
                  placeholder="Auto"
                  className="h-8 text-sm"
                  data-testid="input-end-id"
                />
              </div>
            </div>
            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Filter className="h-3 w-3" />
                Content Filter
              </Label>
              <Select value={contentFilter} onValueChange={setContentFilter}>
                <SelectTrigger className="h-8 text-sm" data-testid="select-content-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Content</SelectItem>
                  <SelectItem value="photo">Photos Only</SelectItem>
                  <SelectItem value="video">Videos Only</SelectItem>
                  <SelectItem value="photo_video">Photos & Videos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between gap-2 py-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <MessageSquareOff className="h-3 w-3" />
                Remove Captions
              </Label>
              <Switch
                checked={removeCaption}
                onCheckedChange={setRemoveCaption}
                data-testid="switch-remove-caption"
              />
            </div>
            <Button 
              onClick={startSync} 
              className="w-full h-9 rounded-lg"
              data-testid="button-start-sync"
            >
              <Play className="h-4 w-4 mr-2" />
              Start Sync
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <div className="flex justify-between flex-wrap gap-1 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Bot className="w-3 h-3" />
                  {activeBots} bot{activeBots > 1 ? 's' : ''}
                  {syncStatus?.contentFilter && syncStatus.contentFilter !== 'all' && (
                    <span className="text-blue-500">
                      ({filterLabels[syncStatus.contentFilter] || syncStatus.contentFilter})
                    </span>
                  )}
                </span>
                <span className="font-mono">{progress} processed</span>
              </div>
              <Progress className="h-1.5" />
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle className="h-3.5 w-3.5 mx-auto text-green-500 mb-0.5" />
                <div className="text-sm font-bold" data-testid="text-sync-success">{syncStatus?.success || 0}</div>
                <div className="text-[9px] text-muted-foreground uppercase">Success</div>
              </div>
              <div className="p-2 rounded-lg bg-red-500/10">
                <XCircle className="h-3.5 w-3.5 mx-auto text-red-500 mb-0.5" />
                <div className="text-sm font-bold" data-testid="text-sync-failed">{syncStatus?.failed || 0}</div>
                <div className="text-[9px] text-muted-foreground uppercase">Failed</div>
              </div>
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <SkipForward className="h-3.5 w-3.5 mx-auto text-yellow-500 mb-0.5" />
                <div className="text-sm font-bold" data-testid="text-sync-skipped">{syncStatus?.skipped || 0}</div>
                <div className="text-[9px] text-muted-foreground uppercase">Skipped</div>
              </div>
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Filter className="h-3.5 w-3.5 mx-auto text-purple-500 mb-0.5" />
                <div className="text-sm font-bold" data-testid="text-sync-filtered">{syncStatus?.filtered || 0}</div>
                <div className="text-[9px] text-muted-foreground uppercase">Filtered</div>
              </div>
            </div>
            <Button 
              variant="destructive" 
              onClick={cancelSync} 
              className="w-full h-9 rounded-lg"
              data-testid="button-cancel-sync"
            >
              <Square className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

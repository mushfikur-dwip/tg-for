import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { api, buildUrl } from "@shared/routes";
import { apiUrl, queryClient } from "@/lib/queryClient";
import { Shield, Key, Users, Save, Bot } from "lucide-react";

export default function Configuration() {
  const { toast } = useToast();
  const [botToken, setBotToken] = useState("");
  const [adminUserIds, setAdminUserIds] = useState("");
  const [sourceChatId, setSourceChatId] = useState("");
  const [targetChatId, setTargetChatId] = useState("");

  const { data: config, isLoading } = useQuery<{ 
    adminUserIds: string; 
    sourceChatId: string;
    targetChatId: string;
    hasToken: boolean 
  }>({
    queryKey: ["/api/config"],
  });

  useEffect(() => {
    if (config) {
      setAdminUserIds(config.adminUserIds);
      setSourceChatId(config.sourceChatId);
      setTargetChatId(config.targetChatId);
    }
  }, [config]);

  const mutation = useMutation({
    mutationFn: async (vars: { 
      botToken?: string; 
      adminUserIds?: string;
      sourceChatId?: string;
      targetChatId?: string;
    }) => {
      const res = await fetch(apiUrl("/api/config"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vars),
      });
      if (!res.ok) throw new Error("Failed to update config");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Configuration updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/config"] });
      queryClient.invalidateQueries({ queryKey: ["/api/status"] });
      setBotToken(""); // Clear sensitive field after save
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const normalizedTargets = targetChatId
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(",");
    mutation.mutate({
      botToken: botToken || undefined,
      adminUserIds: adminUserIds,
      sourceChatId: sourceChatId,
      targetChatId: normalizedTargets,
    });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="h-6 w-6 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">Bot Configuration</h1>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Security Credentials</CardTitle>
            </div>
            <CardDescription>
              Configure your Telegram Bot Token. For security, the current token is not displayed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bot-token">Bot Token</Label>
              <Input
                id="bot-token"
                type="password"
                placeholder={config?.hasToken ? "••••••••••••••••" : "Enter Bot Token"}
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Get this from @BotFather on Telegram.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Channel Configuration</CardTitle>
            </div>
            <CardDescription>
              Set the source and target channel IDs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="source-id">Source Channel ID</Label>
                <Input
                  id="source-id"
                  placeholder="-100..."
                  value={sourceChatId}
                  onChange={(e) => setSourceChatId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-id">Target Channel IDs</Label>
                <Textarea
                  id="target-id"
                  placeholder="-1001234567890, -1009876543210"
                  value={targetChatId}
                  onChange={(e) => setTargetChatId(e.target.value)}
                  rows={3}
                  data-testid="input-target-ids"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Usually starts with -100. Bot must be an admin in source and every target channel.
              For multiple targets, separate IDs with commas or new lines.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Administrator Access</CardTitle>
            </div>
            <CardDescription>
              User IDs permitted to control the bot via Telegram commands.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-ids">Admin User IDs</Label>
              <Input
                id="admin-ids"
                placeholder="e.g., 123456789, 987654321"
                value={adminUserIds}
                onChange={(e) => setAdminUserIds(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated numeric Telegram User IDs. Find yours via @userinfobot.
              </p>
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={handleSave} 
          disabled={mutation.isPending}
          className="w-full sm:w-auto"
        >
          <Save className="mr-2 h-4 w-4" />
          {mutation.isPending ? "Saving..." : "Save Configuration"}
        </Button>
      </div>
    </div>
  );
}

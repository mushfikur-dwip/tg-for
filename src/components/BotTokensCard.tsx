import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Bot, Power, PowerOff, Loader2, ShieldCheck, AlertCircle, CheckCircle, Zap, ListPlus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type BotToken = {
  id: number;
  name: string;
  token: string;
  isActive: number;
  createdAt: number | null;
};

type ValidationResult = {
  id: number;
  name: string;
  sourceAccess: boolean;
  targetAccess: boolean;
  sourceError?: string;
  targetError?: string;
};

type ValidationResponse = {
  sourceChatId: string;
  targetChatId: string;
  results: ValidationResult[];
};

export function BotTokensCard() {
  const { toast } = useToast();
  const [newName, setNewName] = useState("");
  const [newToken, setNewToken] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isBulkAdding, setIsBulkAdding] = useState(false);
  const [bulkTokens, setBulkTokens] = useState("");
  const [validation, setValidation] = useState<ValidationResponse | null>(null);

  const { data: tokens = [], isLoading } = useQuery<BotToken[]>({
    queryKey: ["/api/bot-tokens"],
  });

  const validateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/bot-tokens/validate");
      return res.json() as Promise<ValidationResponse>;
    },
    onSuccess: (data) => {
      setValidation(data);
      const allOk = data.results.every(r => r.sourceAccess && r.targetAccess);
      if (allOk) {
        toast({ title: "সব বট ঠিক আছে!", description: "সব বটের উভয় চ্যানেলে access আছে" });
      } else {
        toast({ 
          title: "সমস্যা পাওয়া গেছে", 
          description: "কিছু বটের চ্যানেল access নেই, নিচে দেখুন",
          variant: "destructive"
        });
      }
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const addMutation = useMutation({
    mutationFn: async (data: { name: string; token: string }) => {
      return apiRequest("POST", "/api/bot-tokens", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bot-tokens"] });
      setNewName("");
      setNewToken("");
      setIsAdding(false);
      toast({ title: "বট যোগ হয়েছে", description: "নতুন বট সফলভাবে যোগ করা হয়েছে" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/bot-tokens/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bot-tokens"] });
      toast({ title: "বট মুছে ফেলা হয়েছে" });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/bot-tokens/${id}/toggle`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bot-tokens"] });
    }
  });

  const bulkAddMutation = useMutation({
    mutationFn: async (tokensList: string[]) => {
      const res = await apiRequest("POST", "/api/bot-tokens/bulk", { tokens: tokensList });
      return res.json() as Promise<{ added: number; failed: number; results: Array<{ name: string; success: boolean; error?: string }> }>;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bot-tokens"] });
      setBulkTokens("");
      setIsBulkAdding(false);
      const msg = data.failed > 0 
        ? `${data.added} টা যোগ হয়েছে, ${data.failed} টা ব্যর্থ (ডুপ্লিকেট/ভুল)`
        : `${data.added} টা বট সফলভাবে যোগ হয়েছে`;
      toast({ title: "বাল্ক অ্যাড সম্পন্ন", description: msg });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const handleAdd = () => {
    if (!newName.trim() || !newToken.trim()) {
      toast({ title: "Error", description: "নাম এবং টোকেন দিন", variant: "destructive" });
      return;
    }
    addMutation.mutate({ name: newName.trim(), token: newToken.trim() });
  };

  const handleBulkAdd = () => {
    const tokensList = bulkTokens
      .split(/[\n,]+/)
      .map(t => t.trim())
      .filter(t => t.length > 0);
    
    if (tokensList.length === 0) {
      toast({ title: "Error", description: "অন্তত একটি টোকেন দিন", variant: "destructive" });
      return;
    }
    bulkAddMutation.mutate(tokensList);
  };

  const activeCount = tokens.filter(t => t.isActive).length;

  return (
    <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-card via-card to-primary/5">
      <CardHeader className="pb-2 pt-3 px-4 border-b border-border/50">
        <CardTitle className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm font-semibold">Multi-Bot</span>
          </div>
          <Badge 
            variant={activeCount > 0 ? "default" : "secondary"}
            className={`text-[10px] ${activeCount > 0 ? "bg-green-500/90" : ""}`}
          >
            {activeCount} Active
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 p-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-primary/50" />
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
            <AnimatePresence>
              {tokens.map((bot, index) => (
                <motion.div
                  key={bot.id}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ delay: index * 0.03 }}
                  className={`
                    flex items-center justify-between gap-2 p-2 rounded-lg
                    transition-all duration-200
                    ${bot.isActive 
                      ? 'bg-green-500/10 border border-green-500/20' 
                      : 'bg-muted/30 border border-transparent'
                    }
                  `}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Bot className={`w-3.5 h-3.5 flex-shrink-0 ${bot.isActive ? 'text-green-500' : 'text-muted-foreground'}`} />
                    <div className="min-w-0">
                      <p className="font-medium text-xs truncate">{bot.name}</p>
                      <p className="text-[9px] text-muted-foreground font-mono">{bot.token}</p>
                    </div>
                  </div>
                  <div className="flex items-center flex-shrink-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggleMutation.mutate({ id: bot.id, isActive: !bot.isActive })}
                      disabled={toggleMutation.isPending}
                      data-testid={`toggle-bot-${bot.id}`}
                    >
                      {bot.isActive ? (
                        <Power className="w-3 h-3 text-green-500" />
                      ) : (
                        <PowerOff className="w-3 h-3 text-muted-foreground" />
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(bot.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`delete-bot-${bot.id}`}
                    >
                      <Trash2 className="w-3 h-3 text-destructive/70" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {tokens.length === 0 && (
              <div className="flex flex-col items-center justify-center py-4 text-center">
                <Bot className="w-6 h-6 text-muted-foreground/30 mb-1" />
                <p className="text-xs text-muted-foreground">কোন বট নেই</p>
              </div>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">
          {isAdding ? (
            <motion.div
              key="add-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 p-3 border border-primary/20 rounded-lg bg-primary/5"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="bot-name" className="text-[10px] uppercase text-muted-foreground">নাম</Label>
                  <Input
                    id="bot-name"
                    placeholder="Bot 1"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="h-8 text-xs"
                    data-testid="input-bot-name"
                  />
                </div>
                <div>
                  <Label htmlFor="bot-token" className="text-[10px] uppercase text-muted-foreground">টোকেন</Label>
                  <Input
                    id="bot-token"
                    placeholder="123456:ABC..."
                    value={newToken}
                    onChange={(e) => setNewToken(e.target.value)}
                    type="password"
                    className="h-8 text-xs font-mono"
                    data-testid="input-bot-token"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleAdd} 
                  disabled={addMutation.isPending}
                  className="flex-1 h-8 text-xs"
                  data-testid="button-save-bot"
                >
                  {addMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsAdding(false)}
                  className="h-8 text-xs"
                  data-testid="button-cancel-add-bot"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          ) : isBulkAdding ? (
            <motion.div
              key="bulk-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 p-3 border border-primary/20 rounded-lg bg-primary/5"
            >
              <Label className="text-[10px] uppercase text-muted-foreground">
                বট টোকেন (প্রতি লাইনে একটা)
              </Label>
              <Textarea
                placeholder={"123456:ABC-token1\n789012:DEF-token2\n345678:GHI-token3"}
                value={bulkTokens}
                onChange={(e) => setBulkTokens(e.target.value)}
                className="text-xs font-mono min-h-[80px] resize-none"
                data-testid="textarea-bulk-tokens"
              />
              <p className="text-[9px] text-muted-foreground">
                প্রতি লাইনে একটা টোকেন দিন, অথবা কমা দিয়ে আলাদা করুন। নাম অটো হবে।
              </p>
              <div className="flex gap-2">
                <Button 
                  onClick={handleBulkAdd} 
                  disabled={bulkAddMutation.isPending}
                  className="flex-1 h-8 text-xs"
                  data-testid="button-save-bulk-bots"
                >
                  {bulkAddMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : `সব যোগ করুন (${bulkTokens.split(/[\n,]+/).filter(t => t.trim()).length})`}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => { setIsBulkAdding(false); setBulkTokens(""); }}
                  className="h-8 text-xs"
                  data-testid="button-cancel-bulk-add"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1 h-8 text-xs border-dashed" 
                onClick={() => setIsAdding(true)}
                data-testid="button-add-bot"
              >
                <Plus className="w-3 h-3 mr-1" />
                একটা যোগ
              </Button>
              <Button 
                variant="outline" 
                className="flex-1 h-8 text-xs border-dashed" 
                onClick={() => setIsBulkAdding(true)}
                data-testid="button-bulk-add-bot"
              >
                <ListPlus className="w-3 h-3 mr-1" />
                বাল্ক যোগ
              </Button>
            </div>
          )}
        </AnimatePresence>

        {activeCount > 0 && (
          <Button
            variant="secondary"
            className="w-full h-8 text-xs bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-0"
            onClick={() => validateMutation.mutate()}
            disabled={validateMutation.isPending}
            data-testid="button-validate-bots"
          >
            {validateMutation.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin mr-1" />
            ) : (
              <ShieldCheck className="w-3 h-3 mr-1" />
            )}
            Access যাচাই
          </Button>
        )}

        <AnimatePresence>
          {validation && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-1.5 p-2 rounded-lg bg-muted/30 border border-border/50"
            >
              {validation.results.map((r) => {
                const allOk = r.sourceAccess && r.targetAccess;
                return (
                  <div 
                    key={r.id} 
                    className={`
                      flex items-center justify-between gap-2 p-1.5 rounded-md text-xs
                      ${allOk ? 'bg-green-500/10' : 'bg-destructive/10'}
                    `}
                  >
                    <span className="font-medium truncate">{r.name}</span>
                    <div className="flex items-center gap-2">
                      {r.sourceAccess ? (
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      ) : (
                        <AlertCircle className="w-3 h-3 text-destructive" />
                      )}
                      {r.targetAccess ? (
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      ) : (
                        <AlertCircle className="w-3 h-3 text-destructive" />
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {activeCount > 1 && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
            <Zap className="w-3.5 h-3.5 text-green-500" />
            <p className="text-xs text-green-600 dark:text-green-400">
              {activeCount}x Speed (~{activeCount * 30} msg/sec)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

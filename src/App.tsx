import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/Dashboard";
import Configuration from "@/pages/Configuration";
import NotFound from "@/pages/not-found";
import { Link, useLocation } from "wouter";
import { Settings, LayoutDashboard, Bot } from "lucide-react";

function Navigation() {
  const [location] = useLocation();
  
  return (
    <nav className="border-b bg-card px-6 py-3">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-xl">
          <Bot className="h-6 w-6 text-primary" />
          <span>RelayBot</span>
        </div>
        <div className="flex gap-4">
          <Link href="/" className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${location === "/" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <Link href="/config" className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${location === "/config" ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>
            <Settings className="h-4 w-4" />
            <span>Configuration</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/config" component={Configuration} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <main>
            <Router />
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

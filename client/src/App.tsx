import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";
import Dashboard from "@/pages/dashboard";
import CreatePlan from "@/pages/create-plan";
import Roadmap from "@/pages/roadmap";
import Resources from "@/pages/resources";
import Progress from "@/pages/progress";
import Notes from "@/pages/notes";
import NotFound from "@/pages/not-found";
import { useIsMobile } from "@/hooks/use-mobile";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/create" component={CreatePlan} />
      <Route path="/plan/:planId" component={Dashboard} />
      <Route path="/plan/:planId/roadmap" component={Roadmap} />
      <Route path="/plan/:planId/resources" component={Resources} />
      <Route path="/plan/:planId/progress" component={Progress} />
      <Route path="/plan/:planId/notes" component={Notes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-screen overflow-hidden bg-background text-foreground">
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)}
            isMobile={isMobile}
          />
          
          <div className="flex-1 overflow-auto">
            <Header 
              onMenuClick={() => setSidebarOpen(!sidebarOpen)}
              isMobile={isMobile}
            />
            
            <main className="p-4 md:p-6">
              <Router />
            </main>
          </div>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

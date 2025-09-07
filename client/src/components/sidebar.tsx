import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Brain, LayoutDashboard, Plus, Route, BookOpen, TrendingUp, StickyNote, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
}

function getNavigationItems(currentPlanId: string | null) {
  const baseItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/create", label: "Create Plan", icon: Plus },
  ];
  
  if (currentPlanId) {
    const planItems = [
      { path: `/plan/${currentPlanId}/roadmap`, label: "Learning Roadmap", icon: Route },
      { path: `/plan/${currentPlanId}/resources`, label: "Resources", icon: BookOpen },
      { path: `/plan/${currentPlanId}/progress`, label: "Progress", icon: TrendingUp },
      { path: `/plan/${currentPlanId}/notes`, label: "Notes", icon: StickyNote },
    ];
    return [...baseItems, ...planItems];
  }
  
  return baseItems;
}

export default function Sidebar({ isOpen, onClose, isMobile }: SidebarProps) {
  const [location] = useLocation();
  
  // Get current plan ID from the URL path
  const planMatch = location.match(/\/plan\/([^/]+)/);
  const currentPlanId = planMatch ? planMatch[1] : null;
  
  const navigationItems = getNavigationItems(currentPlanId);

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "bg-card border-r border-border w-64 flex-shrink-0 flex flex-col z-50",
        isMobile ? "fixed inset-y-0 left-0" : "relative",
        isMobile && !isOpen && "-translate-x-full",
        "transition-transform duration-300 ease-in-out"
      )}>
        {/* Header */}
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Brain className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">StudyTracker</h1>
                <p className="text-sm text-muted-foreground">Learning Dashboard</p>
              </div>
            </div>
            {isMobile && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
              >
                <X size={20} />
              </Button>
            )}
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isCurrentPage = location === item.path;
            
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant={isCurrentPage ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start space-x-3 transition-colors duration-200",
                    isCurrentPage && "bg-primary text-primary-foreground"
                  )}
                  onClick={isMobile ? onClose : undefined}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
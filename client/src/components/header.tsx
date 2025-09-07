import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useLearningPlan } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { LearningPlan } from "@shared/schema";

interface HeaderProps {
  onMenuClick: () => void;
  isMobile: boolean;
}

const pageTitles = {
  "/": { title: "Dashboard", subtitle: "Overview of your learning progress" },
  "/create": { title: "Create Plan", subtitle: "Generate a new learning roadmap" },
  "/roadmap": { title: "Learning Roadmap", subtitle: "Your daily study schedule" },
  "/resources": { title: "Resources", subtitle: "Learning materials and links" },
  "/progress": { title: "Progress", subtitle: "Track your learning achievements" },
  "/notes": { title: "Notes", subtitle: "Your learning notes and insights" },
};

export default function Header({ onMenuClick, isMobile }: HeaderProps) {
  const [location] = useLocation();
  const { data: currentPlan } = useLearningPlan();
  const { data: allPlans = [] } = useQuery<LearningPlan[]>({
    queryKey: ["/api/learning-plans"],
  });
  
  const { title, subtitle } = pageTitles[location as keyof typeof pageTitles] || pageTitles["/"];
  
  const overallProgress = currentPlan ? Math.round(
    (currentPlan.subtopics.filter(s => s.completed).length / currentPlan.subtopics.length) * 100
  ) : 0;

  return (
    <header className="bg-card border-b border-border p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {isMobile && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onMenuClick}
              data-testid="button-menu"
            >
              <Menu size={20} />
            </Button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
              {title}
            </h2>
            <p className="text-muted-foreground" data-testid="text-page-subtitle">
              {subtitle}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {currentPlan && (
            <>
              <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                <span className="text-muted-foreground">Current Plan:</span>
                <span className="font-semibold ml-1" data-testid="text-current-plan">
                  {currentPlan.topic}
                </span>
              </div>
              <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-semibold ml-1" data-testid="text-total-days">
                  {currentPlan.duration} days
                </span>
              </div>
              <div className="bg-primary rounded-lg px-3 py-2 text-sm text-primary-foreground">
                <span>Progress:</span>
                <span className="font-semibold ml-1" data-testid="text-overall-progress">
                  {overallProgress}%
                </span>
              </div>
            </>
          )}
          {!currentPlan && allPlans.length > 0 && (
            <div className="bg-muted rounded-lg px-3 py-2 text-sm">
              <span className="text-muted-foreground">Select a plan from sidebar</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

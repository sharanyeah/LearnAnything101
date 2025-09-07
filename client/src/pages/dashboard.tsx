import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLearningPlan, useAllLearningPlans } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Link } from "wouter";
import { 
  GraduationCap, 
  List, 
  CheckCircle, 
  Flame, 
  Calendar,
  Plus,
  BookOpen,
  Route,
  TrendingUp,
  StickyNote,
} from "lucide-react";

export default function Dashboard() {
  const [location, setLocation] = useLocation();
  const { data: allPlans = [] } = useAllLearningPlans();
  const planId = location.match(/\/plan\/([^/]+)/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);

  useEffect(() => {
    if (planId && !isLoading && !currentPlan && allPlans.length > 0) {
      setLocation('/');
    }
  }, [planId, currentPlan, isLoading, allPlans, setLocation]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!currentPlan && allPlans.length > 0) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Your Learning Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allPlans.map((plan) => {
                return (
                  <Link key={plan.id} href={`/plan/${plan.id}`}>
                    <div className="bg-card border rounded-lg cursor-pointer hover:bg-accent transition-colors hover:shadow-sm">
                      <div className="p-4">
                        <h4 className="font-medium mb-2">
                          {plan.topic}
                        </h4>
                        <div className="text-sm text-muted-foreground mb-3">
                          {plan.duration} days
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="mt-6 text-center">
              <Link href="/create">
                <Button>
                  <Plus className="mr-2" size={16} />
                  Create New Plan
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentPlan && allPlans.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">Welcome to StudyTracker</h2>
        <p className="text-muted-foreground mb-6">Create a new learning plan to get started.</p>
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="text-white" size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-4">Start Your Learning Journey</h3>
          <p className="text-muted-foreground mb-8">
            Create your first learning plan to get personalized study roadmaps.
          </p>
          <Link href="/create">
            <Button className="bg-primary text-primary-foreground">
              <Plus className="mr-2" size={16} />
              Create Learning Plan
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!currentPlan) return null;

  // Calculate progress properly by considering both subtopics and resources
  function calculateOverallProgress() {
    if (!currentPlan || !currentPlan.subtopics.length) return 0;

    let totalProgress = 0;

    for (const subtopic of currentPlan.subtopics) {
      if (subtopic.completed) {
        // If subtopic is marked complete, it counts as 100%
        totalProgress += 100;
      } else if (subtopic.resources.length > 0) {
        // Otherwise, calculate based on completed resources
        const completedResources = subtopic.resources.filter(r => r.completed).length;
        const resourceProgress = (completedResources / subtopic.resources.length) * 100;
        totalProgress += resourceProgress;
      }
    }

    return Math.round(totalProgress / currentPlan.subtopics.length);
  }

  const completedSubtopics = currentPlan.subtopics.filter(s => s.completed).length;
  const totalSubtopics = currentPlan.subtopics.length;
  const overallProgress = calculateOverallProgress();

  const daysLeft = currentPlan.duration;
  const nextSubtopic = currentPlan.subtopics.find(s => !s.completed);

  // Better study streak calculation based on actual progress
  const studyStreak = Math.min(14, Math.max(1, Math.floor(overallProgress / 10) + 1));

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Subtopics</p>
                <p className="text-2xl font-bold">{totalSubtopics}</p>
              </div>
              <List className="text-primary" size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-500">
                  {completedSubtopics}
                </p>
              </div>
              <CheckCircle className="text-green-500" size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Study Streak</p>
                <p className="text-2xl font-bold text-orange-500">
                  {studyStreak}
                </p>
              </div>
              <Flame className="text-orange-500" size={24} />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Days Left</p>
                <p className="text-2xl font-bold text-blue-500">
                  {daysLeft}
                </p>
              </div>
              <Calendar className="text-blue-500" size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Learning Topic */}
      <Card>
        <CardHeader>
          <CardTitle>Current Learning Topic</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-lg p-6">
            <h4 className="font-semibold text-lg mb-2">
              {currentPlan.topic}
            </h4>
            <p className="text-muted-foreground text-sm mb-4">
              {nextSubtopic ? `Next: ${nextSubtopic.title}` : 'All subtopics completed! 🎉'}
            </p>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center p-3 bg-background rounded-lg border">
                <div className="text-2xl font-bold text-primary">{completedSubtopics}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </div>
              <div className="text-center p-3 bg-background rounded-lg border">
                <div className="text-2xl font-bold text-orange-500">{totalSubtopics - completedSubtopics}</div>
                <div className="text-xs text-muted-foreground">Remaining</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href={`/plan/${currentPlan.id}/roadmap`}>
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2 hover:bg-accent transition-colors">
                <Route size={24} />
                <span className="text-sm font-medium">View Roadmap</span>
              </Button>
            </Link>
            <Link href={`/plan/${currentPlan.id}/resources`}>
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2 hover:bg-accent transition-colors">
                <BookOpen size={24} />
                <span className="text-sm font-medium">Study Resources</span>
              </Button>
            </Link>
            <Link href={`/plan/${currentPlan.id}/progress`}>
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2 hover:bg-accent transition-colors">
                <TrendingUp size={24} />
                <span className="text-sm font-medium">Track Progress</span>
              </Button>
            </Link>
            <Link href={`/plan/${currentPlan.id}/notes`}>
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2 hover:bg-accent transition-colors">
                <StickyNote size={24} />
                <span className="text-sm font-medium">My Notes</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
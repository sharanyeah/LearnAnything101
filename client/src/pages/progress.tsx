import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLearningPlan } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { CheckCircle2, BookOpen, Clock } from "lucide-react";

export default function Progress() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/progress/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="text-center py-16">
        <BookOpen className="mx-auto mb-4 text-muted-foreground" size={48} />
        <h3 className="text-lg font-medium mb-2">No Learning Plan Found</h3>
        <p className="text-muted-foreground">Create a learning plan to track your progress here.</p>
      </div>
    );
  }

  // Calculate overall statistics
  const totalSubtopics = currentPlan.subtopics.length;
  const completedSubtopics = currentPlan.subtopics.filter(s => s.completed).length;
  
  // Calculate total resources across all subtopics
  const totalResources = currentPlan.subtopics.reduce((total, subtopic) => {
    return total + subtopic.resources.length;
  }, 0);
  
  const completedResources = currentPlan.subtopics.reduce((total, subtopic) => {
    return total + subtopic.resources.filter(r => r.completed).length;
  }, 0);

  // Calculate overall progress percentage
  const overallProgress = totalResources > 0 
    ? Math.round((completedResources / totalResources) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <BookOpen className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Progress</p>
                <p className="text-2xl font-bold">{overallProgress}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle2 className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Subtopics Done</p>
                <p className="text-2xl font-bold">{completedSubtopics}/{totalSubtopics}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-sm transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <Clock className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resources Done</p>
                <p className="text-2xl font-bold">{completedResources}/{totalResources}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>


      {/* Detailed Subtopic Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Subtopic Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentPlan.subtopics.map((subtopic, index) => {
              const completedResourcesForSubtopic = subtopic.resources.filter(r => r.completed).length;
              const totalResourcesForSubtopic = subtopic.resources.length;
              const subtopicProgress = totalResourcesForSubtopic > 0 
                ? Math.round((completedResourcesForSubtopic / totalResourcesForSubtopic) * 100) 
                : 0;
              
              return (
                <div 
                  key={subtopic.id} 
                  className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium">{subtopic.title}</span>
                      {subtopic.completed && (
                        <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="ml-9">
                      <div className="w-full bg-border rounded-full h-2 mb-1">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${subtopicProgress}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {subtopic.difficulty} • {subtopic.estimatedTime}
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="text-sm font-medium">
                      {subtopicProgress}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {completedResourcesForSubtopic}/{totalResourcesForSubtopic} resources
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
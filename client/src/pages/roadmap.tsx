import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useLearningPlan, useUpdateSubtopic } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { CheckCircle, Circle, Route as RouteIcon } from "lucide-react";

export default function Roadmap() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/roadmap/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);
  const updateSubtopic = useUpdateSubtopic();

  const handleSubtopicToggle = (subtopicId: string, completed: boolean) => {
    updateSubtopic.mutate({
      id: subtopicId,
      updates: { completed },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="loading-spinner w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <RouteIcon className="mx-auto mb-4" size={48} />
        <p>Create a learning plan to see your daily roadmap</p>
      </div>
    );
  }

  const roadmapWithSubtopics = currentPlan.roadmap.map((day, dayIndex) => {
    const subtopicsPerDay = Math.ceil(currentPlan.subtopics.length / currentPlan.roadmap.length);
    const startIndex = dayIndex * subtopicsPerDay;
    const endIndex = Math.min(startIndex + subtopicsPerDay, currentPlan.subtopics.length);
    
    return {
      ...day,
      subtopics: currentPlan.subtopics.slice(startIndex, endIndex)
    };
  });

  return (
    <div className="space-y-6 fade-in">
      <Card>
        <CardHeader>
          <CardTitle>Daily Learning Roadmap</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {roadmapWithSubtopics.map(day => (
              <div key={day.id} className="bg-muted rounded-lg p-4" data-testid={`roadmap-day-${day.day}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium">Day {day.day}</h4>
                    <p className="text-sm text-muted-foreground">{day.date}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {day.completed ? (
                      <CheckCircle className="text-green-400" size={20} />
                    ) : (
                      <Circle className="text-muted-foreground" size={20} />
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  {day.subtopics.map(subtopic => {
                    if (!subtopic) return null;
                    return (
                      <div 
                        key={subtopic.id} 
                        className="flex items-center space-x-3 p-2 bg-background rounded"
                        data-testid={`subtopic-${subtopic.id}`}
                      >
                        <Checkbox
                          checked={Boolean(subtopic.completed)}
                          onCheckedChange={(checked) => 
                            handleSubtopicToggle(subtopic.id, Boolean(checked))
                          }
                          data-testid={`checkbox-subtopic-${subtopic.id}`}
                        />
                        <div className="flex-1">
                          <span className={`text-sm font-medium ${
                            subtopic.completed ? 'line-through text-muted-foreground' : ''
                          }`}>
                            {subtopic.title}
                          </span>
                          <p className="text-xs text-muted-foreground">
                            {subtopic.estimatedTime} • {subtopic.difficulty}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLearningPlan, useUpdateSubtopic, useUpdateResource } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { ExternalLink, Play, BookOpen, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function Resources() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/resources/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);
  const updateSubtopic = useUpdateSubtopic();
  const updateResource = useUpdateResource();
  const [notesChanges, setNotesChanges] = useState<Record<string, string>>({});

  function handleSubtopicComplete(subtopicId: string, isCompleted: boolean) {
    updateSubtopic.mutate({
      id: subtopicId,
      updates: { completed: isCompleted },
    });
  }

  function handleResourceComplete(resourceId: string, isCompleted: boolean) {
    updateResource.mutate({
      id: resourceId,
      updates: { completed: isCompleted },
    });
  }

  function updateNotes(subtopicId: string, notes: string) {
    setNotesChanges(prevNotes => ({ ...prevNotes, [subtopicId]: notes }));
  }

  function saveSubtopicNotes(subtopicId: string) {
    const updatedNotes = notesChanges[subtopicId];
    if (updatedNotes !== undefined) {
      updateSubtopic.mutate({
        id: subtopicId,
        updates: { notes: updatedNotes },
      });
      // Clear the notes change after saving
      setNotesChanges(prevNotes => {
        const { [subtopicId]: _, ...remainingNotes } = prevNotes;
        return remainingNotes;
      });
    }
  }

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
        <p className="text-muted-foreground">Your learning resources will appear here after creating a plan.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen size={20} />
            Learning Resources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {currentPlan.subtopics.map((subtopic, index) => (
              <div 
                key={subtopic.id} 
                className="bg-muted/50 rounded-lg p-6 transition-colors hover:bg-muted/70"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <h4 className="font-semibold text-lg">{subtopic.title}</h4>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={Boolean(subtopic.completed)}
                      onCheckedChange={(checked) => 
                        handleSubtopicComplete(subtopic.id, Boolean(checked))
                      }
                    />
                    <span className="text-sm text-muted-foreground">Mark complete</span>
                    {subtopic.completed && (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                </div>
                
                <p className="text-muted-foreground mb-6 leading-relaxed">{subtopic.description}</p>
                
                <div className="space-y-3 mb-6">
                  {subtopic.resources.map(resource => (
                    <div 
                      key={resource.id} 
                      className="flex items-center space-x-3 p-3 bg-background rounded-lg border hover:border-border/60 transition-colors"
                    >
                      <Checkbox
                        checked={Boolean(resource.completed)}
                        onCheckedChange={(checked) => 
                          handleResourceComplete(resource.id, Boolean(checked))
                        }
                      />
                      <div className="flex-1">
                        <a 
                          href={resource.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`text-sm font-medium hover:underline transition-colors ${
                            resource.completed 
                              ? 'line-through text-muted-foreground' 
                              : 'text-blue-600 hover:text-blue-800'
                          }`}
                        >
                          {resource.title}
                        </a>
                        <p className="text-xs text-muted-foreground mt-1">{resource.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                            {resource.type}
                          </span>
                        </div>
                      </div>
                      <div className="text-muted-foreground">
                        {resource.type === 'video' ? (
                          <Play size={16} />
                        ) : (
                          <ExternalLink size={16} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t border-border pt-4">
                  <Label htmlFor={`notes-${subtopic.id}`} className="text-sm font-medium">
                    Personal Notes
                  </Label>
                  <Textarea
                    id={`notes-${subtopic.id}`}
                    className="mt-2 resize-none"
                    rows={3}
                    placeholder="Add your thoughts, key insights, or questions about this subtopic..."
                    value={notesChanges[subtopic.id] ?? subtopic.notes ?? ''}
                    onChange={(e) => updateNotes(subtopic.id, e.target.value)}
                  />
                  {notesChanges[subtopic.id] !== undefined && (
                    <Button 
                      size="sm" 
                      className="mt-3"
                      onClick={() => saveSubtopicNotes(subtopic.id)}
                    >
                      Save Notes
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
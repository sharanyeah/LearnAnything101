import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateLearningPlan } from "@/hooks/use-learning-plan";
import { LocalApi } from "@/lib/localApi";
import { fetchWikipediaSummary, generateWikipediaUrl, generateYouTubeSearchUrl } from "@/services/wikipedia";
import { generateSubtopics, createDailyRoadmap } from "@/services/text-analysis";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Wand2, RotateCcw, CheckCircle } from "lucide-react";

export default function CreatePlan() {
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const createPlan = useCreateLearningPlan();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!topic.trim() || !duration) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const durationNum = parseInt(duration);
    if (durationNum < 1 || durationNum > 365) {
      toast({
        title: "Error",
        description: "Duration must be between 1 and 365 days",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const summary = await fetchWikipediaSummary(topic);
      
      const subtopicsData = generateSubtopics(summary, topic);
      
      const planData = {
        topic: topic.trim(),
        duration: durationNum,
        progress: 0,
      };
      
      const plan = await createPlan.mutateAsync(planData);
      
      for (let i = 0; i < subtopicsData.length; i++) {
        const subtopicData = subtopicsData[i];
        const subtopic = await LocalApi.createSubtopic({
          planId: plan.id,
          title: subtopicData.title,
          description: subtopicData.description,
          estimatedTime: subtopicData.estimatedTime,
          difficulty: subtopicData.difficulty,
          orderIndex: i,
        });
        
        const resources = [
          {
            title: `${subtopicData.title} - Wikipedia`,
            type: 'article',
            url: generateWikipediaUrl(subtopicData.title),
            description: 'Comprehensive Wikipedia article',
          },
          {
            title: `${subtopicData.title} Tutorial`,
            type: 'video',
            url: generateYouTubeSearchUrl(`${subtopicData.title} tutorial`),
            description: 'Video tutorials and explanations',
          },
          {
            title: `${topic}: ${subtopicData.title}`,
            type: 'video',
            url: generateYouTubeSearchUrl(`${topic} ${subtopicData.title}`),
            description: 'Related video content',
          },
          {
            title: `${subtopicData.title} Guide`,
            type: 'article',
            url: `https://www.google.com/search?q=${encodeURIComponent(subtopicData.title + ' guide tutorial')}`,
            description: 'Online guides and tutorials',
          },
        ];
        
        for (let j = 0; j < resources.length; j++) {
          await LocalApi.createResource({
            subtopicId: subtopic.id,
            ...resources[j],
            orderIndex: j,
          });
        }
      }
      
      const roadmapData = createDailyRoadmap(subtopicsData.length, durationNum);
      
      for (const dayData of roadmapData) {
        await LocalApi.createRoadmapDay({
          planId: plan.id,
          day: dayData.day,
          date: dayData.date,
          subtopicIds: dayData.subtopicIndices.map(i => `subtopic_${i + 1}`), // This is simplified
        });
      }
      
      setShowSuccess(true);
      
      setTimeout(() => {
        setShowSuccess(false);
        setLocation(`/plan/${plan.id}`);
      }, 3000);
      
    } catch (error) {
      console.error("Error generating learning plan:", error);
      toast({
        title: "Error",
        description: "Failed to generate learning plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setTopic("");
    setDuration("");
    setShowSuccess(false);
  };

  return (
    <div className="max-w-2xl mx-auto fade-in">
      <Card>
        <CardHeader>
          <CardTitle>Create New Learning Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="topic">Learning Topic</Label>
              <Input
                id="topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Machine Learning, Spanish Language, Photography..."
                required
                data-testid="input-topic"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter any topic you want to learn about
              </p>
            </div>
            
            <div>
              <Label htmlFor="duration">Study Duration (Days)</Label>
              <Input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 30"
                min="1"
                max="365"
                required
                data-testid="input-duration"
              />
              <p className="text-xs text-muted-foreground mt-1">
                How many days do you want to dedicate to this topic?
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                type="submit" 
                disabled={isGenerating}
                data-testid="button-generate-plan"
              >
                {isGenerating ? (
                  <>
                    <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2" size={16} />
                    Generate Learning Plan
                  </>
                )}
              </Button>
              
              <Button 
                type="button" 
                variant="secondary"
                onClick={resetForm}
                data-testid="button-reset-form"
              >
                <RotateCcw className="mr-2" size={16} />
                Reset
              </Button>
            </div>
          </form>
          
          {}
          {isGenerating && (
            <div className="mt-8 text-center">
              <div className="inline-flex items-center space-x-3">
                <div className="loading-spinner w-6 h-6 border-2 border-primary border-t-transparent rounded-full"></div>
                <span>Generating your personalized learning plan...</span>
              </div>
            </div>
          )}
          
          {}
          {showSuccess && (
            <div className="mt-8 fade-in">
              <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4" data-testid="success-message">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="text-green-400" size={20} />
                  <span className="font-medium text-green-400">Learning Plan Created Successfully!</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Your personalized learning roadmap has been generated. Redirecting to dashboard...
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

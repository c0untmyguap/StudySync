import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StudyPlan() {
  const [plan, setPlan] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchStudyPlan();
  }, []);

  const fetchStudyPlan = async () => {
    try {
      const response = await fetch('/llm/study_plan');
      const data = await response.text();
      setPlan(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load study plan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Generating your study plan...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Personalized Study Plan</h1>
        <p className="text-muted-foreground mt-1">
          AI-optimized schedule based on your workload
        </p>
      </div>

      <Card className="shadow-lg border-secondary/20">
        <CardHeader className="bg-secondary/10">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-secondary" />
            Weekly Study Plan
          </CardTitle>
          <CardDescription>
            Personalized recommendations for optimal learning
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex gap-3">
              <Calendar className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
              <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                {plan}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

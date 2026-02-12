import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Insights() {
  const [insights, setInsights] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const response = await fetch('/llm/insights');
      const data = await response.text();
      setInsights(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load AI insights",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Generating insights...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">AI Insights</h1>
        <p className="text-muted-foreground mt-1">
          Smart analysis of your workload and schedule
        </p>
      </div>

      <Card className="shadow-lg border-primary/20">
        <CardHeader className="bg-accent/50">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            Workload Analysis
          </CardTitle>
          <CardDescription>AI-powered insights about your schedule</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex gap-3">
              <Lightbulb className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
              <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                {insights}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

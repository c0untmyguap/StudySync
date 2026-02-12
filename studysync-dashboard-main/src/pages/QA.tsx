import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function QA() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim()) {
      toast({
        title: "Error",
        description: "Please enter a question",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/llm/query?question=${encodeURIComponent(question)}`);
      const data = await response.text();
      setAnswer(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get answer",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Ask StudySync AI</h1>
        <p className="text-muted-foreground mt-1">
          Get answers about your schedule and workload
        </p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Q&A Assistant
          </CardTitle>
          <CardDescription>
            Ask me anything about your classes, schedule, or study recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., When should I study for my midterms?"
              className="flex-1"
              disabled={loading}
            />
            <Button type="submit" disabled={loading} className="gap-2">
              <Send className="h-4 w-4" />
              Ask
            </Button>
          </form>

          {answer && (
            <Card className="bg-accent/50 border-accent-foreground/20">
              <CardContent className="pt-6">
                <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {answer}
                </div>
              </CardContent>
            </Card>
          )}

          {loading && (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              Thinking...
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

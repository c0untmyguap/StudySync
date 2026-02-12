import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { TrendingUp, Award, AlertCircle, CheckCircle, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CourseProgress {
  hours: number;
  percentage: number;
  remaining: number;
}

interface Recommendation {
  type: string;
  message: string;
  priority: string;
}

export default function Progress() {
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [courseCompletion, setCourseCompletion] = useState<Record<string, CourseProgress>>({});
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [studyPlan, setStudyPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchProgressData();
  }, []);

  const fetchProgressData = async () => {
    try {
      const [hoursRes, completionRes, recsRes, planRes] = await Promise.all([
        fetch("/progress/weekly_hours"),
        fetch("/progress/course_completion"),
        fetch("/recommendations/suggestions"),
        fetch("/recommendations/study_plan"),
      ]);

      if (hoursRes.ok) {
        const data = await hoursRes.json();
        setWeeklyHours(data.total_weekly_hours);
      }
      if (completionRes.ok) {
        const data = await completionRes.json();
        setCourseCompletion(data.courses);
      }
      if (recsRes.ok) {
        const data = await recsRes.json();
        setRecommendations(data.recommendations);
      }
      if (planRes.ok) {
        const data = await planRes.json();
        setStudyPlan(data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load progress data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Analyzing your progress...</div>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "text-red-600 bg-red-50 border-red-200";
      case "high":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "medium":
        return "text-blue-600 bg-blue-50 border-blue-200";
      default:
        return "text-green-600 bg-green-50 border-green-200";
    }
  };

  const getPriorityIcon = (priority: string) => {
    if (priority === "critical" || priority === "high") {
      return <AlertCircle className="h-4 w-4" />;
    }
    return <CheckCircle className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Progress & Trends</h1>
        <p className="text-muted-foreground mt-1">
          Track your academic progress and get personalized recommendations
        </p>
      </div>

      {/* Weekly Hours Summary */}
      <Card className="shadow-lg bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-blue-600" />
            Weekly Study Hours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-blue-600">
            {weeklyHours.toFixed(1)}
            <span className="text-lg text-muted-foreground ml-2">hours</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Recommended: ~45 hours per course for complete mastery
          </p>
        </CardContent>
      </Card>

      {/* Course Completion Progress */}
      {Object.keys(courseCompletion).length > 0 && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-6 w-6" />
              Course Completion Progress
            </CardTitle>
            <CardDescription>
              Estimated progress based on study hours
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(courseCompletion).map(([course, progress]) => (
              <div key={course} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{course}</span>
                  <span className="text-sm text-muted-foreground">
                    {progress.percentage.toFixed(1)}%
                  </span>
                </div>
                <ProgressBar value={progress.percentage} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  {progress.hours.toFixed(1)} hours completed • {progress.remaining.toFixed(1)} hours remaining
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Study Plan Recommendations */}
      {studyPlan && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-6 w-6" />
              Your Study Plan
            </CardTitle>
            <CardDescription>
              Personalized recommendations based on your schedule
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">Recommended Daily Study</p>
                <p className="text-2xl font-bold">{studyPlan.recommended_daily_study} hrs</p>
              </div>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">Weekly Target</p>
                <p className="text-2xl font-bold">{studyPlan.weekly_target} hrs</p>
              </div>
            </div>
            {studyPlan.focus_areas && studyPlan.focus_areas.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Priority Courses</h4>
                {studyPlan.focus_areas.map((area: any) => (
                  <div key={area.course} className="text-sm p-2 bg-muted rounded">
                    <p className="font-medium">{area.course}</p>
                    <p className="text-xs text-muted-foreground">
                      Suggested: {area.suggested_sessions} study session(s) of ~{(area.hours / area.suggested_sessions).toFixed(1)} hours
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Smart Recommendations */}
      {recommendations.length > 0 && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-6 w-6" />
              Smart Recommendations
            </CardTitle>
            <CardDescription>
              Personalized tips to optimize your study schedule
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-l-4 flex gap-3 ${getPriorityColor(rec.priority)}`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getPriorityIcon(rec.priority)}
                </div>
                <div>
                  <p className="text-sm font-medium capitalize">{rec.type.replace(/_/g, " ")}</p>
                  <p className="text-sm mt-1">{rec.message}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}


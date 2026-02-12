import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface HoursData {
  courses: string[];
  hours: number[];
}

interface BusiestDay {
  day: string;
  hours: number;
}

export default function Analytics() {
  const [hoursData, setHoursData] = useState<HoursData | null>(null);
  const [busiestDay, setBusiestDay] = useState<BusiestDay | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [hoursRes, busiestRes] = await Promise.all([
        fetch('/analytics/hours'),
        fetch('/analytics/busiest_day'),
      ]);
      
      const hoursData = await hoursRes.json();
      const busiestData = await busiestRes.json();
      
      setHoursData(hoursData);
      setBusiestDay(busiestData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const chartData = hoursData
    ? hoursData.courses.map((course, index) => ({
        course,
        hours: hoursData.hours[index],
      }))
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-1">Insights into your study schedule</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-lg md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Hours per Course
            </CardTitle>
            <CardDescription>Weekly time commitment by course</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="course" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-secondary" />
              Busiest Day
            </CardTitle>
            <CardDescription>Your most packed day of the week</CardDescription>
          </CardHeader>
          <CardContent>
            {busiestDay && (
              <div className="space-y-2">
                <div className="text-4xl font-bold text-primary">{busiestDay.day}</div>
                <div className="text-xl text-muted-foreground">
                  {busiestDay.hours} hours of classes
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

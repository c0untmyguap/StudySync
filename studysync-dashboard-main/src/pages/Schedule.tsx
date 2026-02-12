import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AddClassForm from "../components/AddClassForm"; // <-- make sure this path is correct

interface ClassItem {
  course: string;
  day: string;
  start: string;
  end: string;
  location: string;
}

export default function Schedule() {
  const [schedule, setSchedule] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const response = await fetch("/schedule");
      const data = await response.json();
      // ✅ backend returns { "schedule": [...] }
      setSchedule(data.schedule || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load schedule",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Class Schedule</h1>
          <p className="text-muted-foreground mt-1">
            Manage your weekly classes
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Class
        </Button>
      </div>

      {/* Toggle Add Class Form */}
      {showForm && <AddClassForm onClassAdded={fetchSchedule} />}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading schedule...</div>
        </div>
      ) : (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Weekly Schedule
            </CardTitle>
            <CardDescription>Your classes for this week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-semibold text-foreground">
                      Course
                    </th>
                    <th className="text-left p-3 font-semibold text-foreground">
                      Day
                    </th>
                    <th className="text-left p-3 font-semibold text-foreground">
                      Start
                    </th>
                    <th className="text-left p-3 font-semibold text-foreground">
                      End
                    </th>
                    <th className="text-left p-3 font-semibold text-foreground">
                      Location
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-border hover:bg-accent transition-colors"
                    >
                      <td className="p-3 font-medium text-foreground">
                        {item.course}
                      </td>
                      <td className="p-3 text-muted-foreground">{item.day}</td>
                      <td className="p-3 text-muted-foreground">{item.start}</td>
                      <td className="p-3 text-muted-foreground">{item.end}</td>
                      <td className="p-3 text-muted-foreground">
                        {item.location}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

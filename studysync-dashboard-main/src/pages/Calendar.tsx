import GoogleCalendarSettings from "@/components/GoogleCalendarSettings";

export default function Calendar() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Google Calendar</h1>
        <p className="text-muted-foreground mt-1">Manage your Google Calendar integration and sync settings</p>
      </div>

      <GoogleCalendarSettings />
    </div>
  );
}

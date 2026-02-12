import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Calendar, RefreshCw, Check, AlertCircle } from "lucide-react";

export default function GoogleCalendarSettings() {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const response = await fetch("/calendar/status");
      const data = await response.json();
      setIsConnected(data.connected);
    } catch (error) {
      console.error("Error checking calendar status:", error);
    }
  };

  const handleConnectGoogle = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/auth/google/url");
      const data = await response.json();
      
      if (data.error) {
        toast({
          title: "Setup Required",
          description: data.message,
          variant: "destructive",
        });
        return;
      }

      // Redirect to Google OAuth
      window.location.href = data.auth_url;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get Google authentication URL",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncPush = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/calendar/sync/push", { method: "POST" });
      const data = await response.json();
      
      if (data.error) {
        toast({
          title: "Error",
          description: data.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: data.message,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sync schedule to Google Calendar",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncPull = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/calendar/sync/pull", { method: "POST" });
      const data = await response.json();
      
      if (data.error) {
        toast({
          title: "Error",
          description: data.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: data.message,
        });
        // Optionally refresh the schedule view here
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to import schedule from Google Calendar",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearCalendar = async () => {
    if (!window.confirm("Are you sure you want to clear all StudySync events from Google Calendar?")) {
      return;
    }

    setIsSyncing(true);
    try {
      const response = await fetch("/calendar/sync/clear", { method: "POST" });
      const data = await response.json();
      
      if (data.error) {
        toast({
          title: "Error",
          description: data.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: data.message,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear Google Calendar",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Google Calendar Integration</h2>
        <p className="text-muted-foreground mt-1">
          Sync your schedule with Google Calendar for automatic event creation and management
        </p>
      </div>

      {/* Connection Status */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-6 w-6" />
            Connection Status
          </CardTitle>
          <CardDescription>
            Manage your Google Calendar integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              {isConnected ? (
                <>
                  <Check className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-600">Connected</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                  <span className="font-medium text-yellow-600">Not Connected</span>
                </>
              )}
            </div>
            <Button
              onClick={handleConnectGoogle}
              disabled={isLoading || isConnected}
              variant={isConnected ? "outline" : "default"}
            >
              {isConnected ? "✓ Connected" : "Connect Google"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {isConnected
              ? "Your StudySync schedule is connected to your Google Calendar. You can now sync events."
              : "Click 'Connect Google' to link your Google Calendar account with StudySync."}
          </p>
        </CardContent>
      </Card>

      {/* Sync Operations */}
      {isConnected && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-6 w-6" />
              Sync Options
            </CardTitle>
            <CardDescription>
              Push your schedule to Google Calendar or pull events from it
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Push Sync */}
              <div className="p-4 border rounded-lg space-y-3">
                <h3 className="font-medium flex items-center gap-2">
                  <span className="text-lg">📤</span> Push to Google Calendar
                </h3>
                <p className="text-sm text-muted-foreground">
                  Add all your StudySync classes to your Google Calendar. Events are labeled with "StudySync" for easy identification.
                </p>
                <Button
                  onClick={handleSyncPush}
                  disabled={isSyncing}
                  className="w-full"
                >
                  {isSyncing ? "Syncing..." : "Sync Schedule"}
                </Button>
              </div>

              {/* Pull Sync */}
              <div className="p-4 border rounded-lg space-y-3">
                <h3 className="font-medium flex items-center gap-2">
                  <span className="text-lg">📥</span> Pull from Google Calendar
                </h3>
                <p className="text-sm text-muted-foreground">
                  Import StudySync events from your Google Calendar. Only events tagged with "StudySync" will be imported.
                </p>
                <Button
                  onClick={handleSyncPull}
                  disabled={isSyncing}
                  className="w-full"
                  variant="outline"
                >
                  {isSyncing ? "Importing..." : "Import Events"}
                </Button>
              </div>
            </div>

            {/* Clear Option */}
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg space-y-3">
              <h3 className="font-medium text-destructive">Clear StudySync Events</h3>
              <p className="text-sm text-muted-foreground">
                Remove all StudySync-tagged events from your Google Calendar. This cannot be undone.
              </p>
              <Button
                onClick={handleClearCalendar}
                disabled={isSyncing}
                variant="destructive"
                className="w-full"
              >
                {isSyncing ? "Clearing..." : "Clear Events"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Setup Instructions */}
      {!isConnected && (
        <Card className="shadow-lg bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Setup Required</CardTitle>
            <CardDescription className="text-blue-800">
              Before connecting, you need to set up Google Calendar API
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-blue-900 space-y-2">
            <p>1. Check the GOOGLE_CALENDAR_SETUP.md file in your project root</p>
            <p>2. Follow the setup instructions to create a Google Cloud project</p>
            <p>3. Download your credentials and save as google_credentials.json</p>
            <p>4. Restart the backend server</p>
            <p>5. Come back and click "Connect Google" to authenticate</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

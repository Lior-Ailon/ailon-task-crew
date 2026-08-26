import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersManager } from "@/components/UsersManager";
import { TeamsConnectCard } from "@/components/TeamsConnectCard";
import { MonthlyTargetEditor } from "@/components/MonthlyTarget";
import { NotificationSettings } from "@/components/NotificationSettings";
import { ShieldCheck, Settings as SettingsIcon, Plug, Target, KeyRound, Bell, DatabaseBackup } from "lucide-react";
import { ApiKeysManager } from "@/components/ApiKeysManager";
import { DataBackup } from "@/components/DataBackup";

export const Route = createFileRoute("/_authenticated/settings")({
  ssr: false,
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="size-6" /> הגדרות
        </h1>
        <p className="text-sm text-muted-foreground">ניהול הגדרות המערכת</p>
      </div>

      <Tabs defaultValue="users" dir="rtl">
        <TabsList>
          <TabsTrigger value="users" className="gap-2">
            <ShieldCheck className="size-4" /> משתמשים
          </TabsTrigger>
          <TabsTrigger value="integrations" className="gap-2">
            <Plug className="size-4" /> אינטגרציות
          </TabsTrigger>
          <TabsTrigger value="goals" className="gap-2">
            <Target className="size-4" /> יעדים
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="size-4" /> התראות
          </TabsTrigger>
          <TabsTrigger value="api" className="gap-2">
            <KeyRound className="size-4" /> API
          </TabsTrigger>
          <TabsTrigger value="backup" className="gap-2">
            <DatabaseBackup className="size-4" /> גיבוי
          </TabsTrigger>
        </TabsList>
        <TabsContent value="users" className="mt-6">
          <UsersManager />
        </TabsContent>
        <TabsContent value="integrations" className="mt-6 space-y-4">
          <TeamsConnectCard />
        </TabsContent>
        <TabsContent value="goals" className="mt-6 space-y-4">
          <MonthlyTargetEditor />
        </TabsContent>
        <TabsContent value="notifications" className="mt-6 space-y-4">
          <NotificationSettings />
        </TabsContent>
        <TabsContent value="api" className="mt-6 space-y-4">
          <ApiKeysManager />
        </TabsContent>
        <TabsContent value="backup" className="mt-6 space-y-4">
          <DataBackup />
        </TabsContent>
      </Tabs>
    </div>
  );
}

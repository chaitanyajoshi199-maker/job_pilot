import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/actions/auth";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";

export default async function DashboardPage() {
  const insforge = await createInsforgeServer();
  const { data: { user } } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: user!.id,
    event: "dashboard_viewed",
  });
  posthog.identify({
    distinctId: user!.id,
    properties: { email: user!.email },
  });
  await shutdownPostHog();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-surface border border-border rounded-2xl p-8 shadow-md max-w-md w-full flex flex-col gap-6">
        <h1 className="text-xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-secondary">
          Welcome, <span className="font-semibold text-text-primary">{user.email}</span>!
        </p>
        <p className="text-xs text-text-muted">
          Your JobPilot dashboard is currently being set up. This is a temporary placeholder.
        </p>
        <form action={signOutAction}>
          <Button variant="secondary" type="submit" className="w-full">
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );
}

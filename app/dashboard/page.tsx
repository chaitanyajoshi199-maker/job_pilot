import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/actions/auth";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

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
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 py-8 flex flex-col items-center justify-center">
        <div className="bg-surface border border-border rounded-2xl p-8 shadow-md max-w-md w-full flex flex-col gap-6 text-center">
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
      </main>
      <Footer />
    </div>
  );
}


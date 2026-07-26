import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FindJobsClient } from "@/components/find-jobs/FindJobsClient";

export const metadata: Metadata = {
  title: "Find Jobs — JobPilot",
  description:
    "Explore, filter, and sort tech opportunities that match your professional profile with GPT-4o scores.",
};

export default async function FindJobsPage() {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* SEO Heading */}
        <h1 className="sr-only">Find Jobs</h1>
        
        {/* Client Interactive Area */}
        <FindJobsClient userId={user.id} />
      </main>
      <Footer />
    </div>
  );
}

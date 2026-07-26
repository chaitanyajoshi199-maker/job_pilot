import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JobDetailsClient } from "@/components/job-details/JobDetailsClient";
import { Button } from "@/components/ui/button";

type Props = {
  params: Promise<{ id: string }>;
};

// Generates dynamic page titles and description for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const insforge = await createInsforgeServer();
    
    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return { title: "Login — JobPilot" };
    }

    const { data: job } = await insforge.database
      .from("jobs")
      .select("title, company")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (job) {
      return {
        title: `${job.title} at ${job.company} — JobPilot`,
        description: `Read AI match reasoning, requirements, and profile comparison for ${job.title} at ${job.company}.`,
      };
    }
  } catch (error) {
    console.error("[generateMetadata]", error);
  }

  return {
    title: "Job Details — JobPilot",
    description: "View specific job description, skills match analysis, and research company dossier.",
  };
}

export default async function JobDetailsPage({ params }: Props) {
  const { id } = await params;
  const insforge = await createInsforgeServer();
  
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch the job record, ensuring it belongs to the logged-in user
  const { data: job, error } = await insforge.database
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !job) {
    console.error(`[JobDetailsPage] Error or job not found for ID: ${id}`, error);
    
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-8 py-8 flex flex-col justify-center items-center">
          <div className="bg-surface border border-border rounded-2xl p-8 max-w-md w-full text-center shadow-md flex flex-col items-center gap-4">
            <div className="w-12 h-12 bg-surface-tertiary border border-border flex items-center justify-center rounded-xl shadow-[0px_1px_2px_rgba(0,0,0,0.02)]">
              <Building2 className="h-6 w-6 text-text-secondary" />
            </div>
            <h2 className="text-base font-semibold text-text-primary">
              Job listing not found
            </h2>
            <p className="text-xs text-text-muted">
              We couldn&apos;t retrieve the details for this job listing. It may have been removed or you may not have permission to view it.
            </p>
            <Button variant="default" className="bg-accent text-accent-foreground w-full mt-2" asChild>
              <Link href="/find-jobs" className="inline-flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Find Jobs
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* SEO Heading */}
        <h1 className="sr-only">
          {job.title} at {job.company} — Job Details
        </h1>
        
        {/* Client Interactive Area */}
        <JobDetailsClient initialJob={job} userId={user.id} />
      </main>
      <Footer />
    </div>
  );
}

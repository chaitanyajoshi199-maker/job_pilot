"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { JobInfo } from "./JobInfo";
import { MatchScore } from "./MatchScore";
import { JobDescription } from "./JobDescription";
import { CompanyResearch, CompanyResearchDossier } from "./CompanyResearch";
import { JobActions } from "./JobActions";
import { posthog } from "@/lib/posthog-client";
import { Job } from "@/types/job";

// Formats found_at date to a relative string (e.g. "1 hour ago")
function getRelativeTimeDisplay(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.round(diffMs / (60 * 1000));
  const diffHours = Math.round(diffMs / (60 * 60 * 1000));
  const diffDays = Math.round(diffMs / (24 * 60 * 60 * 1000));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.round(diffDays / 7);
    return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  }
  const months = Math.round(diffDays / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

type JobDetailsClientProps = {
  initialJob: Job;
  userId: string;
};

export function JobDetailsClient({ initialJob, userId }: JobDetailsClientProps) {
  const searchParams = useSearchParams();
  const [job, setJob] = useState<Job>(initialJob);
  const [isResearching, setIsResearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fromPage = searchParams.get("fromPage");
  const backHref = fromPage ? `/find-jobs?page=${fromPage}` : "/find-jobs";

  const handleResearch = async () => {
    if (isResearching) return;

    try {
      setIsResearching(true);
      setError(null);

      // Track PostHog event before research starts
      posthog.capture("company_researched", {
        userId,
        jobId: job.id,
        company: job.company,
      });

      const response = await fetch("/api/agent/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobId: job.id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to complete company research.");
      }

      // Update state with updated job record containing the company_research dossier
      if (result.data) {
        setJob(result.data);
      }
    } catch (err: unknown) {
      console.error("[JobDetailsClient.handleResearch]", err);
      const errMsg = err instanceof Error ? err.message : "An unexpected error occurred during company research. Please try again.";
      setError(errMsg);
    } finally {
      setIsResearching(false);
    }
  };

  const relativeTime = getRelativeTimeDisplay(job.found_at);

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      {/* Back Link */}
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-accent transition-colors py-1 group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to Jobs
        </Link>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-2 bg-error-lightest border border-error-light rounded-md px-4 py-3 text-sm text-error-foreground w-full">
          <AlertCircle className="h-5 w-5 text-error shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Job Info Header Card & Metrics Cards */}
      <JobInfo job={job} relativeTime={relativeTime} />

      {/* AI Match Score and Skill Comparisons */}
      <MatchScore
        matchReason={job.match_reason}
        matchedSkills={job.matched_skills || []}
        missingSkills={job.missing_skills || []}
      />

      {/* Full Description Content */}
      <JobDescription
        aboutRole={job.about_role}
        responsibilities={job.responsibilities}
        requirements={job.requirements}
        niceToHave={job.nice_to_have}
        benefits={job.benefits}
        sourceUrl={job.source_url}
      />

      {/* AI Company Research Card */}
      <CompanyResearch
        companyName={job.company}
        dossier={job.company_research as CompanyResearchDossier | null}
        onResearch={handleResearch}
        isResearching={isResearching}
        sourceUrl={job.source_url || undefined}
      />

      {/* Footer Application CTA */}
      <JobActions
        company={job.company}
        externalApplyUrl={job.external_apply_url}
        sourceUrl={job.source_url}
      />
    </div>
  );
}

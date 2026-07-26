"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchControls } from "./SearchControls";
import { JobFilters } from "./JobFilters";
import { JobsTable } from "./JobsTable";
import { JobsPagination } from "./JobsPagination";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { insforge } from "@/lib/insforge-client";
import { posthog } from "@/lib/posthog-client";
import { Job } from "@/types/job";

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

const PAGE_SIZE = 10; // Show 10 jobs per page as requested by user

export function FindJobsClient({ userId }: { userId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read current page directly from the URL query parameters (Single Source of Truth)
  const currentPage = useMemo(() => {
    const pageVal = searchParams.get("page");
    return pageVal ? Number(pageVal) : 1;
  }, [searchParams]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [matchFilter, setMatchFilter] = useState("all");
  const [sortBy, setSortBy] = useState("score");
  const [isLoading, setIsLoading] = useState(true);

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.replace(`/find-jobs?${params.toString()}`, { scroll: false });
  };

  const handleSearchQueryChange = (query: string) => {
    setSearchQuery(query);
    handlePageChange(1);
  };

  const handleMatchFilterChange = (filter: string) => {
    setMatchFilter(filter);
    handlePageChange(1);
  };

  const handleSortByChange = (sort: string) => {
    setSortBy(sort);
    handlePageChange(1);
  };
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<{ totalFound: number; savedMatches: number } | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const fetchJobs = useCallback(async (showLoadingSpinner = true) => {
    try {
      if (showLoadingSpinner) {
        setIsLoading(true);
      }
      
      // Step 1: Query the latest completed agent run for this user
      const { data: runs, error: runError } = await insforge.database
        .from("agent_runs")
        .select("id")
        .eq("user_id", userId)
        .eq("status", "completed")
        .order("started_at", { ascending: false })
        .limit(1);

      if (runError) {
        console.error("Error fetching latest agent run:", runError);
        setJobs([]);
        return;
      }

      if (!runs || runs.length === 0) {
        setJobs([]);
        return;
      }

      // Step 2: Fetch only the jobs from this run
      const latestRunId = runs[0].id;
      const { data: jobsData, error: jobsError } = await insforge.database
        .from("jobs")
        .select("*")
        .eq("run_id", latestRunId);

      if (jobsError) {
        console.error("Error fetching jobs from InsForge:", jobsError);
      } else {
        setJobs(jobsData || []);
      }
    } catch (err) {
      console.error("Unexpected error fetching jobs:", err);
    } finally {
      if (showLoadingSpinner) {
        setIsLoading(false);
      }
    }
  }, [userId]);

  // Load jobs on mount
  useEffect(() => {
    if (userId) {
      const timer = setTimeout(() => {
        fetchJobs(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [userId, fetchJobs]);

  // Trigger search execution printout
  const handleSearch = async (title: string, location: string) => {
    if (!userId || isSearching) return;

    try {
      setIsSearching(true);
      setSearchResult(null);
      setSearchError(null);

      // Track PostHog start event
      posthog.capture("job_search_started", { jobTitle: title, location });

      const response = await fetch("/api/agent/find", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobTitle: title, location }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to search for jobs.");
      }

      setSearchResult({
        totalFound: result.totalFound,
        savedMatches: result.savedMatches,
      });

      // Track PostHog completed event
      posthog.capture("job_found", {
        userId,
        count: result.totalFound,
        savedMatches: result.savedMatches,
      });

      // Reload jobs from the database without showing the initial overlay spinner (cleaner UI)
      await fetchJobs(false);
      setMatchFilter("all");
      setSortBy("score");
      handlePageChange(1);
    } catch (err: unknown) {
      console.error("Search failed:", err);
      const errMsg = err instanceof Error ? err.message : "An unexpected error occurred during the search.";
      setSearchError(errMsg);
    } finally {
      setIsSearching(false);
    }
  };

  // Pagination resets are explicitly handled directly in user interaction event handlers.

  // Apply sorting and filtering logic
  const filteredAndSortedJobs = useMemo(() => {
    let result = jobs.map((job) => ({
      id: job.id,
      company: job.company,
      title: job.title,
      match_score: job.match_score,
      salary: job.salary,
      date_found: job.found_at,
      date_found_display: getRelativeTimeDisplay(job.found_at),
    }));

    // 1. Text Filter (case-insensitive)
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (job) =>
          job.company.toLowerCase().includes(query) ||
          job.title.toLowerCase().includes(query)
      );
    }

    // 2. Dropdown Match Filter
    if (matchFilter === "high") {
      result = result.filter((job) => job.match_score >= 70); // MATCH_THRESHOLD is 70
    } else if (matchFilter === "low") {
      result = result.filter((job) => job.match_score < 70);
    }

    // 3. Sorting
    if (sortBy === "score") {
      result.sort((a, b) => b.match_score - a.match_score);
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.date_found).getTime() - new Date(a.date_found).getTime());
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.date_found).getTime() - new Date(b.date_found).getTime());
    }

    return result;
  }, [jobs, searchQuery, matchFilter, sortBy]);

  // Compute Pagination slicing
  const totalResults = filteredAndSortedJobs.length;
  const totalPages = Math.ceil(totalResults / PAGE_SIZE) || 1;
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredAndSortedJobs.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedJobs, currentPage]);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Search Controls Card */}
      <SearchControls onSearch={handleSearch} isLoading={isSearching} />

      {/* Success Message Banner */}
      {searchResult && (
        <div className="flex items-center gap-2 bg-success-lightest border border-success-light rounded-md px-4 py-3 text-sm text-success-foreground w-full">
          <CheckCircle2 className="h-5 w-5 text-success-alt shrink-0 animate-bounce" />
          <span>
            {`Found ${searchResult.totalFound} jobs and saved ${searchResult.savedMatches} strong matches (match score ≥ 70%).`}
          </span>
        </div>
      )}

      {/* Error Message Banner */}
      {searchError && (
        <div className="flex items-center gap-2 bg-error-lightest border border-error-light rounded-md px-4 py-3 text-sm text-error-foreground w-full">
          <AlertCircle className="h-5 w-5 text-error shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Main List Section */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)] w-full flex flex-col gap-6">
        {/* Filtering and Sorting Row */}
        <JobFilters
          searchQuery={searchQuery}
          onSearchQueryChange={handleSearchQueryChange}
          matchFilter={matchFilter}
          onMatchFilterChange={handleMatchFilterChange}
          sortBy={sortBy}
          onSortByChange={handleSortByChange}
        />

        {/* Jobs Table */}
        <div className="border border-border-light rounded-xl overflow-hidden bg-surface min-h-[200px] flex flex-col justify-center">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="h-10 w-10 text-accent animate-spin mb-3" />
              <h3 className="text-sm font-semibold text-text-primary mb-1">Loading job listings...</h3>
              <p className="text-xs text-text-muted">Fetching matching jobs from your profile database.</p>
            </div>
          ) : (
            <JobsTable jobs={paginatedJobs} currentPage={currentPage} />
          )}
        </div>

        {/* Pagination & Credit Section */}
        {!isLoading && jobs.length > 0 && (
          <div className="flex flex-col gap-4">
            <JobsPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalResults={totalResults}
              resultsPerPage={PAGE_SIZE}
              onPageChange={handlePageChange}
            />
            
            {/* Adzuna Credit footer */}
            <div className="text-right">
              <span className="text-[10px] text-text-muted font-medium tracking-wide">
                Jobs by <a href="https://www.adzuna.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent underline transition-colors">Adzuna</a>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

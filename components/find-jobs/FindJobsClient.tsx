"use client";

import { useState, useMemo, useEffect } from "react";
import { SearchControls } from "./SearchControls";
import { JobFilters } from "./JobFilters";
import { JobsTable } from "./JobsTable";
import { JobsPagination } from "./JobsPagination";

// 48 High-Fidelity Mock Jobs representing the database/Adzuna results
const MOCK_JOBS = [
  {
    id: "job-1",
    company: "Vercel",
    title: "Senior Frontend Engineer",
    match_score: 94,
    salary: "$160k - $200k",
    date_found: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    date_found_display: "2 hours ago",
  },
  {
    id: "job-2",
    company: "Stripe",
    title: "Staff UI Engineer",
    match_score: 88,
    salary: "$180k - $240k",
    date_found: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    date_found_display: "Yesterday",
  },
  {
    id: "job-3",
    company: "Linear",
    title: "Product Engineer",
    match_score: 96,
    salary: "$150k - $190k",
    date_found: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), // Yesterday
    date_found_display: "Yesterday",
  },
  {
    id: "job-4",
    company: "Notion",
    title: "Frontend Developer",
    match_score: 72,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    date_found_display: "2 days ago",
  },
  {
    id: "job-5",
    company: "OpenAI",
    title: "Design Engineer",
    match_score: 91,
    salary: "$200k - $280k",
    date_found: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    date_found_display: "3 days ago",
  },
  {
    id: "job-6",
    company: "Figma",
    title: "Software Engineer, Editor",
    match_score: 85,
    salary: "$170k - $220k",
    date_found: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
    date_found_display: "4 days ago",
  },
  {
    id: "job-7",
    company: "Google",
    title: "Staff Software Engineer",
    match_score: 93,
    salary: "$220k - $310k",
    date_found: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "5 days ago",
  },
  {
    id: "job-8",
    company: "Apple",
    title: "iOS Developer",
    match_score: 76,
    salary: "$140k - $190k",
    date_found: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "6 days ago",
  },
  {
    id: "job-9",
    company: "Amazon",
    title: "Cloud Infrastructure Engineer",
    match_score: 68,
    salary: "$130k - $180k",
    date_found: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 week ago",
  },
  {
    id: "job-10",
    company: "Meta",
    title: "Frontend Architect",
    match_score: 95,
    salary: "$240k - $320k",
    date_found: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 week ago",
  },
  {
    id: "job-11",
    company: "Netflix",
    title: "Senior UI Engineer",
    match_score: 89,
    salary: "$210k - $290k",
    date_found: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 week ago",
  },
  {
    id: "job-12",
    company: "Microsoft",
    title: "React Native Developer",
    match_score: 81,
    salary: "$120k - $160k",
    date_found: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 week ago",
  },
  {
    id: "job-13",
    company: "Airbnb",
    title: "Full Stack Engineer",
    match_score: 87,
    salary: "$160k - $210k",
    date_found: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "2 weeks ago",
  },
  {
    id: "job-14",
    company: "Uber",
    title: "Senior Systems Engineer",
    match_score: 64,
    salary: "$180k - $230k",
    date_found: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "2 weeks ago",
  },
  {
    id: "job-15",
    company: "Slack",
    title: "Frontend Developer",
    match_score: 90,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "2 weeks ago",
  },
  {
    id: "job-16",
    company: "Zoom",
    title: "Video Infrastructure Engineer",
    match_score: 58,
    salary: "$140k - $180k",
    date_found: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "3 weeks ago",
  },
  {
    id: "job-17",
    company: "Coinbase",
    title: "Web3 React Engineer",
    match_score: 83,
    salary: "$150k - $200k",
    date_found: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "3 weeks ago",
  },
  {
    id: "job-18",
    company: "Pinterest",
    title: "UI Engineer",
    match_score: 79,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "3 weeks ago",
  },
  {
    id: "job-19",
    company: "Datadog",
    title: "Solutions Engineer",
    match_score: 73,
    salary: "$120k - $160k",
    date_found: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "3 weeks ago",
  },
  {
    id: "job-20",
    company: "Snowflake",
    title: "Backend Database Architect",
    match_score: 62,
    salary: "$200k - $270k",
    date_found: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-21",
    company: "Shopify",
    title: "Theme Developer",
    match_score: 77,
    salary: "$90k - $120k",
    date_found: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-22",
    company: "Spotify",
    title: "Senior Client Engineer",
    match_score: 84,
    salary: "$150k - $190k",
    date_found: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-23",
    company: "Twitter",
    title: "Frontend Developer",
    match_score: 70,
    salary: "$140k - $180k",
    date_found: new Date(Date.now() - 33 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-24",
    company: "Canva",
    title: "Graphics UI Engineer",
    match_score: 92,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-25",
    company: "GitLab",
    title: "DevOps Engineer",
    match_score: 86,
    salary: "$140k - $180k",
    date_found: new Date(Date.now() - 36 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-26",
    company: "Atlassian",
    title: "React Developer",
    match_score: 82,
    salary: "$150k - $190k",
    date_found: new Date(Date.now() - 37 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-27",
    company: "Adobe",
    title: "Product Designer",
    match_score: 75,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 38 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-28",
    company: "Salesforce",
    title: "Full Stack Developer",
    match_score: 69,
    salary: "$140k - $190k",
    date_found: new Date(Date.now() - 39 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-29",
    company: "ZoomInfo",
    title: "React Engineer",
    match_score: 78,
    salary: "$120k - $160k",
    date_found: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-30",
    company: "LinkedIn",
    title: "UI Developer",
    match_score: 80,
    salary: "$140k - $180k",
    date_found: new Date(Date.now() - 41 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-31",
    company: "Reddit",
    title: "Frontend Software Engineer",
    match_score: 90,
    salary: "$150k - $200k",
    date_found: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-32",
    company: "TikTok",
    title: "iOS Engineer",
    match_score: 74,
    salary: "$160k - $210k",
    date_found: new Date(Date.now() - 43 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-33",
    company: "Snapchat",
    title: "UI Engineer",
    match_score: 88,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 44 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-34",
    company: "Tesla",
    title: "Systems Engineer",
    match_score: 63,
    salary: "$140k - $190k",
    date_found: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-35",
    company: "Square",
    title: "React Developer",
    match_score: 83,
    salary: "$130k - $180k",
    date_found: new Date(Date.now() - 46 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-36",
    company: "Stripe",
    title: "Billing UI Architect",
    match_score: 91,
    salary: "$190k - $250k",
    date_found: new Date(Date.now() - 47 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-37",
    company: "Vercel",
    title: "Next.js Core Contributor",
    match_score: 98,
    salary: "$180k - $220k",
    date_found: new Date(Date.now() - 48 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-38",
    company: "Linear",
    title: "Desktop App Engineer",
    match_score: 95,
    salary: "$160k - $200k",
    date_found: new Date(Date.now() - 49 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-39",
    company: "Notion",
    title: "AI Product Engineer",
    match_score: 89,
    salary: "$140k - $180k",
    date_found: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-40",
    company: "OpenAI",
    title: "Research Engineer, UI",
    match_score: 92,
    salary: "$210k - $290k",
    date_found: new Date(Date.now() - 51 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-41",
    company: "Figma",
    title: "Wasm Graphics Developer",
    match_score: 97,
    salary: "$180k - $240k",
    date_found: new Date(Date.now() - 52 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-42",
    company: "GitHub",
    title: "Frontend Developer, Actions",
    match_score: 87,
    salary: "$130k - $170k",
    date_found: new Date(Date.now() - 53 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-43",
    company: "Discord",
    title: "React Native Lead",
    match_score: 94,
    salary: "$170k - $220k",
    date_found: new Date(Date.now() - 54 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-44",
    company: "WhatsApp",
    title: "UI Engineer",
    match_score: 85,
    salary: "$150k - $200k",
    date_found: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-45",
    company: "Telegram",
    title: "Client Developer",
    match_score: 79,
    salary: "$120k - $160k",
    date_found: new Date(Date.now() - 56 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-46",
    company: "Medium",
    title: "Full Stack Developer",
    match_score: 71,
    salary: "$110k - $150k",
    date_found: new Date(Date.now() - 57 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-47",
    company: "Ghost",
    title: "Frontend Contributor",
    match_score: 73,
    salary: "$90k - $130k",
    date_found: new Date(Date.now() - 58 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
  {
    id: "job-48",
    company: "Vercel",
    title: "Developer Relations Engineer",
    match_score: 92,
    salary: "$140k - $180k",
    date_found: new Date(Date.now() - 59 * 24 * 60 * 60 * 1000).toISOString(),
    date_found_display: "1 month ago",
  },
];

const PAGE_SIZE = 6; // Set to 6 to match the design card which lists 6 items

export function FindJobsClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [matchFilter, setMatchFilter] = useState("all");
  const [sortBy, setSortBy] = useState("score");
  const [currentPage, setCurrentPage] = useState(1);

  // Trigger search execution printout
  const handleSearch = (title: string, location: string) => {
    console.log(`Finding jobs for: ${title} in ${location}`);
  };

  // Reset to first page when filtering or searching changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, matchFilter, sortBy]);

  // Apply sorting and filtering logic
  const filteredAndSortedJobs = useMemo(() => {
    let result = [...MOCK_JOBS];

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
  }, [searchQuery, matchFilter, sortBy]);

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
      <SearchControls onSearch={handleSearch} />

      {/* Main List Section */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)] w-full flex flex-col gap-6">
        {/* Filtering and Sorting Row */}
        <JobFilters
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          matchFilter={matchFilter}
          onMatchFilterChange={setMatchFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
        />

        {/* Jobs Table */}
        <div className="border border-border-light rounded-xl overflow-hidden bg-surface">
          <JobsTable jobs={paginatedJobs} />
        </div>

        {/* Pagination & Credit Section */}
        <div className="flex flex-col gap-4">
          <JobsPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalResults={totalResults}
            resultsPerPage={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
          
          {/* Adzuna Credit footer */}
          <div className="text-right">
            <span className="text-[10px] text-text-muted font-medium tracking-wide">
              Jobs by <a href="https://www.adzuna.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent underline transition-colors">Adzuna</a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

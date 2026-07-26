"use client";

import { useRouter } from "next/navigation";
import { Building2 } from "lucide-react";

type MockJob = {
  id: string;
  company: string;
  title: string;
  match_score: number;
  salary: string | null;
  date_found_display: string;
};

type JobsTableProps = {
  jobs: MockJob[];
  currentPage: number;
};

export function JobsTable({ jobs, currentPage }: JobsTableProps) {
  const router = useRouter();

  const getScoreColor = (score: number) => {
    if (score >= 90) return "bg-success"; // Green
    if (score >= 80) return "bg-info-medium"; // Blue
    if (score >= 60) return "bg-warning"; // Orange
    return "bg-text-muted"; // Muted gray
  };

  const handleRowClick = (jobId: string) => {
    // Navigate to job details page
    router.push(`/find-jobs/${jobId}?fromPage=${currentPage}`);
  };

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Building2 className="h-12 w-12 text-text-muted mb-3" />
        <h3 className="text-sm font-semibold text-text-primary mb-1">No matching jobs found</h3>
        <p className="text-xs text-text-muted max-w-[280px]">
          Try adjusting your search criteria or filters to find other job matches.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[700px]">
        <thead>
          <tr className="border-b border-border">
            <th className="text-xs font-semibold text-text-secondary uppercase tracking-wider py-3.5 px-4 sm:px-6">
              Company
            </th>
            <th className="text-xs font-semibold text-text-secondary uppercase tracking-wider py-3.5 px-4 sm:px-6">
              Role
            </th>
            <th className="text-xs font-semibold text-text-secondary uppercase tracking-wider py-3.5 px-4 sm:px-6 w-[180px] sm:w-[200px]">
              Match Score
            </th>
            <th className="text-xs font-semibold text-text-secondary uppercase tracking-wider py-3.5 px-4 sm:px-6">
              Salary Est.
            </th>
            <th className="text-xs font-semibold text-text-secondary uppercase tracking-wider py-3.5 px-4 sm:px-6 text-right">
              Date Found
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {jobs.map((job) => (
            <tr
              key={job.id}
              onClick={() => handleRowClick(job.id)}
              className="hover:bg-surface-secondary cursor-pointer transition-colors group"
            >
              {/* Company */}
              <td className="py-3.5 px-4 sm:px-6 flex items-center gap-3">
                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-surface-tertiary border border-border flex items-center justify-center rounded-lg shadow-[0px_1px_2px_rgba(0,0,0,0.02)] shrink-0">
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-text-secondary" />
                </div>
                <span className="font-semibold text-text-primary text-sm group-hover:text-accent transition-colors">
                  {job.company}
                </span>
              </td>

              {/* Role */}
              <td className="py-3.5 px-4 sm:px-6 text-sm text-text-primary font-medium">
                {job.title}
              </td>

              {/* Match Score */}
              <td className="py-3.5 px-4 sm:px-6 text-sm text-text-primary font-semibold">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex-1 h-1 bg-border rounded-full overflow-hidden max-w-[80px] sm:max-w-[100px]">
                    <div
                      className={`h-full rounded-full ${getScoreColor(job.match_score)}`}
                      style={{ width: `${job.match_score}%` }}
                    />
                  </div>
                  <span className="tabular-nums">{job.match_score}%</span>
                </div>
              </td>

              {/* Salary Est */}
              <td className="py-3.5 px-4 sm:px-6 text-sm text-text-secondary font-medium whitespace-nowrap">
                {job.salary || "N/A"}
              </td>

              {/* Date Found */}
              <td className="py-3.5 px-4 sm:px-6 text-sm text-text-secondary font-medium text-right whitespace-nowrap">
                {job.date_found_display}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import { Building2, ExternalLink, DollarSign, MapPin, Briefcase, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

import { Job } from "@/types/job";

type JobInfoProps = {
  job: Job;
  relativeTime: string;
};

export function JobInfo({ job, relativeTime }: JobInfoProps) {
  // Determine badge colors based on score rules in ui-tokens.md / ui-rules.md
  const getMatchScoreBadgeStyles = (score: number) => {
    if (score >= 90) {
      return "bg-success-lightest text-success-foreground border-success-light";
    }
    if (score >= 80) {
      return "bg-success-light text-success-foreground border-success-light";
    }
    if (score >= 60) {
      return "bg-info-lightest text-info-foreground border-info-light";
    }
    return "bg-surface-secondary text-text-secondary border-border";
  };

  const applyUrl = job.external_apply_url || job.source_url;

  // Format display of job type
  const formatJobType = (type: string | null) => {
    if (!type) return "—";
    const normalized = type.toLowerCase();
    if (normalized === "fulltime" || normalized === "full-time") return "Full-time";
    if (normalized === "parttime" || normalized === "part-time") return "Part-time";
    if (normalized === "contract") return "Contract";
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Main Header Card */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          {/* Logo Placeholder */}
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-surface-tertiary border border-border flex items-center justify-center rounded-xl shadow-[0px_1px_2px_rgba(0,0,0,0.02)] shrink-0">
            <Building2 className="h-6 w-6 sm:h-7 sm:w-7 text-text-secondary" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-lg sm:text-xl font-bold text-text-primary leading-tight">
              {job.title}
            </h2>
            <div className="flex items-center flex-wrap gap-2 text-xs sm:text-sm">
              <span className="text-text-secondary font-medium">{job.company}</span>
              <span className="text-text-muted font-light">•</span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${getMatchScoreBadgeStyles(
                  job.match_score
                )}`}
              >
                {job.match_score}% Match Score
              </span>
            </div>
          </div>
        </div>

        {/* View Job Post Button */}
        {applyUrl && (
          <Button
            variant="secondary"
            className="shrink-0 flex items-center justify-center gap-2 w-full md:w-auto h-10 px-4 py-2 border-border border text-text-primary rounded-md bg-surface hover:bg-surface-secondary text-sm font-medium transition-colors"
            asChild
          >
            <a href={applyUrl} target="_blank" rel="noopener noreferrer">
              View Job Post
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        )}
      </div>

      {/* Info Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
        {/* Salary */}
        <div className="bg-surface border border-border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)]">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-success-lightest flex items-center justify-center shrink-0 border border-success-light/20">
            <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-success" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs sm:text-sm font-semibold text-text-primary truncate">
              {job.salary || "—"}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-text-muted tracking-wider uppercase">
              Salary Est.
            </span>
          </div>
        </div>

        {/* Location */}
        <div className="bg-surface border border-border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)]">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-info-lightest flex items-center justify-center shrink-0 border border-info-light/20">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-info-foreground" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs sm:text-sm font-semibold text-text-primary truncate">
              {job.location}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-text-muted tracking-wider uppercase">
              Location
            </span>
          </div>
        </div>

        {/* Job Type */}
        <div className="bg-surface border border-border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)]">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-accent-muted flex items-center justify-center shrink-0 border border-accent/10">
            <Briefcase className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs sm:text-sm font-semibold text-text-primary truncate">
              {formatJobType(job.job_type)}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-text-muted tracking-wider uppercase">
              Job Type
            </span>
          </div>
        </div>

        {/* Date Found */}
        <div className="bg-surface border border-border rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)]">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-surface-tertiary flex items-center justify-center shrink-0 border border-border">
            <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-text-secondary" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs sm:text-sm font-semibold text-text-primary truncate">
              {relativeTime}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-text-muted tracking-wider uppercase">
              Date Found
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

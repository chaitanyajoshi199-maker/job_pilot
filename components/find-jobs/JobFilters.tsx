"use client";

import { Search, ChevronDown } from "lucide-react";

type JobFiltersProps = {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  matchFilter: string;
  onMatchFilterChange: (filter: string) => void;
  sortBy: string;
  onSortByChange: (sort: string) => void;
};

export function JobFilters({
  searchQuery,
  onSearchQueryChange,
  matchFilter,
  onMatchFilterChange,
  sortBy,
  onSortByChange,
}: JobFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 w-full">
      {/* Search Filter Input */}
      <div className="relative flex-1 max-w-full md:max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-text-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Filter by company or role..."
          className="w-full bg-surface border border-border rounded-md pl-10 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent shadow-[0px_1px_2px_rgba(0,0,0,0.02)]"
        />
      </div>

      {/* Select Filter Dropdowns */}
      <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3 w-full md:w-auto">
        {/* Match Filter */}
        <div className="relative w-full sm:w-auto">
          <select
            value={matchFilter}
            onChange={(e) => onMatchFilterChange(e.target.value)}
            className="w-full appearance-none bg-surface border border-border rounded-md pl-3 sm:pl-4 pr-8 sm:pr-10 py-2 text-xs sm:text-sm font-medium text-text-dark hover:bg-surface-secondary cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent shadow-[0px_1px_2px_rgba(0,0,0,0.02)]"
          >
            <option value="all">All Matches</option>
            <option value="high">High Match</option>
            <option value="low">Low Match</option>
          </select>
          <ChevronDown className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary pointer-events-none" />
        </div>

        {/* Sort Filter */}
        <div className="relative w-full sm:w-auto">
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="w-full appearance-none bg-surface border border-border rounded-md pl-3 sm:pl-4 pr-8 sm:pr-10 py-2 text-xs sm:text-sm font-medium text-text-dark hover:bg-surface-secondary cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent shadow-[0px_1px_2px_rgba(0,0,0,0.02)]"
          >
            <option value="score">Match Score</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
          <ChevronDown className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary pointer-events-none" />
        </div>
      </div>
    </div>
  );
}

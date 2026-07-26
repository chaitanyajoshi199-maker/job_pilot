"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Search, MapPin } from "lucide-react";

type SearchControlsProps = {
  onSearch: (title: string, location: string) => void;
  isLoading: boolean;
};

export function SearchControls({ onSearch, isLoading }: SearchControlsProps) {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jobTitle.trim() === "" || isLoading || !mounted) return;
    onSearch(jobTitle, location);
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.05),_0px_1px_2px_-1px_rgba(0,0,0,0.05)] w-full flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4 items-end">
        {/* Job Title Input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="job-title" className="text-xs font-semibold text-text-dark tracking-wider uppercase">
            Job Title
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-text-muted" />
            <input
              id="job-title"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Frontend Engineer"
              disabled={isLoading}
              required
              className="w-full bg-surface border border-border rounded-md pl-10 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent disabled:opacity-50"
            />
          </div>
        </div>

        {/* Location Input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="location" className="text-xs font-semibold text-text-dark tracking-wider uppercase">
            Location
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-text-muted" />
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Remote, Mumbai"
              disabled={isLoading}
              className="w-full bg-surface border border-border rounded-md pl-10 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent disabled:opacity-50"
            />
          </div>
        </div>

        {/* Search Button */}
        <Button 
          type="submit" 
          disabled={!mounted || isLoading || jobTitle.trim() === ""}
          className="h-[38px] px-6 w-full md:w-auto flex items-center justify-center gap-2 bg-accent text-accent-foreground hover:bg-accent-dark transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 border-2 border-accent-foreground border-t-transparent rounded-full animate-spin" />
              Finding...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Find Jobs
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

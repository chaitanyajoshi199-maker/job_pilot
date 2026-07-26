"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from "recharts";
import { CompletionIndicator } from "../profile/CompletionIndicator";

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  time: string;
  color: string;
}

interface ChartItem {
  name: string;
  count: number;
}

interface MatchDistributionItem {
  range: string;
  count: number;
}

interface DashboardClientProps {
  isProfileComplete: boolean;
  completionPercentage: number;
  missingFields: string[];
  stats: {
    totalJobs: number;
    totalJobsTrend: string;
    avgMatchRate: number;
    avgMatchRateTrend: string;
    companiesResearched: number;
    jobsThisWeek: number;
  };
  activities: ActivityItem[];
  companyResearchData: ChartItem[];
  jobsOverTimeData: ChartItem[];
  matchDistributionData: MatchDistributionItem[];
}

function formatRelativeTime(timeString: string): string {
  const date = new Date(timeString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  
  if (diffMs < 0) return "Just now";
  
  const diffMins = Math.floor(diffMs / (60 * 1000));
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  
  const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function DashboardClient({
  isProfileComplete,
  completionPercentage,
  missingFields,
  stats,
  activities,
  companyResearchData,
  jobsOverTimeData,
  matchDistributionData
}: DashboardClientProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Profile completion banner (attention needed banner) */}
      {!isProfileComplete && (
        <div className="w-full">
          <CompletionIndicator 
            completionPercentage={completionPercentage} 
            missingFields={missingFields} 
          />
        </div>
      )}

      {/* Row 1 — Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 w-full">
        {/* Stat Card 1 — Total Jobs Found */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-1.5 justify-between">
          <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
            Total Jobs Found
          </span>
          <div className="flex items-baseline flex-wrap gap-2 sm:gap-3 mt-1">
            <span className="text-2xl sm:text-[30px] font-bold text-text-primary leading-none">
              {stats.totalJobs}
            </span>
            <span className="bg-success-lightest text-success-darker px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-0.5">
              {stats.totalJobsTrend}
            </span>
            <span className="text-xs text-text-muted">
              vs last week
            </span>
          </div>
        </div>

        {/* Stat Card 2 — Avg. Match Rate */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-1.5 justify-between">
          <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
            Avg. Match Rate
          </span>
          <div className="flex items-baseline flex-wrap gap-2 sm:gap-3 mt-1">
            <span className="text-2xl sm:text-[30px] font-bold text-text-primary leading-none">
              {stats.avgMatchRate}%
            </span>
            <span className="bg-success-lightest text-success-darker px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-0.5">
              {stats.avgMatchRateTrend}
            </span>
            <span className="text-xs text-text-muted">
              vs last week
            </span>
          </div>
        </div>

        {/* Stat Card 3 — Companies Researched */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-1.5 justify-between">
          <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
            Companies Researched
          </span>
          <div className="flex flex-col gap-0.5 mt-1">
            <span className="text-2xl sm:text-[30px] font-bold text-text-primary leading-none">
              {stats.companiesResearched}
            </span>
            <span className="text-xs text-text-muted">
              Total researched
            </span>
          </div>
        </div>

        {/* Stat Card 4 — Jobs This Week */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-1.5 justify-between">
          <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
            Jobs This Week
          </span>
          <div className="flex flex-col gap-0.5 mt-1">
            <span className="text-2xl sm:text-[30px] font-bold text-text-primary leading-none">
              {stats.jobsThisWeek}
            </span>
            <span className="text-xs text-text-muted">
              New this week
            </span>
          </div>
        </div>
      </div>

      {/* Row 2 — Recent Activity & Company Research Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {/* Recent Activity Card */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6">
          <h3 className="text-base font-semibold text-text-primary">
            Recent Activity
          </h3>
          <div className="flex flex-col relative pl-6 gap-6 min-h-[120px] justify-center">
            {activities.length > 0 ? (
              <>
                {/* Timeline line */}
                <div className="absolute left-[3px] top-2 bottom-2 w-[1.5px] bg-border-light" />
                
                {activities.map((act) => (
                  <div key={act.id} className="relative flex items-start gap-4">
                    {/* Dot */}
                    <div className={`absolute -left-[27px] top-1.5 w-2 h-2 rounded-full ${act.color} ring-4 ring-surface`} />
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-text-primary">
                        {act.title}
                      </span>
                      <span className="text-xs text-text-muted flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        {formatRelativeTime(act.time)}
                      </span>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center w-full pl-0">
                <span className="text-sm text-text-muted">
                  No recent activity found. Start searching to see logs!
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Company Research Activity Bar Chart */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6">
          <h3 className="text-base font-semibold text-text-primary">
            Company Research Activity
          </h3>
          <div className="h-[220px] sm:h-[240px] w-full flex items-center justify-center">
            {!isMounted ? (
              <div className="w-full h-full bg-surface-secondary animate-pulse rounded-lg" />
            ) : companyResearchData && companyResearchData.some(d => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={companyResearchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontWeight: 500 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    ticks={[0, 3, 6, 9, 12]}
                    tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontWeight: 500 }}
                  />
                  <Tooltip 
                    cursor={{ fill: "rgba(0,0,0,0.02)" }}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      boxShadow: "0px 1px 3px rgba(0,0,0,0.1)",
                      fontSize: "12px",
                      fontWeight: 500,
                      color: "var(--color-text-primary)"
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="var(--color-info)" 
                    radius={[4, 4, 0, 0]} 
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="text-sm text-text-muted">No research activity recorded yet.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3 — Jobs Found Over Time & Match Score Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        {/* Jobs Found Over Time Area Chart */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6">
          <h3 className="text-base font-semibold text-text-primary">
            Jobs Found Over Time
          </h3>
          <div className="h-[220px] sm:h-[240px] w-full flex items-center justify-center">
            {!isMounted ? (
              <div className="w-full h-full bg-surface-secondary animate-pulse rounded-lg" />
            ) : jobsOverTimeData && jobsOverTimeData.some(d => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={jobsOverTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontWeight: 500 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontWeight: 500 }}
                  />
                  <Tooltip 
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      boxShadow: "0px 1px 3px rgba(0,0,0,0.1)",
                      fontSize: "12px",
                      fontWeight: 500,
                      color: "var(--color-text-primary)"
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="var(--color-accent)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#purpleGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="text-sm text-text-muted">No jobs found in this period.</span>
              </div>
            )}
          </div>
        </div>

        {/* Match Score Distribution Bar Chart */}
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6">
          <h3 className="text-base font-semibold text-text-primary">
            Match Score Distribution
          </h3>
          <div className="h-[220px] sm:h-[240px] w-full flex items-center justify-center">
            {!isMounted ? (
              <div className="w-full h-full bg-surface-secondary animate-pulse rounded-lg" />
            ) : matchDistributionData && matchDistributionData.some(d => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={matchDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                  <XAxis 
                    dataKey="range" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: "var(--color-text-muted)", fontWeight: 500 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontWeight: 500 }}
                  />
                  <Tooltip 
                    cursor={{ fill: "rgba(0,0,0,0.02)" }}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      boxShadow: "0px 1px 3px rgba(0,0,0,0.1)",
                      fontSize: "12px",
                      fontWeight: 500,
                      color: "var(--color-text-primary)"
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="var(--color-success)" 
                    radius={[4, 4, 0, 0]} 
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="text-sm text-text-muted">No matches recorded yet.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

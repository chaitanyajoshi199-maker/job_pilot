import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getPostHogClient, shutdownPostHog } from "@/lib/posthog-server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getProfileCompletionDetails } from "@/lib/profile";

function getFilterDates() {
  const now = Date.now();
  return {
    sevenDaysAgoDate: new Date(now - 7 * 24 * 60 * 60 * 1000),
    thirtyDaysAgoTime: now - 30 * 24 * 60 * 60 * 1000,
  };
}

export default async function DashboardPage() {
  const insforge = await createInsforgeServer();
  const { data: { user } } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch user profile to check completeness
  const { data: profile } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { isComplete, completionPercentage, missingFields } = getProfileCompletionDetails(profile);

  // Fetch real statistics and activities in parallel
  const { sevenDaysAgoDate, thirtyDaysAgoTime } = getFilterDates();
  
  const [totalJobsRes, companiesResearchedRes, scoresRes, jobsThisWeekRes, runsRes, researchedJobsRes, research7DaysRes] = await Promise.all([
    insforge.database
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id),
    insforge.database
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .not("company_research", "is", null),
    insforge.database
      .from("jobs")
      .select("match_score, found_at")
      .eq("user_id", user.id),
    insforge.database
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("found_at", sevenDaysAgoDate.toISOString()),
    insforge.database
      .from("agent_runs")
      .select("id, job_title_searched, jobs_found, started_at")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(5),
    insforge.database
      .from("jobs")
      .select("id, company, found_at")
      .eq("user_id", user.id)
      .not("company_research", "is", null)
      .order("found_at", { ascending: false })
      .limit(5),
    insforge.database
      .from("jobs")
      .select("found_at")
      .eq("user_id", user.id)
      .not("company_research", "is", null)
      .gte("found_at", sevenDaysAgoDate.toISOString()),
  ]);

  const totalJobs = totalJobsRes.count || 0;
  const companiesResearched = companiesResearchedRes.count || 0;
  const jobsThisWeek = jobsThisWeekRes.count || 0;

  // Total jobs trend calculation (YoY / WoW)
  const prevTotal = totalJobs - jobsThisWeek;
  let totalJobsTrend = "+0%";
  if (prevTotal > 0) {
    const pct = Math.round((jobsThisWeek / prevTotal) * 100);
    totalJobsTrend = `${pct >= 0 ? "+" : ""}${pct}%`;
  } else if (jobsThisWeek > 0) {
    totalJobsTrend = `+100%`;
  }

  // Match score average and trend calculation
  const scores = scoresRes.data || [];
  let avgMatchRate = 0;
  if (scores.length > 0) {
    const sum = scores.reduce((acc, row) => acc + (row.match_score || 0), 0);
    avgMatchRate = Math.round(sum / scores.length);
  }

  const sevenDaysAgoTime = sevenDaysAgoDate.getTime();
  const thisWeekScores = scores.filter(s => s.found_at ? new Date(s.found_at).getTime() >= sevenDaysAgoTime : false);
  const prevScores = scores.filter(s => s.found_at ? new Date(s.found_at).getTime() < sevenDaysAgoTime : false);

  const getAvg = (arr: typeof scores) => {
    if (arr.length === 0) return 0;
    return arr.reduce((acc, s) => acc + (s.match_score || 0), 0) / arr.length;
  };

  const avgThisWeek = getAvg(thisWeekScores);
  const avgPrev = getAvg(prevScores);

  let avgMatchRateTrend = "+0%";
  if (prevScores.length > 0 && thisWeekScores.length > 0) {
    const diff = Math.round(avgThisWeek - avgPrev);
    avgMatchRateTrend = `${diff >= 0 ? "+" : ""}${diff}%`;
  } else if (thisWeekScores.length > 0 && prevScores.length === 0) {
    avgMatchRateTrend = "+0%"; // Baseline
  }

  const stats = {
    totalJobs,
    totalJobsTrend,
    avgMatchRate,
    avgMatchRateTrend,
    companiesResearched,
    jobsThisWeek,
  };

  interface ActivityItem {
    id: string;
    type: "jobs_found" | "research";
    title: string;
    time: string;
    timestamp: number;
    color: string;
  }
  const rawActivities: ActivityItem[] = [];

  if (runsRes.data) {
    runsRes.data.forEach((run) => {
      rawActivities.push({
        id: `run-${run.id}`,
        type: "jobs_found",
        title: `Found ${run.jobs_found || 0} jobs for ${run.job_title_searched || "Unknown"}`,
        time: run.started_at,
        timestamp: new Date(run.started_at).getTime(),
        color: "bg-accent",
      });
    });
  }

  if (researchedJobsRes.data) {
    researchedJobsRes.data.forEach((job) => {
      rawActivities.push({
        id: `research-${job.id}`,
        type: "research",
        title: `Researched ${job.company}`,
        time: job.found_at,
        timestamp: new Date(job.found_at).getTime(),
        color: "bg-info",
      });
    });
  }

  rawActivities.sort((a, b) => b.timestamp - a.timestamp);
  const activities = rawActivities.slice(0, 5).map(({ id, type, title, time, color }) => ({
    id,
    type,
    title,
    time,
    color,
  }));

  // Grouping and calculation for charts
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // 1. Company Research Activity (last 7 days grouped by weekday)
  const researchActivityMap: Record<string, number> = {
    "Mon": 0, "Tue": 0, "Wed": 0, "Thu": 0, "Fri": 0, "Sat": 0, "Sun": 0
  };
  if (research7DaysRes.data) {
    research7DaysRes.data.forEach((job) => {
      if (job.found_at) {
        const dayName = weekdays[new Date(job.found_at).getDay()];
        if (researchActivityMap[dayName] !== undefined) {
          researchActivityMap[dayName]++;
        }
      }
    });
  }
  const companyResearchData = Object.keys(researchActivityMap).map((key) => ({
    name: key,
    count: researchActivityMap[key],
  }));

  // 2. Jobs Found Over Time (last 30 days grouped by weekday)
  const jobsOverTimeMap: Record<string, number> = {
    "Mon": 0, "Tue": 0, "Wed": 0, "Thu": 0, "Fri": 0, "Sat": 0, "Sun": 0
  };
  const jobsLast30Days = scores.filter((s) => s.found_at ? new Date(s.found_at).getTime() >= thirtyDaysAgoTime : false);
  jobsLast30Days.forEach((job) => {
    if (job.found_at) {
      const dayName = weekdays[new Date(job.found_at).getDay()];
      if (jobsOverTimeMap[dayName] !== undefined) {
        jobsOverTimeMap[dayName]++;
      }
    }
  });
  const jobsOverTimeData = Object.keys(jobsOverTimeMap).map((key) => ({
    name: key,
    count: jobsOverTimeMap[key],
  }));

  // 3. Match Score Distribution (score brackets)
  const matchDistributionMap = {
    "50-60%": 0,
    "60-70%": 0,
    "70-80%": 0,
    "80-90%": 0,
    "90-100%": 0,
  };
  scores.forEach((job) => {
    const score = job.match_score || 0;
    if (score >= 90) matchDistributionMap["90-100%"]++;
    else if (score >= 80) matchDistributionMap["80-90%"]++;
    else if (score >= 70) matchDistributionMap["70-80%"]++;
    else if (score >= 60) matchDistributionMap["60-70%"]++;
    else if (score >= 50) matchDistributionMap["50-60%"]++;
  });
  const matchDistributionData = Object.keys(matchDistributionMap).map((key) => ({
    range: key,
    count: matchDistributionMap[key as keyof typeof matchDistributionMap],
  }));

  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: user.id,
    event: "dashboard_viewed",
  });
  posthog.identify({
    distinctId: user.id,
    properties: { email: user.email },
  });
  await shutdownPostHog();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[20px] font-bold text-text-primary">Dashboard</h1>
          <p className="text-xs text-text-muted">
            Track your job discovery progress, match distribution, and profile metrics.
          </p>
        </div>

        <DashboardClient 
          isProfileComplete={isComplete}
          completionPercentage={completionPercentage}
          missingFields={missingFields}
          stats={stats}
          activities={activities}
          companyResearchData={companyResearchData}
          jobsOverTimeData={jobsOverTimeData}
          matchDistributionData={matchDistributionData}
        />
      </main>
      <Footer />
    </div>
  );
}


export type AdzunaJob = {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  description: string;
  redirect_url: string;
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted: "0" | "1";
  contract_type?: string;
  created: string;
  category: { tag: string; label: string };
};

/**
 * Normalizes location query to detect Adzuna country path codes.
 * Supports: US (us), UK (gb), Canada (ca), India (in), Australia (au).
 */
export function detectCountry(location: string): string {
  if (!location) return "us";
  const normalized = location.toLowerCase().trim();

  if (
    normalized.includes("uk") ||
    normalized.includes("united kingdom") ||
    normalized.includes("gb") ||
    normalized.includes("london") ||
    normalized.includes("great britain")
  ) {
    return "gb";
  }
  if (
    normalized.includes("canada") ||
    normalized.includes("ca") ||
    normalized.includes("toronto") ||
    normalized.includes("vancouver") ||
    normalized.includes("montreal")
  ) {
    return "ca";
  }
  if (
    normalized.includes("india") ||
    normalized.includes("in") ||
    normalized.includes("mumbai") ||
    normalized.includes("bangalore") ||
    normalized.includes("bengaluru") ||
    normalized.includes("delhi") ||
    normalized.includes("pune")
  ) {
    return "in";
  }
  if (
    normalized.includes("australia") ||
    normalized.includes("au") ||
    normalized.includes("sydney") ||
    normalized.includes("melbourne") ||
    normalized.includes("brisbane")
  ) {
    return "au";
  }

  return "us"; // Default fallback
}

export async function searchJobs(
  jobTitle: string,
  location: string,
  countryOverride?: string
): Promise<AdzunaJob[]> {
  const appId = process.env.ADZUNA_APP_ID || process.env.ADZUNA_APP_AI;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    console.error("[lib/adzuna] Missing Adzuna credentials in environment variables.");
    throw new Error("Adzuna API credentials are not configured.");
  }

  const country = countryOverride || detectCountry(location);

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: jobTitle,
    category: "it-jobs", // Always filter to IT jobs
    results_per_page: "10",
    "content-type": "application/json",
  });

  // Only set location where parameter if it is present and not generic "remote"
  if (location && location.toLowerCase().trim() !== "remote") {
    params.set("where", location);
  }

  const apiUrl = `https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params}`;

  console.log(`[lib/adzuna] Fetching from Adzuna API: ${apiUrl.replace(appKey, "REDACTED")}`);

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`Adzuna API returned error status: ${response.status}`);
  }

  const data = await response.json();
  return data.results || [];
}

import { GoogleGenerativeAI } from "@google/generative-ai";
import { searchJobs, AdzunaJob } from "@/lib/adzuna";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Profile } from "@/types/profile";

type InsforgeServerClient = Awaited<ReturnType<typeof createInsforgeServer>>;

export type ScoredJobOutput = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

/**
 * Logs a message to the agent_logs table for traceability.
 */
async function logMessage(
  insforge: InsforgeServerClient,
  runId: string,
  userId: string,
  message: string,
  level: "info" | "success" | "warning" | "error",
  jobId?: string
) {
  try {
    const { error } = await insforge.database.from("agent_logs").insert([
      {
        run_id: runId,
        user_id: userId,
        message,
        level,
        job_id: jobId || null,
        created_at: new Date().toISOString(),
      },
    ]);
    if (error) {
      console.error("[agent/adzuna] Failed to insert log to agent_logs:", error.message);
    }
  } catch (err) {
    console.error("[agent/adzuna] Log message unexpected error:", err);
  }
}

interface GeminiScoreResult {
  index: number;
  matchScore: number | string;
  matchReason: string;
  matchedSkills?: string[];
  missingSkills?: string[];
}

/**
 * Scores multiple job listings against the candidate's profile in a single Gemini 2.5 Flash batch call.
 */
async function scoreJobsBatchWithGemini(
  genAI: GoogleGenerativeAI,
  jobs: AdzunaJob[],
  profile: Profile
): Promise<ScoredJobOutput[]> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const systemInstruction = `You are a sharp career strategist preparing a candidate to apply for a list of job opportunities.
You will be given the candidate's profile (skills, experience, preferences) and an array of job postings.
You must output a single valid JSON object containing a "results" array. Each item in the array must correspond to the job at the matching index in the input list and contain:
- "index": the 0-based index of the job in the input list.
- "matchScore": an integer from 0 to 100 representing how well the candidate's skills and experience match the job requirements.
- "matchReason": a concise, single-paragraph explanation (2-3 sentences) detailing why they are a match (or what adjacent experience they should lean on if they lack skills).
- "matchedSkills": a string array of skills from the candidate's profile that are relevant to this job.
- "missingSkills": a string array of skills this job explicitly or implicitly requires that the candidate lacks.

JSON Target Structure:
{
  "results": [
    {
      "index": 0,
      "matchScore": 85,
      "matchReason": "Candidate's strong background in React and TypeScript aligns perfectly with the Frontend Engineer role at Vercel. Their years of SaaS product experience compensates for a minor lack of Next.js knowledge.",
      "matchedSkills": ["React", "TypeScript", "CSS", "SaaS"],
      "missingSkills": ["Next.js"]
    }
  ]
}

Important Rules:
1. Return ONLY valid JSON in the exact target structure.
2. Every key and string value must be enclosed in double quotes (").
3. No comments or trailing commas.
4. Ensure all double quotes inside string values are properly escaped as \\".`;

  const prompt = `CANDIDATE PROFILE:
- Title: ${profile.current_title || "Not specified"}
- Experience Level: ${profile.experience_level || "Not specified"}
- Years of Experience: ${profile.years_experience || "Not specified"}
- Skills: ${JSON.stringify(profile.skills || [])}
- Industries: ${JSON.stringify(profile.industries || [])}
- Work Experience Summary: ${JSON.stringify(profile.work_experience || [])}
- Preferences: seeking ${JSON.stringify(profile.job_titles_seeking || [])}, remote pref: ${profile.remote_preference || "Any"}

JOB POSTINGS TO EVALUATE:
${jobs.map((job, idx) => `
--- JOB INDEX ${idx} ---
- Title: ${job.title || "Untitled Role"}
- Company: ${job.company?.display_name || "Confidential"}
- Location: ${job.location?.display_name || "Unknown Location"}
- Salary Range: Min: ${job.salary_min || "N/A"}, Max: ${job.salary_max || "N/A"}
- Description Snippet: ${job.description || ""}
`).join("\n")}
`;

  const response = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { text: systemInstruction },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const responseText = response.response.text();
  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  let cleanText = responseText.trim();
  if (cleanText.startsWith("```")) {
    cleanText = cleanText.replace(/^```(?:json)?\s*/i, "");
    cleanText = cleanText.replace(/\s*```$/i, "");
  }
  cleanText = cleanText.trim();

  const parsed = JSON.parse(cleanText);
  if (!parsed || !Array.isArray(parsed.results)) {
    throw new Error("Invalid batch response structure from Gemini.");
  }

  const results: ScoredJobOutput[] = new Array(jobs.length);
  // Pre-fill with fallbacks in case index is missing or out of bounds
  for (let i = 0; i < jobs.length; i++) {
    results[i] = {
      matchScore: 50,
      matchReason: "Scoring fallback. Result missing from Gemini batch.",
      matchedSkills: [],
      missingSkills: [],
    };
  }

  parsed.results.forEach((item: GeminiScoreResult) => {
    if (typeof item.index === "number" && item.index >= 0 && item.index < jobs.length) {
      const matchScore = typeof item.matchScore === "number" ? item.matchScore : parseInt(item.matchScore, 10) || 50;
      const matchReason = typeof item.matchReason === "string" ? item.matchReason : "No match reason generated.";
      const matchedSkills = Array.isArray(item.matchedSkills) ? item.matchedSkills.map(String) : [];
      const missingSkills = Array.isArray(item.missingSkills) ? item.missingSkills.map(String) : [];

      results[item.index] = {
        matchScore,
        matchReason,
        matchedSkills,
        missingSkills,
      };
    }
  });

  return results;
}

/**
 * Core agent function to discover jobs via Adzuna, score them with Gemini,
 * and persist them to the database.
 */
export async function discoverAndScoreJobs(
  userId: string,
  runId: string,
  jobTitle: string,
  location: string
): Promise<{ success: boolean; totalFound: number; savedMatches: number }> {
  const insforge = await createInsforgeServer();
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const genAI = new GoogleGenerativeAI(geminiApiKey);

  await logMessage(
    insforge,
    runId,
    userId,
    `Starting job discovery agent search for title: "${jobTitle}" in location: "${location || "Any"}"`,
    "info"
  );

  // 1. Retrieve the user profile for candidate context
  const { data: profile, error: profileErr } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (profileErr || !profile) {
    const errorMsg = profileErr ? profileErr.message : "Profile not found";
    await logMessage(
      insforge,
      runId,
      userId,
      `Aborting discovery: Failed to load user profile. Error: ${errorMsg}`,
      "error"
    );
    throw new Error(`Failed to load profile for user ${userId}: ${errorMsg}`);
  }

  // 2. Query Adzuna API
  let adzunaJobs: AdzunaJob[] = [];
  try {
    adzunaJobs = await searchJobs(jobTitle, location);
    await logMessage(
      insforge,
      runId,
      userId,
      `Adzuna API returned ${adzunaJobs.length} raw results.`,
      "info"
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    await logMessage(
      insforge,
      runId,
      userId,
      `Adzuna API search failed: ${errorMsg}`,
      "error"
    );
    throw err;
  }

  if (adzunaJobs.length === 0) {
    await logMessage(
      insforge,
      runId,
      userId,
      `No jobs found for criteria. Run finished with 0 results.`,
      "success"
    );
    return { success: true, totalFound: 0, savedMatches: 0 };
  }

  // 3. Score discovered jobs in a single Gemini batch call (resolves 15 RPM rate limiting)
  await logMessage(
    insforge,
    runId,
    userId,
    `Scoring ${adzunaJobs.length} jobs in a single batch using Gemini 2.5 Flash...`,
    "info"
  );

  let scoredOutputs: ScoredJobOutput[] = [];
  try {
    scoredOutputs = await scoreJobsBatchWithGemini(genAI, adzunaJobs, profile);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[agent/adzuna] Failed to run batch scoring:", err);
    await logMessage(
      insforge,
      runId,
      userId,
      `Warning: Gemini batch scoring failed: ${errorMsg}. Falling back to default scores.`,
      "warning"
    );
    // Fill all with fallback scores
    scoredOutputs = adzunaJobs.map(() => ({
      matchScore: 50,
      matchReason: `Scoring unavailable. Gemini batch error: ${errorMsg}`,
      matchedSkills: [],
      missingSkills: [],
    }));
  }

  // 4. Map and save complete records to jobs table
  await logMessage(
    insforge,
    runId,
    userId,
    `Writing scored jobs to database...`,
    "info"
  );

  let savedMatchesCount = 0;
  const dbRecords = adzunaJobs.map((job, idx) => {
    const scoring = scoredOutputs[idx] || {
      matchScore: 50,
      matchReason: "Scoring unavailable. Mapped index mismatch.",
      matchedSkills: [],
      missingSkills: [],
    };

    if (scoring.matchScore >= 70) {
      savedMatchesCount++;
    }

    // Format salary display
    let salaryDisplay = null;
    if (job.salary_min) {
      const minK = Math.round(job.salary_min / 1000);
      const maxK = job.salary_max ? Math.round(job.salary_max / 1000) : null;
      salaryDisplay = maxK ? `$${minK}k - $${maxK}k` : `$${minK}k+`;
    }

    return {
      run_id: runId,
      user_id: userId,
      source: "search",
      source_url: job.redirect_url || "",
      external_apply_url: job.redirect_url || "",
      title: job.title || "Untitled Role",
      company: job.company?.display_name || "Confidential",
      location: job.location?.display_name || "Unknown Location",
      salary: salaryDisplay,
      job_type: job.contract_type || "fulltime",
      about_role: job.description || "",
      responsibilities: [],
      requirements: [],
      nice_to_have: [],
      benefits: [],
      about_company: "",
      match_score: scoring.matchScore,
      match_reason: scoring.matchReason,
      matched_skills: scoring.matchedSkills,
      missing_skills: scoring.missingSkills,
      company_research: null,
      found_at: new Date().toISOString(),
    };
  });

  const { error: dbInsertErr } = await insforge.database
    .from("jobs")
    .insert(dbRecords);

  if (dbInsertErr) {
    await logMessage(
      insforge,
      runId,
      userId,
      `Database insert failed for scored jobs: ${dbInsertErr.message}`,
      "error"
    );
    throw new Error(`Database save failed: ${dbInsertErr.message}`);
  }

  await logMessage(
    insforge,
    runId,
    userId,
    `Job discovery run completed successfully. Saved ${dbRecords.length} jobs with ${savedMatchesCount} strong matches (>=70%).`,
    "success"
  );

  return {
    success: true,
    totalFound: dbRecords.length,
    savedMatches: savedMatchesCount,
  };
}

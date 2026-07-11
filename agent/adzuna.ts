import { GoogleGenerativeAI } from "@google/generative-ai";
import { searchJobs, AdzunaJob } from "@/lib/adzuna";
import { createInsforgeServer } from "@/lib/insforge-server";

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
  insforge: any,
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

/**
 * Scores a single job listing against the candidate's profile using Gemini 2.5 Flash.
 */
async function scoreJobWithGemini(
  genAI: GoogleGenerativeAI,
  job: AdzunaJob,
  profile: any
): Promise<ScoredJobOutput> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const systemInstruction = `You are a sharp career strategist preparing a candidate to apply for a specific role.
You will be given the candidate's profile (skills, experience, preferences) and a job posting (title, company, location, salary, description snippet).
You must output a single valid JSON object containing:
- "matchScore": an integer from 0 to 100 representing how well the candidate's skills and experience match the job requirements.
- "matchReason": a concise, single-paragraph explanation (2-3 sentences) detailing why they are a match (or what adjacent experience they should lean on if they lack skills).
- "matchedSkills": a string array of skills from the candidate's profile that are relevant to this job.
- "missingSkills": a string array of skills this job explicitly or implicitly requires that the candidate lacks.

JSON Target Structure:
{
  "matchScore": 85,
  "matchReason": "Candidate's strong background in React and TypeScript aligns perfectly with the Frontend Engineer role at Vercel. Their years of SaaS product experience compensates for a minor lack of Next.js knowledge.",
  "matchedSkills": ["React", "TypeScript", "CSS", "SaaS"],
  "missingSkills": ["Next.js"]
}

Important Rules:
1. Return ONLY valid JSON.
2. Every key and string value must be enclosed in double quotes ("). Never use single quotes (') for JSON keys or values.
3. No comments: Do not include any JS-style comments (// or /*) inside the JSON output.
4. Escaping: Ensure any double quotes inside string values are properly escaped as \\".`;

  const prompt = `CANDIDATE PROFILE:
- Title: ${profile.current_title || "Not specified"}
- Experience Level: ${profile.experience_level || "Not specified"}
- Years of Experience: ${profile.years_experience || "Not specified"}
- Skills: ${JSON.stringify(profile.skills || [])}
- Industries: ${JSON.stringify(profile.industries || [])}
- Work Experience Summary: ${JSON.stringify(profile.work_experience || [])}
- Preferences: seeking ${JSON.stringify(profile.job_titles_seeking || [])}, remote pref: ${profile.remote_preference || "Any"}

JOB DETAIL:
- Title: ${job.title}
- Company: ${job.company.display_name}
- Location: ${job.location.display_name}
- Salary Range: Min: ${job.salary_min || "N/A"}, Max: ${job.salary_max || "N/A"}
- Description Snippet: ${job.description}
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
  
  // Ensure types are corrected if Gemini misbehaved
  const matchScore = typeof parsed.matchScore === "number" ? parsed.matchScore : parseInt(parsed.matchScore, 10) || 50;
  const matchReason = typeof parsed.matchReason === "string" ? parsed.matchReason : "No match reason generated.";
  const matchedSkills = Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills.map(String) : [];
  const missingSkills = Array.isArray(parsed.missingSkills) ? parsed.missingSkills.map(String) : [];

  return {
    matchScore,
    matchReason,
    matchedSkills,
    missingSkills,
  };
}

/**
 * Core agent function to discover jobs via Adzuna, score them with Gemini in parallel,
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
  } catch (err: any) {
    const errorMsg = err.message || "Unknown error";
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

  // 3. Score discovered jobs in parallel using Promise.all
  await logMessage(
    insforge,
    runId,
    userId,
    `Scoring ${adzunaJobs.length} jobs in parallel using Gemini 2.5 Flash...`,
    "info"
  );

  const scoringPromises = adzunaJobs.map(async (job) => {
    try {
      const scoring = await scoreJobWithGemini(genAI, job, profile);
      return { job, scoring, success: true, error: null };
    } catch (err: any) {
      const errorMsg = err.message || "Unknown Gemini error";
      console.error(`[agent/adzuna] Failed to score job "${job.title}" by "${job.company.display_name}":`, err);
      // Resilience fallback
      const fallbackScoring: ScoredJobOutput = {
        matchScore: 50,
        matchReason: `Scoring unavailable. Gemini error: ${errorMsg}`,
        matchedSkills: [],
        missingSkills: [],
      };
      return { job, scoring: fallbackScoring, success: false, error: errorMsg };
    }
  });

  const scoredResults = await Promise.all(scoringPromises);

  // Log any individual scoring failures
  for (const res of scoredResults) {
    if (!res.success) {
      await logMessage(
        insforge,
        runId,
        userId,
        `Warning: Gemini failed to score job "${res.job.title}" at "${res.job.company.display_name}". Error: ${res.error}. Used fallback score of 50.`,
        "warning"
      );
    }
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
  const dbRecords = scoredResults.map((res) => {
    const job = res.job;
    const scoring = res.scoring;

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
      source_url: job.redirect_url,
      external_apply_url: job.redirect_url,
      title: job.title,
      company: job.company.display_name,
      location: job.location.display_name,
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

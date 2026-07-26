import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { createInsforgeServer } from "@/lib/insforge-server";
import { browserbase } from "@/lib/browserbase";
import { createStagehandInstance } from "@/lib/stagehand";
import { Profile } from "@/types/profile";
import { Job } from "@/types/job";

type InsforgeServerClient = Awaited<ReturnType<typeof createInsforgeServer>>;

// Structure of the final dossier
export interface CompanyResearchDossier {
  companyOverview: string;
  techStack: string[];
  culture: string[];
  whyThisRole: string;
  yourEdge: string[];
  gapsToAddress: string[];
  smartQuestions: string[];
  interviewPrep: string[];
  sources: string[];
}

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
      console.error("[agent/research] Failed to insert log to agent_logs:", error.message);
    }
  } catch (err) {
    console.error("[agent/research] Log message unexpected error:", err);
  }
}

/**
 * Helper to check if a domain exists and is reachable.
 */
async function checkUrlExists(url: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout
    const res = await fetch(url, { method: "HEAD", signal: controller.signal });
    clearTimeout(timeoutId);
    return res.status < 500;
  } catch {
    return false;
  }
}

/**
 * Helper to resolve the Adzuna redirect URL to the employer's website root domain and the original resolved URL.
 */
async function resolveCompanyUrls(
  sourceUrl: string,
  companyName: string
): Promise<{ homepageUrl: string; resolvedUrl: string }> {
  // Clean punctuation (commas, periods, ampersands, etc.) from the company name
  const cleanName = companyName.replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  const domainNoHyphens = cleanName.replace(/\s+/g, "").toLowerCase();
  const domainWithHyphens = cleanName.replace(/\s+/g, "-").toLowerCase();
  const urlNoHyphens = `https://www.${domainNoHyphens}.com`;
  const urlWithHyphens = `https://www.${domainWithHyphens}.com`;

  const getFallbackUrl = async (): Promise<string> => {
    if (await checkUrlExists(urlNoHyphens)) {
      return urlNoHyphens;
    }
    if (await checkUrlExists(urlWithHyphens)) {
      return urlWithHyphens;
    }
    return urlNoHyphens; // ultimate fallback
  };

  if (!sourceUrl) {
    const fallback = await getFallbackUrl();
    return { homepageUrl: fallback, resolvedUrl: fallback };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    const res = await fetch(sourceUrl, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    clearTimeout(timeoutId);

    const finalUrl = res.url;
    if (finalUrl && !finalUrl.includes("adzuna.")) {
      const urlObj = new URL(finalUrl);
      const host = urlObj.hostname;
      const parts = host.split(".");
      let rootDomain = host;
      if (parts.length >= 2) {
        // Handle domains like stripe.com or co.uk
        const isCommonSecondLevel = ["co", "org", "gov", "ac", "net"].includes(parts[parts.length - 2]);
        if (parts.length >= 3 && isCommonSecondLevel) {
          rootDomain = parts.slice(-3).join(".");
        } else {
          rootDomain = parts.slice(-2).join(".");
        }
      }
      return {
        homepageUrl: `https://${rootDomain}`,
        resolvedUrl: finalUrl,
      };
    }
  } catch (err) {
    console.error("[agent/research] Error resolving redirect URL:", err);
  }

  const fallback = await getFallbackUrl();
  return { homepageUrl: fallback, resolvedUrl: fallback };
}

/**
 * Synthesizes the final company research dossier using Gemini.
 */
async function synthesizeDossier(
  job: Job,
  profile: Profile,
  companyResearch: unknown
): Promise<CompanyResearchDossier> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const systemInstruction = `You are a sharp career strategist preparing a candidate to apply for a specific role.
You are given:
(a) Research collected from the company's own website
(b) The job posting details (title, company, description, matched skills, missing skills)
(c) The candidate's profile (experience, current title, work history)

Produce a concise, concrete briefing (dossier) that gives this specific candidate an edge for this specific role.

Rules:
1. Ground every company claim in the provided research or job posting. Never invent funding, customers, headcount, or facts. If research was thin, infer carefully from the job posting and say what's inferred.
2. Be specific to THIS candidate. Connect their actual skills and past work to this company's stack, product, and values. No generic advice that would apply to anyone.
3. Turn the candidate's missing skills into a strategy: how to frame the gap honestly and what adjacent experience to lean on.
4. Talking points and questions must reference real things from the research, the kind of detail that signals the candidate did their homework.
5. Keep every item tight: one or two sentences. No fluff.
6. Return ONLY valid JSON matching this target structure:

{
  "companyOverview": "A brief overview of what the company does based on research",
  "techStack": ["React", "TypeScript"],
  "culture": ["Customer-centric development", "Highly autonomous teams"],
  "whyThisRole": "Context on why this specific role exists and what impact it has",
  "yourEdge": ["Candidate's strong background in Next.js aligns with the team's shift to App Router", "SaaS experience matches their core product market"],
  "gapsToAddress": ["Position lack of mobile experience by leaning on responsive web app achievements", "Frame lack of Go knowledge around fast adaptability and Node.js backend strength"],
  "smartQuestions": ["How does the engineering team plan to navigate the upcoming migration described in their blog?", "Given your focus on enterprise security, how does this role interface with compliance teams?"],
  "interviewPrep": ["Be ready to discuss optimization patterns for high-throughput dashboards", "Prepare stories demonstrating customer empathy from past SaaS roles"],
  "sources": ["https://company.com", "https://company.com/about"]
}`;

  const userPrompt = `COMPANY RESEARCH (from website):
${JSON.stringify(companyResearch, null, 2)}

JOB POSTING:
Title: ${job.title}
Company: ${job.company}
Description: ${job.about_role || ""}
Matched skills: ${JSON.stringify(job.matched_skills || [])}
Missing skills: ${JSON.stringify(job.missing_skills || [])}

CANDIDATE PROFILE:
Current Title: ${profile.current_title || "Not specified"}
Experience: ${profile.years_experience || "0"} years, level ${profile.experience_level || "Junior"}
Skills: ${JSON.stringify(profile.skills || [])}
Work history: ${JSON.stringify(profile.work_experience || [])}`;

  const response = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { text: systemInstruction },
          { text: userPrompt },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.4,
    },
  });

  const responseText = response.response.text();
  if (!responseText) {
    throw new Error("Gemini returned empty response during synthesis.");
  }

  let cleanText = responseText.trim();
  if (cleanText.startsWith("```")) {
    cleanText = cleanText.replace(/^```(?:json)?\s*/i, "");
    cleanText = cleanText.replace(/\s*```$/i, "");
  }
  cleanText = cleanText.trim();

  const dossier = JSON.parse(cleanText) as CompanyResearchDossier;
  return dossier;
}

/**
 * Core agent function to perform company research using Browserbase & Stagehand,
 * and synthesize the dossier using Gemini.
 */
export async function researchCompany(
  jobId: string,
  userId: string
): Promise<{ success: boolean; data?: CompanyResearchDossier; error?: string }> {
  const insforge = await createInsforgeServer();

  // 1. Fetch job record
  const { data: job, error: jobErr } = await insforge.database
    .from("jobs")
    .select("*")
    .eq("id", jobId)
    .eq("user_id", userId)
    .single();

  if (jobErr || !job) {
    return { success: false, error: jobErr ? jobErr.message : "Job record not found." };
  }

  const runId = job.run_id || Math.random().toString(36).substring(7);

  await logMessage(
    insforge,
    runId,
    userId,
    `Initiating company research for: "${job.company}" (Job ID: ${jobId})`,
    "info",
    jobId
  );

  // 2. Fetch user profile
  const { data: profile, error: profileErr } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (profileErr || !profile) {
    await logMessage(
      insforge,
      runId,
      userId,
      `Research abort: Profile not found.`,
      "error",
      jobId
    );
    return { success: false, error: "Profile not found." };
  }

  const companyResearchData: {
    homepage?: unknown;
    subPages?: Array<{
      url: string;
      kind: string;
      data: unknown;
    }>;
  } = {};
  const crawledUrls: string[] = [];

  // 3. Resolve Redirects to find company URLs
  const { homepageUrl, resolvedUrl } = await resolveCompanyUrls(job.source_url, job.company);
  crawledUrls.push(resolvedUrl);

  await logMessage(
    insforge,
    runId,
    userId,
    `Resolved company homepage target: ${homepageUrl}`,
    "info",
    jobId
  );

  let session: Awaited<ReturnType<typeof browserbase.sessions.create>> | null = null;
  let stagehand: Awaited<ReturnType<typeof createStagehandInstance>> | null = null;

  try {
    // 4. Create Browserbase Session
    session = await browserbase.sessions.create({
      projectId: process.env.BROWSERBASE_PROJECT_ID!,
      timeout: 120, // 2 minutes session limit
    });

    await logMessage(
      insforge,
      runId,
      userId,
      `Browserbase session created: ${session.id}`,
      "info",
      jobId
    );

    // 5. Initialize Stagehand
    stagehand = await createStagehandInstance(session.id);
    const page = stagehand.context.activePage()!;

    // 6. homepage extraction
    await page.goto(homepageUrl, { waitUntil: "domcontentloaded" });
    const homepageData = await stagehand!.extract(
      "This is a company's homepage. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches). Then find the internal links most worth visiting to research them as an employer.",
      z.object({
        oneLiner: z.string().describe("What the company does in one sentence"),
        productSummary: z.string().describe("What they build/sell and who it's for"),
        signals: z.array(z.string()).describe("Funding, notable customers, scale, mission, recent news"),
        pageLinks: z.array(
          z.object({
            url: z.string(),
            kind: z.enum([
              "about",
              "careers",
              "blog",
              "engineering",
              "product",
              "team",
              "other",
            ]),
          })
        ).describe("Internal links worth visiting"),
      })
    );

    companyResearchData.homepage = homepageData;

    // Check if site has no real content
    if (!homepageData.oneLiner && !homepageData.productSummary) {
      await logMessage(
        insforge,
        runId,
        userId,
        `Homepage extraction empty or parked domain, skipping sub-pages.`,
        "warning",
        jobId
      );
    } else {
      type LinkKind = "about" | "careers" | "blog" | "engineering" | "product" | "team" | "other";
      interface PageLink {
        url: string;
        kind: LinkKind;
      }

      // 7. Sub-page extraction (max 3, prefer about/blog/engineering/product over careers)
      const subPagesToVisit = (homepageData.pageLinks as PageLink[])
        .filter((link: PageLink) => {
          if (!link.url) return false;
          // Only internal links or links on the same hostname
          try {
            const urlObj = new URL(link.url, homepageUrl);
            const homeHost = new URL(homepageUrl).hostname.replace("www.", "");
            const linkHost = urlObj.hostname.replace("www.", "");
            return linkHost === homeHost || linkHost.endsWith(homeHost);
          } catch {
            return false;
          }
        })
        .sort((a: PageLink, b: PageLink) => {
          const rank: Record<string, number> = {
            about: 1,
            blog: 2,
            engineering: 3,
            product: 4,
            team: 5,
            careers: 6,
            other: 7,
          };
          return (rank[a.kind] || 99) - (rank[b.kind] || 99);
        })
        .slice(0, 3);

      companyResearchData.subPages = [];

      for (const link of subPagesToVisit) {
        try {
          const absoluteUrl = new URL(link.url, homepageUrl).toString();
          if (crawledUrls.includes(absoluteUrl)) continue;

          crawledUrls.push(absoluteUrl);
          await logMessage(
            insforge,
            runId,
            userId,
            `Crawling sub-page: ${absoluteUrl} (${link.kind})`,
            "info",
            jobId
          );

          await page.goto(absoluteUrl, { waitUntil: "domcontentloaded" });
          const subPageResult = await stagehand!.extract(
            "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.",
            z.object({
              keyPoints: z.array(z.string()),
              technologies: z.array(z.string()).describe("Specific languages, frameworks, tools, platforms"),
              valuesOrCulture: z.array(z.string()).describe("Stated values, working style, team norms"),
              notable: z.array(z.string()).describe("Customers, funding, scale, projects, awards"),
            })
          );

          companyResearchData.subPages!.push({
            url: absoluteUrl,
            kind: link.kind,
            data: subPageResult,
          });
        } catch (subErr: unknown) {
          const errorMsg = subErr instanceof Error ? subErr.message : String(subErr);
          console.error(`[agent/research] Failed to crawl subpage ${link.url}:`, subErr);
          await logMessage(
            insforge,
            runId,
            userId,
            `Warning: Failed to crawl subpage ${link.url}. Error: ${errorMsg}`,
            "warning",
            jobId
          );
        }
      }

    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[agent/research] Browserbase/Stagehand crawler error:", err);
    await logMessage(
      insforge,
      runId,
      userId,
      `Warning: Cloud browser research failed: ${errorMsg}. Falling back to dossier synthesis from job description and candidate profile.`,
      "warning",
      jobId
    );
  } finally {
    // 8. Always close session cleanly
    if (stagehand) {
      try {
        await stagehand.close();
      } catch (closeErr) {
        console.error("[agent/research] Error closing stagehand:", closeErr);
      }
    }
  }

  // 9. Synthesis
  await logMessage(
    insforge,
    runId,
    userId,
    `Synthesizing final company research dossier with Gemini...`,
    "info",
    jobId
  );

  try {
    const finalDossier = await synthesizeDossier(job, profile, companyResearchData);

    // Ensure source links are attached (strictly the company's resolved root domain)
    finalDossier.sources = [homepageUrl];

    // 10. Update DB
    const { data: updatedJob, error: updateErr } = await insforge.database
      .from("jobs")
      .update({
        company_research: finalDossier,
      })
      .eq("id", jobId)
      .eq("user_id", userId)
      .select()
      .single();

    if (updateErr) {
      throw new Error(`Failed to update job record: ${updateErr.message}`);
    }

    await logMessage(
      insforge,
      runId,
      userId,
      `Company research successfully completed and dossier saved.`,
      "success",
      jobId
    );

    return { success: true, data: updatedJob };
  } catch (synErr: unknown) {
    const errorMsg = synErr instanceof Error ? synErr.message : String(synErr);
    console.error("[agent/research] Synthesis/Save failed:", synErr);
    await logMessage(
      insforge,
      runId,
      userId,
      `Error: Company research synthesis failed: ${errorMsg}`,
      "error",
      jobId
    );
    return { success: false, error: errorMsg };
  }
}

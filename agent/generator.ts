import { GoogleGenerativeAI } from "@google/generative-ai";
import { Profile } from "@/types/profile";
import { WorkRole } from "@/agent/types";

export interface PolishedResumeData {
  summary: string;
  roles: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate: string;
    currentlyWorking: boolean;
    responsibilities: string[];
  }>;
}

export async function generatePolishedResumeData(profile: Profile): Promise<PolishedResumeData> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using gemini-2.5-flash to utilize full 1,500 RPD free tier quota
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const systemInstruction = `You are a professional resume writer. Your job is to take raw, rough candidate profile details and polish them into a high-quality professional summary and experience descriptions.
Your output must be a single valid JSON object that strictly adheres to the structure and schema below.

JSON Target Structure:
{
  "summary": "Experienced frontend engineer with over 4 years of expertise building high-performance web applications...",
  "roles": [
    {
      "company": "TechCorp Inc.",
      "title": "Frontend Engineer",
      "startDate": "January 2022",
      "endDate": "Present",
      "currentlyWorking": true,
      "responsibilities": [
        "Architected and deployed responsive Next.js dashboards, reducing page load times by 30%.",
        "Collaborated with cross-functional product teams to deliver high-quality TypeScript features.",
        "Mentored and supported junior engineers in frontend engineering best practices."
      ]
    }
  ]
}

Important Rules:
1. summary: Write a polished, high-impact professional summary paragraph. It must be a maximum of 3 sentences. Connect their current title, years of experience, and primary skills.
2. roles: For each role provided in the candidate's work history, copy the company, title, startDate, endDate, and currentlyWorking fields exactly. For the "responsibilities" array, refine their raw responsibilities description into exactly 3 concise, action-oriented, professional bullet points. Each bullet point should start with a strong action verb (e.g., Developed, Spearheaded, Optimized, Designed) and focus on accomplishments and impact where possible.
3. Keep roles in the same chronological order as provided.
4. Return ONLY valid JSON. Every key and string value must be enclosed in double quotes ("). No JS comments inside the JSON.
5. Escaping: Ensure any double quotes inside string values are properly escaped as \\" to prevent JSON parsing issues.`;

  const rawRoles = profile.work_experience || [];
  const candidateInput = {
    fullName: profile.full_name,
    currentTitle: profile.current_title,
    experienceLevel: profile.experience_level,
    yearsExperience: profile.years_experience,
    skills: profile.skills || [],
    education: profile.education || {},
    roles: rawRoles.map((role: WorkRole) => ({
      company: role.company,
      title: role.title,
      startDate: role.startDate,
      endDate: role.endDate,
      currentlyWorking: role.currentlyWorking,
      responsibilities: role.responsibilities // raw rough text
    }))
  };

  const prompt = `Candidate Profile Data:\n${JSON.stringify(candidateInput, null, 2)}`;

  const response = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { text: systemInstruction },
          { text: prompt }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.3
    }
  });

  const responseText = response.response.text();
  if (!responseText) {
    throw new Error("Gemini returned an empty response during resume content generation.");
  }

  let cleanText = responseText.trim();
  if (cleanText.startsWith("```")) {
    cleanText = cleanText.replace(/^```(?:json)?\s*/i, "");
    cleanText = cleanText.replace(/\s*```$/i, "");
  }
  cleanText = cleanText.trim();

  try {
    const parsed = JSON.parse(cleanText);
    return parsed as PolishedResumeData;
  } catch (error: unknown) {
    console.error("[generator] JSON Parse Error. Raw response text was:", responseText);
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Structured JSON parsing failed during resume content generation: ${message}`);
  }
}

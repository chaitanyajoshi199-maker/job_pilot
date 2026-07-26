import { GoogleGenerativeAI } from "@google/generative-ai";
import { ExtractedProfile, ExtractedProfileSchema } from "./types";

export async function extractProfileFromResumeText(text: string): Promise<ExtractedProfile> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using gemini-2.5-flash to utilize full 1,500 RPD free tier quota
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const systemInstruction = `You are an expert resume parsing AI. Analyze the raw text of the resume and extract structured profile data.
Your output must be a single valid JSON object that strictly adheres to the structure and schema below.

JSON Target Structure:
{
  "fullName": "John Doe",
  "phone": "+1 555-0199",
  "location": "New York, NY",
  "linkedinUrl": "https://linkedin.com/in/johndoe",
  "portfolioUrl": "https://github.com/johndoe",
  "workAuthorization": "Citizen",
  "jobTitle": "Frontend Engineer",
  "experienceLevel": "Mid",
  "yearsExperience": "4",
  "skills": ["React", "TypeScript", "Node.js"],
  "industries": ["SaaS", "FinTech"],
  "roles": [
    {
      "company": "TechCorp Inc.",
      "title": "Frontend Engineer",
      "startDate": "January 2022",
      "endDate": "Present",
      "currentlyWorking": true,
      "responsibilities": "Architected and built the main user dashboard..."
    }
  ],
  "education": {
    "degree": "Bachelors",
    "field": "Computer Science",
    "institution": "State University",
    "graduationYear": "2021"
  },
  "preferences": {
    "titlesSeeking": "Senior Frontend Engineer, React Developer",
    "remotePreference": "Hybrid",
    "salaryExpectation": "$130k+",
    "preferredLocations": "New York, NY or Remote"
  }
}

Constraint Values:
- workAuthorization must be one of: "Citizen", "Permanent Resident", "Visa Required" (default to "Citizen")
- experienceLevel must be one of: "Junior", "Mid", "Senior", "Lead" (default to "Junior")
- education.degree must be one of: "High School", "Bachelors", "Masters", "PhD" (default to "Bachelors")
- preferences.remotePreference must be one of: "Remote", "Onsite", "Hybrid", "Any" (default to "Any")

Important Rules:
1. URL Formatting: For "linkedinUrl" and "portfolioUrl" (which should contain the candidate's website, portfolio, or GitHub link), you MUST ensure the output starts with "https://". If the link in the resume text is "linkedin.com/in/username", you must output "https://linkedin.com/in/username".
2. portfolioUrl: You MUST extract the candidate's personal website, portfolio website, or GitHub profile link into this field. If both a personal website and GitHub link are present, prioritize the personal website or pick either. Do not leave it blank if a GitHub or portfolio link is mentioned in the text.
3. Return ONLY valid JSON.
4. Every key and string value must be enclosed in double quotes ("). Never use single quotes (') for JSON keys or values.
5. No comments: Do not include any JS-style comments (// or /*) inside the JSON output.
6. Escaping: Ensure any double quotes inside string values (such as in responsibilities) are properly escaped as \\" to prevent JSON parsing issues.
7. Max 3 roles: Do not extract more than 3 roles in the roles array.`;

  const prompt = `Resume Text:\n${text}`;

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
      temperature: 0.1
    }
  });

  const responseText = response.response.text();
  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  let cleanText = responseText.trim();
  // Strip markdown code fences if Gemini wrapped it despite instructions
  if (cleanText.startsWith("```")) {
    cleanText = cleanText.replace(/^```(?:json)?\s*/i, "");
    cleanText = cleanText.replace(/\s*```$/i, "");
  }
  cleanText = cleanText.trim();

  // Parse JSON and validate against our schema
  let parsedData;
  try {
    parsedData = JSON.parse(cleanText);
  } catch (parseError: unknown) {
    console.error("[extractor] JSON Parse Error. Raw response text was:", responseText);
    console.error("[extractor] JSON Parse Error. Cleaned text was:", cleanText);
    const message = parseError instanceof Error ? parseError.message : String(parseError);
    throw new Error(`Structured JSON parsing failed: ${message}`);
  }

  const validatedData = ExtractedProfileSchema.parse(parsedData);
  
  // Ensure roles have temporary IDs for react key mapping
  if (validatedData.roles) {
    validatedData.roles = validatedData.roles.map(role => ({
      ...role,
      id: role.id || Math.random().toString(),
    }));
  }

  return validatedData;
}

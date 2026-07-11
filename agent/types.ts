import { z } from "zod";

export const EducationSchema = z.object({
  degree: z.preprocess((val) => {
    if (typeof val !== "string") return "Bachelors";
    const normalized = val.toLowerCase();
    if (normalized.includes("phd") || normalized.includes("doctor")) {
      return "PhD";
    }
    if (normalized.includes("master") || normalized.includes("m.s") || normalized.includes("ms") || normalized.includes("m.a") || normalized.includes("ma")) {
      return "Masters";
    }
    if (normalized.includes("bachelor") || normalized.includes("b.s") || normalized.includes("bs") || normalized.includes("b.a") || normalized.includes("ba") || normalized.includes("undergrad")) {
      return "Bachelors";
    }
    if (normalized.includes("high school") || normalized.includes("school") || normalized.includes("diploma")) {
      return "High School";
    }
    return "Bachelors"; // default fallback
  }, z.enum(["High School", "Bachelors", "Masters", "PhD"])).default("Bachelors"),
  field: z.string().default(""),
  institution: z.string().default(""),
  graduationYear: z.string().default(""),
});

export const WorkRoleSchema = z.object({
  id: z.string().optional(), // Will be generated client-side or during mapping if missing
  company: z.string().default(""),
  title: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  currentlyWorking: z.preprocess((val) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
      const normalized = val.toLowerCase();
      return normalized.includes("present") || normalized === "true" || normalized === "current";
    }
    return false;
  }, z.boolean()).default(false),
  responsibilities: z.string().default(""),
});

export const JobPreferencesSchema = z.object({
  titlesSeeking: z.string().default(""),
  remotePreference: z.preprocess((val) => {
    if (typeof val !== "string") return "Any";
    const normalized = val.toLowerCase();
    if (normalized.includes("remote")) return "Remote";
    if (normalized.includes("hybrid")) return "Hybrid";
    if (normalized.includes("onsite") || normalized.includes("office")) return "Onsite";
    return "Any";
  }, z.enum(["Remote", "Onsite", "Hybrid", "Any"])).default("Any"),
  salaryExpectation: z.string().default(""),
  preferredLocations: z.string().default(""),
});

export const ExtractedProfileSchema = z.object({
  fullName: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  linkedinUrl: z.preprocess((val) => {
    if (typeof val !== "string") return "";
    let trimmed = val.trim();
    if (!trimmed) return "";
    // Ensure URL has a protocol to satisfy HTML5 input[type=url] validation
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      trimmed = `https://${trimmed}`;
    }
    return trimmed;
  }, z.string()).default(""),
  portfolioUrl: z.preprocess((val) => {
    if (typeof val !== "string") return "";
    let trimmed = val.trim();
    if (!trimmed) return "";
    // Ensure URL has a protocol to satisfy HTML5 input[type=url] validation
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      trimmed = `https://${trimmed}`;
    }
    return trimmed;
  }, z.string()).default(""),
  workAuthorization: z.preprocess((val) => {
    if (typeof val !== "string") return "Citizen";
    const normalized = val.toLowerCase();
    if (normalized.includes("permanent") || normalized.includes("green card") || normalized.includes("resident")) {
      return "Permanent Resident";
    }
    if (normalized.includes("visa") || normalized.includes("sponsor") || normalized.includes("required")) {
      return "Visa Required";
    }
    return "Citizen";
  }, z.enum(["Citizen", "Permanent Resident", "Visa Required"])).default("Citizen"),
  jobTitle: z.string().default(""),
  experienceLevel: z.preprocess((val) => {
    if (typeof val !== "string") return "Junior";
    const normalized = val.toLowerCase();
    if (normalized.includes("lead") || normalized.includes("manager") || normalized.includes("principal")) {
      return "Lead";
    }
    if (normalized.includes("senior") || normalized.includes("sr")) {
      return "Senior";
    }
    if (normalized.includes("mid") || normalized.includes("intermediate")) {
      return "Mid";
    }
    return "Junior";
  }, z.enum(["Junior", "Mid", "Senior", "Lead"])).default("Junior"),
  yearsExperience: z.string().default(""),
  skills: z.array(z.string()).default([]),
  industries: z.array(z.string()).default([]),
  roles: z.array(WorkRoleSchema).max(3).default([]),
  education: EducationSchema.default({
    degree: "Bachelors",
    field: "",
    institution: "",
    graduationYear: "",
  }),
  preferences: JobPreferencesSchema.default({
    titlesSeeking: "",
    remotePreference: "Any",
    salaryExpectation: "",
    preferredLocations: "",
  }),
});

export type ExtractedProfile = z.infer<typeof ExtractedProfileSchema>;
export type WorkRole = z.infer<typeof WorkRoleSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type JobPreferences = z.infer<typeof JobPreferencesSchema>;

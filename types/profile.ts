import { WorkRole, Education } from "@/agent/types";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  current_title: string | null;
  experience_level: string | null;
  years_experience: number | null;
  skills: string[] | null;
  industries: string[] | null;
  work_experience: WorkRole[] | null;
  education: Education | null;
  job_titles_seeking: string[] | null;
  remote_preference: string | null;
  preferred_locations: string[] | null;
  salary_expectation: string | null;
  cover_letter_tone: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  work_authorization: string | null;
  resume_pdf_url: string | null;
  is_complete: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProfileInput {
  fullName?: string;
  phone?: string;
  location?: string;
  jobTitle?: string;
  experienceLevel?: string;
  yearsExperience?: string;
  skills?: string[];
  industries?: string[];
  roles?: WorkRole[];
  education?: Education;
  preferences?: {
    titlesSeeking?: string;
    remotePreference?: string;
    salaryExpectation?: string;
    preferredLocations?: string;
  };
  linkedinUrl?: string;
  portfolioUrl?: string;
  workAuthorization?: string;
}

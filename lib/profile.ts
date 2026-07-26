import { Profile } from "@/types/profile";

export interface ProfileCompletionDetails {
  completionPercentage: number;
  missingFields: string[];
  isComplete: boolean;
}

export function getProfileCompletionDetails(profile: Profile | null): ProfileCompletionDetails {
  if (!profile) {
    return {
      completionPercentage: 0,
      missingFields: ["NAME", "PHONE", "LOCATION", "TITLE", "LEVEL", "YEARS_EXP", "SKILLS", "EXPERIENCE", "EDUCATION", "PREFERENCES"],
      isComplete: false,
    };
  }

  let score = 0;
  const missingFields: string[] = [];

  if (profile.full_name && profile.full_name.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("NAME");
  }

  if (profile.phone && profile.phone.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("PHONE");
  }

  if (profile.location && profile.location.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("LOCATION");
  }

  if (profile.current_title && profile.current_title.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("TITLE");
  }

  if (profile.experience_level && profile.experience_level.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("LEVEL");
  }

  if (
    profile.years_experience !== undefined &&
    profile.years_experience !== null &&
    String(profile.years_experience).trim() !== ""
  ) {
    score += 10;
  } else {
    missingFields.push("YEARS_EXP");
  }

  if (profile.skills && Array.isArray(profile.skills) && profile.skills.length > 0) {
    score += 10;
  } else {
    missingFields.push("SKILLS");
  }

  if (
    profile.work_experience &&
    Array.isArray(profile.work_experience) &&
    profile.work_experience.length > 0
  ) {
    score += 10;
  } else {
    missingFields.push("EXPERIENCE");
  }

  if (
    profile.education &&
    typeof profile.education === "object" &&
    profile.education.degree &&
    profile.education.field
  ) {
    score += 10;
  } else {
    missingFields.push("EDUCATION");
  }

  if (
    profile.job_titles_seeking &&
    Array.isArray(profile.job_titles_seeking) &&
    profile.job_titles_seeking.length > 0
  ) {
    score += 10;
  } else {
    missingFields.push("PREFERENCES");
  }

  return {
    completionPercentage: score,
    missingFields,
    isComplete: score === 100,
  };
}

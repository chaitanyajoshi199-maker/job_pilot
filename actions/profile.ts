"use server";

import { revalidatePath } from "next/cache";
import { createInsforgeServer } from "@/lib/insforge-server";
import { ProfileInput } from "@/types/profile";

function calculateProfileCompletion(profileData: ProfileInput) {
  let score = 0;

  if (profileData.fullName && profileData.fullName.trim() !== "") {
    score += 10;
  }
  if (profileData.phone && profileData.phone.trim() !== "") {
    score += 10;
  }
  if (profileData.location && profileData.location.trim() !== "") {
    score += 10;
  }
  if (profileData.jobTitle && profileData.jobTitle.trim() !== "") {
    score += 10;
  }
  if (profileData.experienceLevel && profileData.experienceLevel.trim() !== "") {
    score += 10;
  }
  if (
    profileData.yearsExperience !== undefined &&
    profileData.yearsExperience !== null &&
    String(profileData.yearsExperience).trim() !== ""
  ) {
    score += 10;
  }
  if (profileData.skills && profileData.skills.length > 0) {
    score += 10;
  }
  if (
    profileData.roles &&
    Array.isArray(profileData.roles) &&
    profileData.roles.length > 0
  ) {
    score += 10;
  }
  if (
    profileData.education &&
    typeof profileData.education === "object" &&
    profileData.education.degree &&
    profileData.education.field
  ) {
    score += 10;
  }
  if (
    profileData.preferences &&
    profileData.preferences.titlesSeeking &&
    profileData.preferences.titlesSeeking.trim() !== ""
  ) {
    score += 10;
  }

  return {
    isComplete: score === 100,
  };
}

export async function saveProfile(profileData: ProfileInput) {
  try {
    const insforge = await createInsforgeServer();
    const { data: { user } } = await insforge.auth.getCurrentUser();

    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const { isComplete } = calculateProfileCompletion(profileData);
    const yearsExpInt = profileData.yearsExperience ? parseInt(profileData.yearsExperience, 10) : null;
    
    const preferredLocs = profileData.preferences?.preferredLocations
      ? profileData.preferences.preferredLocations.split(",").map((l: string) => l.trim()).filter(Boolean)
      : [];

    const titlesSeekingArr = profileData.preferences?.titlesSeeking
      ? profileData.preferences.titlesSeeking.split(",").map((t: string) => t.trim()).filter(Boolean)
      : [];

    const dbPayload = {
      full_name: profileData.fullName || null,
      phone: profileData.phone || null,
      location: profileData.location || null,
      current_title: profileData.jobTitle || null,
      experience_level: profileData.experienceLevel || null,
      years_experience: isNaN(yearsExpInt as number) ? null : yearsExpInt,
      skills: profileData.skills || [],
      industries: profileData.industries || [],
      work_experience: profileData.roles || [],
      education: profileData.education || null,
      job_titles_seeking: titlesSeekingArr,
      remote_preference: profileData.preferences?.remotePreference || null,
      preferred_locations: preferredLocs,
      salary_expectation: profileData.preferences?.salaryExpectation || null,
      linkedin_url: profileData.linkedinUrl || null,
      portfolio_url: profileData.portfolioUrl || null,
      work_authorization: profileData.workAuthorization || null,
      is_complete: isComplete,
    };

    const { error } = await insforge
      .database.from("profiles")
      .update(dbPayload)
      .eq("id", user.id);

    if (error) {
      console.error("[actions/profile] Update database error:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("[actions/profile] saveProfile error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

export async function updateResumeUrl(resumePdfUrl: string) {
  try {
    const insforge = await createInsforgeServer();
    const { data: { user } } = await insforge.auth.getCurrentUser();

    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const { error } = await insforge
      .database.from("profiles")
      .update({ resume_pdf_url: resumePdfUrl })
      .eq("id", user.id);

    if (error) {
      console.error("[actions/profile] updateResumeUrl error:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("[actions/profile] updateResumeUrl error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

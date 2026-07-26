import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import { ResumeSection } from "@/components/profile/ResumeSection";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Profile } from "@/types/profile";

function getCompletionDetails(profile: Profile | null) {
  const missingFields: string[] = [];
  let score = 0;

  if (profile?.full_name && profile.full_name.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("FULL NAME");
  }

  if (profile?.phone && profile.phone.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("PHONE");
  }

  if (profile?.location && profile.location.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("LOCATION");
  }

  if (profile?.current_title && profile.current_title.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("CURRENT TITLE");
  }

  if (profile?.experience_level && profile.experience_level.trim() !== "") {
    score += 10;
  } else {
    missingFields.push("EXPERIENCE LEVEL");
  }

  if (profile?.years_experience !== undefined && profile?.years_experience !== null) {
    score += 10;
  } else {
    missingFields.push("YEARS EXPERIENCE");
  }

  if (profile?.skills && Array.isArray(profile.skills) && profile.skills.length > 0) {
    score += 10;
  } else {
    missingFields.push("SKILLS");
  }

  if (profile?.work_experience && Array.isArray(profile.work_experience) && profile.work_experience.length > 0) {
    score += 10;
  } else {
    missingFields.push("WORK EXPERIENCE");
  }

  const edu = profile?.education;
  if (edu && typeof edu === "object" && edu.degree && edu.field) {
    score += 10;
  } else {
    missingFields.push("EDUCATION");
  }

  if (profile?.job_titles_seeking && Array.isArray(profile.job_titles_seeking) && profile.job_titles_seeking.length > 0) {
    score += 10;
  } else {
    missingFields.push("TITLES SEEKING");
  }

  return {
    completionPercentage: score,
    missingFields,
  };
}

export default async function ProfilePage() {
  const insforge = await createInsforgeServer();
  const { data: { user } } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch or create profile row
  let profile: Profile | null = null;
  const { data } = await insforge
    .database.from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!data) {
    const { data: newProfile } = await insforge
      .database.from("profiles")
      .insert({
        id: user.id,
        email: user.email!,
        full_name: user.profile?.name || "",
        is_complete: false,
      })
      .select()
      .single();
    profile = newProfile;
  } else {
    profile = data;
  }

  // Use the local secure download endpoint if a resume reference exists in DB
  const resumeUrl = profile?.resume_pdf_url ? "/api/resume/download" : undefined;

  const { completionPercentage, missingFields } = getCompletionDetails(profile);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[800px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        <CompletionIndicator
          completionPercentage={completionPercentage}
          missingFields={missingFields}
        />
        <ResumeSection
          key={resumeUrl || "empty"}
          initialResumeUrl={resumeUrl}
          userId={user.id}
        />
        <ProfileForm
          profile={profile}
          initialEmail={user.email || "faizan@jsmastery.pro"}
        />
      </main>
      <Footer />
    </div>
  );
}


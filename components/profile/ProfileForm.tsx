"use client";

import { useState, useEffect, FormEvent } from "react";
import { Plus, X, PlusCircle, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveProfile } from "@/actions/profile";
import { Profile } from "@/types/profile";

function generateRandomId(): string {
  return Math.random().toString(36).substring(2, 11);
}

interface WorkRole {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string;
}

interface ProfileFormProps {
  profile?: Profile | null;
  initialEmail?: string;
}

export function ProfileForm({
  profile,
  initialEmail = "faizan@jsmastery.pro",
}: ProfileFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  // Personal Info State
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [location, setLocation] = useState(profile?.location || "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedin_url || "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolio_url || "");
  const [workAuthorization, setWorkAuthorization] = useState(profile?.work_authorization || "Citizen");

  // Professional Info State
  const [jobTitle, setJobTitle] = useState(profile?.current_title || "");
  const [experienceLevel, setExperienceLevel] = useState(profile?.experience_level || "Junior");
  const [yearsExperience, setYearsExperience] = useState(
    profile?.years_experience !== null && profile?.years_experience !== undefined
      ? String(profile.years_experience)
      : ""
  );
  
  // Skills tags
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [skillInput, setSkillInput] = useState("");

  // Industries tags
  const [industries, setIndustries] = useState<string[]>(profile?.industries || []);
  const [industryInput, setIndustryInput] = useState("");

  // Work Experience State
  const [roles, setRoles] = useState<WorkRole[]>(
    profile?.work_experience && Array.isArray(profile.work_experience)
      ? (profile.work_experience as WorkRole[]).map((role: WorkRole) => ({ ...role, id: role.id || generateRandomId() }))
      : []
  );

  // Education State
  const [education, setEducation] = useState({
    degree: profile?.education?.degree || "High School",
    field: profile?.education?.field || "",
    institution: profile?.education?.institution || "",
    graduationYear: profile?.education?.graduationYear || "",
  });

  // Job Preferences State
  const [preferences, setPreferences] = useState({
    titlesSeeking: profile?.job_titles_seeking && profile.job_titles_seeking.length > 0
      ? profile.job_titles_seeking.join(", ")
      : "",
    remotePreference: profile?.remote_preference || "Any",
    salaryExpectation: profile?.salary_expectation || "",
    preferredLocations: profile?.preferred_locations && profile.preferred_locations.length > 0
      ? profile.preferred_locations.join(", ")
      : "",
  });

  useEffect(() => {
    const handleExtraction = (e: Event) => {
      const customEvent = e as CustomEvent;
      const data = customEvent.detail;
      if (!data) return;

      if (data.fullName !== undefined) setFullName(data.fullName);
      if (data.phone !== undefined) setPhone(data.phone);
      if (data.location !== undefined) setLocation(data.location);
      if (data.linkedinUrl !== undefined) setLinkedinUrl(data.linkedinUrl);
      if (data.portfolioUrl !== undefined) setPortfolioUrl(data.portfolioUrl);
      if (data.workAuthorization !== undefined) setWorkAuthorization(data.workAuthorization);
      
      if (data.jobTitle !== undefined) setJobTitle(data.jobTitle);
      if (data.experienceLevel !== undefined) setExperienceLevel(data.experienceLevel);
      if (data.yearsExperience !== undefined) setYearsExperience(String(data.yearsExperience));
      
      if (Array.isArray(data.skills)) setSkills(data.skills);
      if (Array.isArray(data.industries)) setIndustries(data.industries);
      if (Array.isArray(data.roles)) setRoles(data.roles);
      
      if (data.education) {
        setEducation({
          degree: data.education.degree || "High School",
          field: data.education.field || "",
          institution: data.education.institution || "",
          graduationYear: data.education.graduationYear || "",
        });
      }
      
      if (data.preferences) {
        setPreferences({
          titlesSeeking: data.preferences.titlesSeeking || "",
          remotePreference: data.preferences.remotePreference || "Any",
          salaryExpectation: data.preferences.salaryExpectation || "",
          preferredLocations: data.preferences.preferredLocations || "",
        });
      }

      setSaveStatus({
        type: "success",
        message: "Profile details extracted! Please review all fields, make edits if needed, and click 'Save Profile'.",
      });
      setTimeout(() => setSaveStatus(null), 8000);
    };

    window.addEventListener("profile-extracted", handleExtraction);
    return () => window.removeEventListener("profile-extracted", handleExtraction);
  }, []);

  // Form Submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);

    const result = await saveProfile({
      fullName,
      phone,
      location,
      linkedinUrl,
      portfolioUrl,
      workAuthorization,
      jobTitle,
      experienceLevel,
      yearsExperience,
      skills,
      industries,
      roles,
      education,
      preferences,
    });

    setIsSaving(false);
    if (result.success) {
      setSaveStatus({ type: "success", message: "Profile saved successfully!" });
      setTimeout(() => setSaveStatus(null), 3000);
    } else {
      setSaveStatus({ type: "error", message: result.error || "Failed to save profile." });
    }
  };

  // Tag Handlers - Skills
  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  // Tag Handlers - Industries
  const handleAddIndustry = () => {
    const trimmed = industryInput.trim();
    if (trimmed && !industries.includes(trimmed)) {
      setIndustries([...industries, trimmed]);
      setIndustryInput("");
    }
  };

  const handleRemoveIndustry = (industry: string) => {
    setIndustries(industries.filter((i) => i !== industry));
  };

  // Work Experience Handlers
  const handleAddRole = () => {
    if (roles.length >= 3) {
      alert("You can add up to 3 work experience roles.");
      return;
    }
    const newRole: WorkRole = {
      id: Math.random().toString(),
      company: "",
      title: "",
      startDate: "",
      endDate: "",
      currentlyWorking: false,
      responsibilities: "",
    };
    setRoles([...roles, newRole]);
  };

  const handleRemoveRole = (id: string) => {
    setRoles(roles.filter((role) => role.id !== id));
  };

  const handleRoleChange = (id: string, field: keyof WorkRole, value: string | boolean) => {
    setRoles(
      roles.map((role) => {
        if (role.id === id) {
          const updated = { ...role, [field]: value };
          // If setting currently working to true, clear end date
          if (field === "currentlyWorking" && value === true) {
            updated.endDate = "";
          }
          return updated;
        }
        return role;
      })
    );
  };

  const labelClass = "text-xs font-semibold text-text-dark tracking-wider uppercase mb-1.5 block";
  const inputClass = "bg-surface border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent w-full transition-colors duration-200 disabled:opacity-60 disabled:bg-surface-secondary";

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-8">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-text-primary">Profile Information</h2>
        <p className="text-sm font-medium text-text-secondary mt-1">
          This context is used to accurately represent you in agent interactions.
        </p>
      </div>

      {/* Section 1: Personal Info */}
      <div className="flex flex-col gap-6">
        <h3 className="text-sm font-bold text-text-primary tracking-wide border-b border-border pb-2">
          Personal Info
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
              placeholder="Full Name"
              required
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={initialEmail}
              disabled
              className={inputClass}
              placeholder="Email"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
              placeholder="+91 12345 67890"
            />
          </div>
          <div>
            <label className={labelClass}>Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
              placeholder="City, Country"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Linkedin URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className={inputClass}
              placeholder="https://linkedin.com/in/username"
            />
          </div>
          <div>
            <label className={labelClass}>Portfolio / GitHub</label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              className={inputClass}
              placeholder="https://github.com/username"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Work Authorization</label>
            <select
              value={workAuthorization}
              onChange={(e) => setWorkAuthorization(e.target.value)}
              className={inputClass}
            >
              <option value="Citizen">Citizen</option>
              <option value="Permanent Resident">Permanent Resident</option>
              <option value="Visa Required">Visa Required</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Professional Info */}
      <div className="flex flex-col gap-6">
        <h3 className="text-sm font-bold text-text-primary tracking-wide border-b border-border pb-2">
          Professional Info
        </h3>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className={labelClass}>Current/Recent Job Title</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className={inputClass}
              placeholder="e.g. Frontend Engineer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className={inputClass}
            >
              <option value="Junior">Junior</option>
              <option value="Mid">Mid</option>
              <option value="Senior">Senior</option>
              <option value="Lead">Lead</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Years of Experience</label>
            <input
              type="number"
              value={yearsExperience}
              onChange={(e) => setYearsExperience(e.target.value)}
              className={inputClass}
              placeholder="e.g. 4"
            />
          </div>
        </div>

        {/* Skills Tag Input */}
        <div>
          <label className={labelClass}>Skills</label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className={inputClass}
              placeholder="Add a skill"
            />
            <Button type="button" variant="secondary" onClick={handleAddSkill} className="shrink-0">
              <Plus className="w-4 h-4" /> Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 p-2 border border-border-light rounded-lg bg-surface-secondary">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 bg-accent-muted text-accent px-3 py-1 rounded-full text-xs font-semibold border border-accent/15"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-accent-dark shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Industries Tag Input */}
        <div>
          <label className={labelClass}>Industries Worked In (Optional)</label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={industryInput}
              onChange={(e) => setIndustryInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddIndustry();
                }
              }}
              className={inputClass}
              placeholder="E.g. FinTech, Healthcare"
            />
            <Button type="button" variant="secondary" onClick={handleAddIndustry} className="shrink-0">
              <Plus className="w-4 h-4" /> Add
            </Button>
          </div>
          {industries.length > 0 && (
            <div className="flex flex-wrap gap-2 p-2 border border-border-light rounded-lg bg-surface-secondary">
              {industries.map((industry) => (
                <span
                  key={industry}
                  className="inline-flex items-center gap-1 bg-surface border border-border text-text-primary px-3 py-1 rounded-full text-xs font-medium"
                >
                  {industry}
                  <button
                    type="button"
                    onClick={() => handleRemoveIndustry(industry)}
                    className="text-text-muted hover:text-text-primary shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Work Experience */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h3 className="text-sm font-bold text-text-primary tracking-wide">
            Work Experience
          </h3>
          <button
            type="button"
            onClick={handleAddRole}
            className="text-xs font-semibold text-accent hover:text-accent-dark flex items-center gap-1 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add role
          </button>
        </div>

        {roles.length === 0 && (
          <p className="text-sm font-medium text-text-muted italic py-4 text-center bg-surface-secondary border border-dashed border-border rounded-xl">
            No work experience added yet. Click &quot;Add role&quot; above to add one.
          </p>
        )}

        {roles.map((role) => (
          <div
            key={role.id}
            className="border border-border rounded-xl p-3.5 sm:p-4 bg-surface-secondary flex flex-col gap-4 relative group"
          >
            <button
              type="button"
              onClick={() => handleRemoveRole(role.id)}
              className="absolute top-4 right-4 text-text-muted hover:text-error transition-colors"
              title="Remove Role"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Company Name</label>
                <input
                  type="text"
                  value={role.company}
                  onChange={(e) => handleRoleChange(role.id, "company", e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Vercel"
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Job Title</label>
                <input
                  type="text"
                  value={role.title}
                  onChange={(e) => handleRoleChange(role.id, "title", e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Frontend Engineer"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Start Date</label>
                <input
                  type="text"
                  value={role.startDate}
                  onChange={(e) => handleRoleChange(role.id, "startDate", e.target.value)}
                  className={inputClass}
                  placeholder="e.g. January 2022"
                  required
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-text-dark tracking-wider uppercase block">
                    End Date
                  </label>
                  <label className="flex items-center gap-1 text-[11px] text-text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={role.currentlyWorking}
                      onChange={(e) => handleRoleChange(role.id, "currentlyWorking", e.target.checked)}
                      className="rounded border-border text-accent focus:ring-accent w-3 h-3 cursor-pointer"
                    />
                    Currently working here
                  </label>
                </div>
                <input
                  type="text"
                  value={role.currentlyWorking ? "" : role.endDate}
                  disabled={role.currentlyWorking}
                  onChange={(e) => handleRoleChange(role.id, "endDate", e.target.value)}
                  className={inputClass}
                  placeholder={role.currentlyWorking ? "--------- ----" : "e.g. Present or December 2023"}
                  required={!role.currentlyWorking}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Key Responsibilities</label>
              <textarea
                value={role.responsibilities}
                onChange={(e) => handleRoleChange(role.id, "responsibilities", e.target.value)}
                className={`${inputClass} min-h-[80px] resize-y`}
                placeholder="Describe your role and key accomplishments..."
                required
              />
            </div>
          </div>
        ))}
      </div>

      {/* Section 4: Education */}
      <div className="flex flex-col gap-6">
        <h3 className="text-sm font-bold text-text-primary tracking-wide border-b border-border pb-2">
          Education
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Highest Degree</label>
            <select
              value={education.degree}
              onChange={(e) => setEducation({ ...education, degree: e.target.value as "High School" | "Bachelors" | "Masters" | "PhD" })}
              className={inputClass}
            >
              <option value="High School">High School</option>
              <option value="Bachelors">Bachelors</option>
              <option value="Masters">Masters</option>
              <option value="PhD">PhD</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Field of Study</label>
            <input
              type="text"
              value={education.field}
              onChange={(e) => setEducation({ ...education, field: e.target.value })}
              className={inputClass}
              placeholder="e.g. Computer Science"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Institution Name</label>
            <input
              type="text"
              value={education.institution}
              onChange={(e) => setEducation({ ...education, institution: e.target.value })}
              className={inputClass}
              placeholder="E.g. State University"
            />
          </div>
          <div>
            <label className={labelClass}>Graduation Year</label>
            <input
              type="text"
              value={education.graduationYear}
              onChange={(e) => setEducation({ ...education, graduationYear: e.target.value })}
              className={inputClass}
              placeholder="YYYY"
            />
          </div>
        </div>
      </div>

      {/* Section 5: Job Preferences */}
      <div className="flex flex-col gap-6">
        <h3 className="text-sm font-bold text-text-primary tracking-wide border-b border-border pb-2">
          Job Preferences
        </h3>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className={labelClass}>Job Titles Seeking</label>
            <input
              type="text"
              value={preferences.titlesSeeking}
              onChange={(e) => setPreferences({ ...preferences, titlesSeeking: e.target.value })}
              className={inputClass}
              placeholder="e.g. Frontend Engineer, React Developer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Remote Preference</label>
            <select
              value={preferences.remotePreference}
              onChange={(e) => setPreferences({ ...preferences, remotePreference: e.target.value })}
              className={inputClass}
            >
              <option value="Remote">Remote</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Any">Any</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Salary Expectation (Optional)</label>
            <input
              type="text"
              value={preferences.salaryExpectation}
              onChange={(e) => setPreferences({ ...preferences, salaryExpectation: e.target.value })}
              className={inputClass}
              placeholder="E.g. $120k+"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className={labelClass}>Preferred Locations (Optional)</label>
            <input
              type="text"
              value={preferences.preferredLocations}
              onChange={(e) => setPreferences({ ...preferences, preferredLocations: e.target.value })}
              className={inputClass}
              placeholder="E.g. Mumbai, Bangluru"
            />
          </div>
        </div>
      </div>

      {/* Save Status Alert */}
      {saveStatus && (
        <div
          className={`p-3 rounded-md text-sm font-medium text-center ${
            saveStatus.type === "success"
              ? "bg-success-lightest border border-success-light text-success-dark"
              : "bg-error/10 border border-error/20 text-error"
          }`}
        >
          {saveStatus.message}
        </div>
      )}

      {/* Save Button */}
      <div className="mt-4">
        <Button
          variant="default"
          type="submit"
          disabled={isSaving}
          className="w-full h-11 text-base font-semibold"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving Profile...
            </>
          ) : (
            "Save Profile"
          )}
        </Button>
      </div>
    </form>
  );
}

import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createInsforgeServer } from "@/lib/insforge-server";
import { generatePolishedResumeData, PolishedResumeData } from "@/agent/generator";
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { Profile } from "@/types/profile";

const styles = StyleSheet.create({
  page: {
    paddingTop: 35,
    paddingBottom: 35,
    paddingLeft: 45,
    paddingRight: 45,
    fontFamily: "Helvetica",
    color: "#101828",
  },
  headerContainer: {
    marginBottom: 12,
    alignItems: "center",
  },
  nameText: {
    fontSize: 20,
    color: "#101828",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  titleText: {
    fontSize: 10,
    color: "#6a7282",
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 6,
    flexWrap: "wrap",
    gap: 6,
  },
  contactText: {
    fontSize: 8.5,
    color: "#6a7282",
  },
  sectionTitle: {
    fontSize: 10,
    color: "#101828",
    borderBottomWidth: 1,
    borderBottomColor: "#e7eaf3",
    paddingBottom: 2,
    marginTop: 12,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  summaryText: {
    fontSize: 9,
    lineHeight: 1.4,
    color: "#364153",
  },
  roleContainer: {
    marginBottom: 8,
  },
  roleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  roleTitleCompany: {
    fontSize: 9.5,
    color: "#101828",
  },
  roleDates: {
    fontSize: 8.5,
    color: "#6a7282",
    textAlign: "right",
  },
  bulletContainer: {
    flexDirection: "row",
    marginBottom: 2.5,
    paddingLeft: 8,
  },
  bullet: {
    width: 8,
    fontSize: 9,
    color: "#6a7282",
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.35,
    color: "#364153",
  },
  educationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  educationText: {
    fontSize: 9.5,
    color: "#101828",
  },
  educationDate: {
    fontSize: 8.5,
    color: "#6a7282",
    textAlign: "right",
  },
  skillsText: {
    fontSize: 9,
    lineHeight: 1.4,
    color: "#364153",
  },
});

const ResumePDF = ({ profile, polishedData }: { profile: Profile; polishedData: PolishedResumeData }) => {
  const contactParts = [];
  if (profile.email) contactParts.push(profile.email);
  if (profile.phone) contactParts.push(profile.phone);
  if (profile.location) contactParts.push(profile.location);
  if (profile.linkedin_url) contactParts.push(profile.linkedin_url);
  if (profile.portfolio_url) contactParts.push(profile.portfolio_url);
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.nameText}>{profile.full_name}</Text>
          {profile.current_title && (
            <Text style={styles.titleText}>{profile.current_title}</Text>
          )}
          <View style={styles.contactRow}>
            {contactParts.map((part, index) => (
              <Text key={index} style={styles.contactText}>
                {index > 0 ? " • " : ""}{part}
              </Text>
            ))}
          </View>
        </View>

        {/* Summary */}
        {polishedData.summary && (
          <View>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{polishedData.summary}</Text>
          </View>
        )}

        {/* Work Experience */}
        {polishedData.roles && polishedData.roles.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {polishedData.roles.map((role, idx) => (
              <View key={idx} style={styles.roleContainer}>
                <View style={styles.roleHeader}>
                  <Text style={styles.roleTitleCompany}>
                    {role.title} at {role.company}
                  </Text>
                  <Text style={styles.roleDates}>
                    {role.startDate} – {role.currentlyWorking ? "Present" : role.endDate}
                  </Text>
                </View>
                {role.responsibilities && role.responsibilities.map((resp, bIdx) => (
                  <View key={bIdx} style={styles.bulletContainer}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{resp}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {profile.education && (
          <View>
            <Text style={styles.sectionTitle}>Education</Text>
            <View style={styles.educationRow}>
              <Text style={styles.educationText}>
                {profile.education.degree} in {profile.education.field} | {profile.education.institution}
              </Text>
              {profile.education.graduationYear && (
                <Text style={styles.educationDate}>
                  Class of {profile.education.graduationYear}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Skills & Expertise</Text>
            <Text style={styles.skillsText}>
              {profile.skills.join(", ")}
              {profile.industries && profile.industries.length > 0 && ` | Industries: ${profile.industries.join(", ")}`}
            </Text>
          </View>
        )}
      </Page>
    </Document>
  );
};
const renderResume = async (profile: Profile, polishedData: PolishedResumeData) => {
  const resumePdfElement = <ResumePDF profile={profile} polishedData={polishedData} />;
  return renderToBuffer(resumePdfElement);
};

export async function POST() {
  try {
    const insforge = await createInsforgeServer();
    const { data: { user } } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Fetch current profile data
    const { data: profile, error: dbError } = await insforge
      .database.from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (dbError || !profile) {
      console.error("[ResumeGenerate] Database query error:", dbError);
      return NextResponse.json(
        { error: "Could not find your profile details. Please save your profile first." },
        { status: 404 }
      );
    }

    // 2. Call Gemini to polish the content
    let polishedData: PolishedResumeData;
    try {
      polishedData = await generatePolishedResumeData(profile);
    } catch (genError: unknown) {
      console.error("[ResumeGenerate] AI generator error:", genError);
      let errMsg = "Failed to polish resume content using AI. Please try again.";
      const message = genError instanceof Error ? genError.message : String(genError);
      if (message.includes("503") || message.includes("high demand") || message.includes("quota")) {
        errMsg = "The AI service is currently experiencing high demand. Please wait a few seconds and try again.";
      }
      return NextResponse.json({ error: errMsg }, { status: 503 });
    }

    // 3. Render PDF document to buffer using @react-pdf/renderer
    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await renderResume(profile, polishedData);
    } catch (pdfError) {
      console.error("[ResumeGenerate] @react-pdf/renderer error:", pdfError);
      return NextResponse.json(
        { error: "Failed to render professional PDF document structure." },
        { status: 500 }
      );
    }

    // Convert Buffer to File for InsForge upload compatibility (requires a filename for S3 multipart FormData)
    const pdfFile = new File([new Uint8Array(pdfBuffer)], "resume.pdf", { type: "application/pdf" });

    // Delete older existing resume file from storage before uploading the new one
    const deleteResult = await insforge.storage.from("resumes").remove(`${user.id}/resume.pdf`);
    console.log("[ResumeGenerate] deleteResult data:", deleteResult.data);
    console.log("[ResumeGenerate] deleteResult error:", deleteResult.error);

    // 4. Upload PDF file directly to InsForge Storage bucket 'resumes'
    const uploadResult = await insforge.storage
      .from("resumes")
      .upload(`${user.id}/resume.pdf`, pdfFile);

    console.log("[ResumeGenerate] uploadResult data:", uploadResult.data);
    console.log("[ResumeGenerate] uploadResult error:", uploadResult.error);

    if (uploadResult.error) {
      console.error("[ResumeGenerate] Storage upload error:", uploadResult.error);
      return NextResponse.json(
        { error: "Failed to upload generated PDF resume to storage." },
        { status: 500 }
      );
    }

    // 5. Update profiles table resume_pdf_url
    const { data: urlData } = insforge.storage
      .from("resumes")
      .getPublicUrl(`${user.id}/resume.pdf`);

    if (!urlData || !urlData.publicUrl) {
      return NextResponse.json(
        { error: "Failed to resolve generated PDF url." },
        { status: 500 }
      );
    }

    const { error: updateError } = await insforge
      .database.from("profiles")
      .update({ resume_pdf_url: urlData.publicUrl })
      .eq("id", user.id);

    if (updateError) {
      console.error("[ResumeGenerate] Database update error:", updateError);
      return NextResponse.json(
        { error: "Failed to update profile resume reference." },
        { status: 500 }
      );
    }

    revalidatePath("/profile");
    return NextResponse.json({
      success: true,
      resumeUrl: "/api/resume/download",
    });
  } catch (error: unknown) {
    console.error("[ResumeGenerate] Unexpected error:", error);
    const errMsg = error instanceof Error ? error.message : "An unexpected error occurred during resume generation.";
    return NextResponse.json(
      { error: errMsg },
      { status: 500 }
    );
  }
}

import React from "react";
import path from "path";
import { Document, Page, Text, View, StyleSheet, renderToFile } from "@react-pdf/renderer";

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

const ResumePDF = ({ profile, polishedData }: { profile: any; polishedData: any }) => {
  const contactParts = [];
  if (profile.email) contactParts.push(profile.email);
  if (profile.phone) contactParts.push(profile.phone);
  if (profile.location) contactParts.push(profile.location);
  if (profile.linkedin_url) contactParts.push(profile.linkedin_url);
  if (profile.portfolio_url) contactParts.push(profile.portfolio_url);
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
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

        {polishedData.summary && (
          <View>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{polishedData.summary}</Text>
          </View>
        )}

        {polishedData.roles && polishedData.roles.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {polishedData.roles.map((role: any, idx: number) => (
              <View key={idx} style={styles.roleContainer}>
                <View style={styles.roleHeader}>
                  <Text style={styles.roleTitleCompany}>
                    {role.title} at {role.company}
                  </Text>
                  <Text style={styles.roleDates}>
                    {role.startDate} – {role.currentlyWorking ? "Present" : role.endDate}
                  </Text>
                </View>
                {role.responsibilities && role.responsibilities.map((resp: string, bIdx: number) => (
                  <View key={bIdx} style={styles.bulletContainer}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{resp}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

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

const mockProfile = {
  full_name: "Chaitanya Joshi",
  email: "chaitanya@example.com",
  phone: "+1 555-0199",
  location: "New York, NY",
  linkedin_url: "linkedin.com/in/chaitanya",
  portfolio_url: "github.com/chaitanya",
  current_title: "Senior Full Stack Engineer",
  skills: ["React", "Next.js", "Node.js", "TypeScript", "PostgreSQL"],
  industries: ["SaaS", "EdTech"],
  education: {
    degree: "Bachelors",
    field: "Computer Science",
    institution: "State University",
    graduationYear: "2021",
  },
};

const mockPolishedData = {
  summary: "Results-driven Senior Full Stack Engineer with over 4 years of experience specializing in React, Next.js, and Node.js. Proven track record of architecting scalable web applications and enhancing platform performance. Passionate about writing clean, modular code and collaborating with agile development teams.",
  roles: [
    {
      company: "InnovateTech",
      title: "Senior Engineer",
      startDate: "June 2022",
      endDate: "Present",
      currentlyWorking: true,
      responsibilities: [
        "Spearheaded redesign of user onboarding workflow using Next.js, boosting sign-up conversion rates by 22%.",
        "Optimized database indexing and queries in PostgreSQL, reducing API endpoint latencies by over 45%.",
        "Led a team of 4 engineers in migrating a legacy frontend codebase to TypeScript, increasing stability and deployment speed."
      ]
    }
  ]
};

async function testRender() {
  const outputPath = path.resolve(__dirname, "mock_resume.pdf");
  console.log("Rendering mock resume to:", outputPath);
  try {
    await renderToFile(
      <ResumePDF profile={mockProfile} polishedData={mockPolishedData} />,
      outputPath
    );
    console.log("PDF generation test passed!");
  } catch (error) {
    console.error("PDF generation test failed:", error);
  }
}

testRender();

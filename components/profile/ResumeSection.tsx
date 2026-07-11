"use client";

import { useState, useRef, DragEvent, ChangeEvent, useEffect } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { insforge } from "@/lib/insforge-client";
import { updateResumeUrl } from "@/actions/profile";
import { useRouter } from "next/navigation";

interface ResumeSectionProps {
  initialResumeUrl?: string;
  userId: string;
  onGenerateResume?: () => void;
  isExtracting?: boolean;
}

export function ResumeSection({
  initialResumeUrl,
  userId,
  onGenerateResume,
  isExtracting: isExtractingProp = false,
}: ResumeSectionProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isExtracting, setIsExtracting] = useState(isExtractingProp);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState<string | undefined>(initialResumeUrl);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [timestamp, setTimestamp] = useState<number | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    setResumeUrl(initialResumeUrl);
    setTimestamp(Date.now());
  }, [initialResumeUrl]);

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateAndProcessFile = async (file: File) => {
    setError(null);
    setUploadStatus(null);
    
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit.");
      return;
    }

    setIsUploading(true);
    setUploadStatus("Uploading to storage...");

    try {
      // Delete older existing resume file from storage before uploading the new one
      const deleteResult = await insforge.storage.from("resumes").remove(`${userId}/resume.pdf`);
      console.log("[ResumeUpload] deleteResult data:", deleteResult.data);
      console.log("[ResumeUpload] deleteResult error:", deleteResult.error);

      // 1. Upload file directly to InsForge Storage resumes bucket
      const { data, error: uploadError } = await insforge.storage
        .from("resumes")
        .upload(`${userId}/resume.pdf`, file);

      if (uploadError) {
        console.error("[ResumeUpload] Storage upload error:", uploadError);
        setError("Failed to upload file to storage. Please try again.");
        setIsUploading(false);
        return;
      }

      setUploadStatus("Updating database...");

      // 2. Obtain the public URL
      const { data: urlData } = insforge.storage
        .from("resumes")
        .getPublicUrl(`${userId}/resume.pdf`);

      if (!urlData) {
        setError("Failed to resolve public URL for resume PDF.");
        setIsUploading(false);
        return;
      }

      const publicUrl = urlData.publicUrl;

      // 3. Save the url to the profiles table
      const result = await updateResumeUrl(publicUrl);
      if (result.success) {
        setUploadedFile(file);
        setResumeUrl("/api/resume/download");
        setTimestamp(Date.now());
        setUploadStatus("Uploaded successfully!");
      } else {
        setError(result.error || "Failed to update profile resume URL.");
      }
    } catch (err) {
      console.error("[ResumeUpload] Unexpected error:", err);
      setError("An unexpected error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleExtractResume = async () => {
    setError(null);
    setUploadStatus(null);
    setIsExtracting(true);

    try {
      const response = await fetch("/api/resume/extract", {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to extract profile from resume.");
        return;
      }

      // Dispatch custom event to let ProfileForm know about the new data
      window.dispatchEvent(
        new CustomEvent("profile-extracted", { detail: result.data })
      );
      setUploadStatus("Profile details extracted successfully! Please review below and save.");
    } catch (err) {
      console.error("[ResumeSection] Extraction error:", err);
      setError("An unexpected error occurred during profile extraction.");
    } finally {
      setIsExtracting(false);
    }
  };



  const handleGenerateResume = async () => {
    setError(null);
    setUploadStatus(null);
    setIsGenerating(true);

    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to generate resume from profile.");
        return;
      }

      setResumeUrl(result.resumeUrl);
      setTimestamp(Date.now());
      setUploadStatus("Professional PDF resume generated successfully and uploaded to storage!");
      
      // Dispatch custom event to notify parent page/components
      window.dispatchEvent(new Event("resume-generated"));
      
      // Refresh the page data
      router.refresh();
      
      if (onGenerateResume) {
        onGenerateResume();
      }
    } catch (err) {
      console.error("[ResumeSection] Generation error:", err);
      setError("An unexpected error occurred during resume generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6">
      <div>
        <h2 className="text-base font-semibold text-text-primary">Resume</h2>
        <p className="text-sm font-medium text-text-secondary mt-1">
          Upload an existing resume to auto-fill the profile, or generate a new tailored one from your details below.
        </p>
      </div>

      {/* Drag & Drop Box */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-4 transition-all duration-200 ${
          isDragActive
            ? "border-accent bg-accent-muted/40"
            : "border-border-muted bg-surface-secondary hover:bg-surface-tertiary/20"
        } ${isUploading ? "opacity-50 pointer-events-none" : ""}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf"
          disabled={isUploading}
          onChange={handleFileChange}
        />

        {/* Upload Icon inside circle */}
        <div className="w-12 h-12 rounded-full bg-accent-light flex items-center justify-center text-accent shrink-0">
          {isUploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-accent" />
          ) : (
            <UploadCloud className="w-6 h-6" />
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            disabled={isUploading}
            onClick={onButtonClick}
            className="text-sm font-semibold text-text-primary hover:text-accent transition-colors disabled:pointer-events-none"
          >
            {isUploading ? "Uploading file..." : "Click to upload or drag and drop"}
          </button>
          <p className="text-xs text-text-muted mt-1">
            PDF formatting only. Maximum file size 5MB.
          </p>
        </div>

        <Button variant="secondary" onClick={onButtonClick} disabled={isUploading} type="button">
          Select Resume
        </Button>
      </div>

      {/* Status messages / active resume display */}
      {uploadStatus && !error && (
        <div className="flex items-center gap-2 p-3 bg-success-lightest border border-success-light rounded-md text-success-dark text-sm font-medium animate-fade-in">
          {isUploading ? (
            <Loader2 className="w-4 h-4 shrink-0 animate-spin text-success" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-success" />
          )}
          <span>
            {uploadStatus} {uploadedFile && <strong className="text-text-primary font-semibold">({uploadedFile.name})</strong>}
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 bg-error/10 border border-error/20 rounded-md text-error text-sm font-medium animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {resumeUrl && !isUploading && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 bg-accent-muted border border-accent/15 rounded-md text-accent text-sm font-medium">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 shrink-0" />
            <span>
              Active Profile Resume:{" "}
              <a
                href={resumeUrl ? (timestamp ? `${resumeUrl}?t=${timestamp}` : resumeUrl) : undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold hover:text-accent-dark transition-colors"
              >
                View Uploaded PDF
              </a>
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExtractResume}
              disabled={isExtracting || isUploading}
              className="w-full sm:w-auto bg-surface text-accent hover:bg-accent-muted border-accent/30 flex items-center justify-center gap-1.5"
              type="button"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
                  Extracting...
                </>
              ) : (
                "Extract from Resume"
              )}
            </Button>
            
            <a
              href={resumeUrl ? (timestamp ? `${resumeUrl}?t=${timestamp}&download=true` : `${resumeUrl}?download=true`) : undefined}
              download="resume.pdf"
              className="w-full sm:w-auto"
            >
              <Button
                variant="default"
                size="sm"
                className="w-full bg-accent hover:bg-accent-dark text-white border-none flex items-center justify-center gap-1.5"
                type="button"
              >
                Download PDF
              </Button>
            </a>
          </div>
        </div>
      )}

      {/* Generate Resume Banner */}
      <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm font-medium text-text-secondary text-center sm:text-left">
          Need a fresh document based on the fields below?
        </p>
        <Button
          variant="default"
          onClick={handleGenerateResume}
          disabled={isExtracting || isUploading || isGenerating}
          type="button"
          className="w-full sm:w-auto flex items-center justify-center gap-1.5"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-primary-foreground" />
              Generating...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              Generate Resume from Profile
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

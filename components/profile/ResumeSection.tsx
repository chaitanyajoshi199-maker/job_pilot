"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ResumeSectionProps {
  onResumeUpload?: (file: File) => void;
  onGenerateResume?: () => void;
  isExtracting?: boolean;
}

export function ResumeSection({
  onResumeUpload,
  onGenerateResume,
  isExtracting = false,
}: ResumeSectionProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateAndProcessFile = (file: File) => {
    setError(null);
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit.");
      return;
    }
    setUploadedFile(file);
    if (onResumeUpload) {
      onResumeUpload(file);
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
        }`}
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
          onChange={handleFileChange}
        />

        {/* Upload Icon inside circle */}
        <div className="w-12 h-12 rounded-full bg-accent-light flex items-center justify-center text-accent shrink-0">
          <UploadCloud className="w-6 h-6" />
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={onButtonClick}
            className="text-sm font-semibold text-text-primary hover:text-accent transition-colors"
          >
            Click to upload or drag and drop
          </button>
          <p className="text-xs text-text-muted mt-1">
            PDF formatting only. Maximum file size 5MB.
          </p>
        </div>

        <Button variant="secondary" onClick={onButtonClick} type="button">
          Select Resume
        </Button>
      </div>

      {/* Status messages / extracted info */}
      {uploadedFile && !error && (
        <div className="flex items-center gap-2 p-3 bg-success-lightest border border-success-light rounded-md text-success-dark text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-success" />
          <span>Uploaded successfully: <strong className="text-text-primary font-semibold">{uploadedFile.name}</strong></span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 bg-error/10 border border-error/20 rounded-md text-error text-sm font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Generate Resume Banner */}
      <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm font-medium text-text-secondary text-center sm:text-left">
          Need a fresh document based on the fields below?
        </p>
        <Button
          variant="default"
          onClick={onGenerateResume}
          disabled={isExtracting}
          type="button"
          className="w-full sm:w-auto"
        >
          <FileText className="w-4 h-4" />
          Generate Resume from Profile
        </Button>
      </div>
    </div>
  );
}

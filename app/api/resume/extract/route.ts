import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { extractProfileFromResumeText } from "@/agent/extractor";
import { PDFParse } from "pdf-parse";
import path from "path";
import { pathToFileURL } from "url";

export async function POST() {
  try {
    const insforge = await createInsforgeServer();
    const { data: { user } } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Download file from InsForge storage
    const pathName = `${user.id}/resume.pdf`;
    console.log("[ResumeExtract] user.id:", user.id);
    console.log("[ResumeExtract] pathName:", pathName);

    const { data: blob, error: downloadError } = await insforge.storage
      .from("resumes")
      .download(pathName);

    if (downloadError || !blob) {
      console.error("[ResumeExtract] Download PDF error:", downloadError);
      return NextResponse.json(
        { error: "Could not find your resume PDF in storage. Please upload one first." },
        { status: 404 }
      );
    }

    // 2. Convert Blob to ArrayBuffer
    const arrayBuffer = await blob.arrayBuffer();

    // 3. Configure the PDFParse worker src to point to node_modules statically using file:// URLs for Next.js/Turbopack compatibility
    const workerPath = path.resolve(process.cwd(), "node_modules/pdfjs-dist/build/pdf.worker.mjs");
    const workerUrl = pathToFileURL(workerPath).href;
    PDFParse.setWorker(workerUrl);

    // 4. Extract text from PDF buffer using class-based PDFParse
    let extractedText = "";
    let parser;
    try {
      parser = new PDFParse({ data: arrayBuffer });
      const textResult = await parser.getText();
      extractedText = textResult.text?.trim() || "";
    } catch (parseError) {
      console.error("[ResumeExtract] PDFParse error:", parseError);
      return NextResponse.json(
        { error: "Failed to parse the PDF file format. Please upload a valid PDF." },
        { status: 400 }
      );
    } finally {
      if (parser) {
        try {
          await parser.destroy();
        } catch (e) {
          console.error("[ResumeExtract] Failed to destroy parser:", e);
        }
      }
    }

    if (!extractedText || extractedText.length < 50) {
      return NextResponse.json(
        { error: "Could not extract text from this PDF. Please try a different file or format." },
        { status: 400 }
      );
    }

    // 5. Pass text to Gemini extractor
    const profileData = await extractProfileFromResumeText(extractedText);

    return NextResponse.json({ success: true, data: profileData });
  } catch (error: unknown) {
    console.error("[ResumeExtract] Unexpected error:", error);
    let errorMessage = "An unexpected error occurred during extraction.";
    const errorStr = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    
    if (
      (error instanceof Error && "status" in error && (error as { status?: number }).status === 503) || 
      errorStr.includes("503") || 
      errorStr.includes("service unavailable") || 
      errorStr.includes("high demand") || 
      errorStr.includes("quota") || 
      errorStr.includes("rate-limits") ||
      errorStr.includes("too many requests")
    ) {
      errorMessage = "The AI service is currently experiencing high demand. Please wait a few seconds and try again.";
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

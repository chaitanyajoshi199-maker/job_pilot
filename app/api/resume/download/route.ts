import { NextRequest, NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function GET(req: NextRequest) {
  try {
    const insforge = await createInsforgeServer();
    const { data: { user } } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Download PDF from InsForge storage
    const path = `${user.id}/resume.pdf`;
    console.log("[ResumeDownload] Requesting download for path:", path);
    console.log("[ResumeDownload] user.id:", user.id);

    const { data: blob, error: downloadError } = await insforge.storage
      .from("resumes")
      .download(path);

    if (downloadError || !blob) {
      console.error("[ResumeDownload] Storage download error:", downloadError);
      return NextResponse.json(
        { error: "Could not find your resume PDF in storage. Please upload or generate one first." },
        { status: 404 }
      );
    }

    // Convert Blob to ArrayBuffer to return in NextResponse
    const arrayBuffer = await blob.arrayBuffer();

    const isDownload = req.nextUrl.searchParams.get("download") === "true";
    const disposition = isDownload ? "attachment; filename=\"resume.pdf\"" : "inline; filename=\"resume.pdf\"";

    return new NextResponse(new Uint8Array(arrayBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": disposition,
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    });
  } catch (error: unknown) {
    console.error("[ResumeDownload] Unexpected error:", error);
    const errMsg = error instanceof Error ? error.message : "An unexpected error occurred during resume download.";
    return NextResponse.json(
      { error: errMsg },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { discoverAndScoreJobs } from "@/agent/adzuna";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { jobTitle, location } = body;

    if (!jobTitle) {
      return NextResponse.json(
        { error: "Job title is required." },
        { status: 400 }
      );
    }

    const runId = crypto.randomUUID();

    // 1. Create a running agent run log record in DB
    const { error: runInsertError } = await insforge.database
      .from("agent_runs")
      .insert([
        {
          id: runId,
          user_id: user.id,
          status: "running",
          job_title_searched: jobTitle,
          location_searched: location || "",
          jobs_found: 0,
          started_at: new Date().toISOString(),
        },
      ]);

    if (runInsertError) {
      console.error("[api/agent/find] Failed to insert agent_runs record:", runInsertError.message);
      return NextResponse.json(
        { error: "Failed to initialize job discovery agent." },
        { status: 500 }
      );
    }

    try {
      // 2. Run job discovery and scoring agent
      const result = await discoverAndScoreJobs(user.id, runId, jobTitle, location);

      // 3. Mark run as completed successfully
      await insforge.database
        .from("agent_runs")
        .update({
          status: "completed",
          jobs_found: result.totalFound,
          completed_at: new Date().toISOString(),
        })
        .eq("id", runId);

      return NextResponse.json({
        success: true,
        totalFound: result.totalFound,
        savedMatches: result.savedMatches,
      });
    } catch (agentError: unknown) {
      console.error("[api/agent/find] Agent execution failed:", agentError);

      // 4. Mark run as failed in database
      await insforge.database
        .from("agent_runs")
        .update({
          status: "failed",
          completed_at: new Date().toISOString(),
        })
        .eq("id", runId);

      return NextResponse.json(
        {
          success: false,
          error: agentError instanceof Error ? agentError.message : "An error occurred during agent search execution.",
        },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    console.error("[api/agent/find] Route unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

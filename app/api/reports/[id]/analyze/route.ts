import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { aiService } from "@/services/ai/ai.service";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // 1. Authenticate user session
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required." },
        { status: 401 },
      );
    }

    // 2. Resolve route params asynchronously
    const { id: reportId } = await params;

    // 3. Resolve report details (enforces patient ownership check)
    const report = await patientService.getReportDetails(user.id, reportId);

    // 4. Run classification and assignment synchronously
    const { analysis, assignedDoctor } = await aiService.analyzeTranscript(report.id);

    return NextResponse.json(
      {
        success: true,
        analysis,
        assignedDoctor,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("AI analysis endpoint failure:", error);
    const msg =
      error instanceof Error ? error.message : "An unexpected AI processing error occurred.";
    const status =
      error && typeof error === "object" && "status" in error
        ? (error as { status: number }).status
        : 500;

    return NextResponse.json({ error: msg }, { status });
  }
}
export const dynamic = "force-dynamic";

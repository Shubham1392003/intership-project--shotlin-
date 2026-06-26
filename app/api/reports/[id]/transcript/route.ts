import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { ocrRepository } from "@/repositories/ocr.repository";
import { aiService } from "@/services/ai/ai.service";
import { z } from "zod";

const UpdateTranscriptSchema = z.object({
  transcript: z
    .string()
    .min(20, "Transcript must be at least 20 characters long")
    .max(100000, "Transcript is too large"),
});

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

    // 3. Resolve report details (verifies ownership and profile access)
    const report = await patientService.getReportDetails(user.id, reportId);

    // 4. Enforce "before AI analysis" constraint
    if (report.aiAnalysisLogs && report.aiAnalysisLogs.length > 0) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Transcript cannot be modified after clinical AI evaluation has commenced.",
        },
        { status: 400 },
      );
    }

    // 5. Parse and validate body content
    const body = await request.json();
    const validation = UpdateTranscriptSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.format() },
        { status: 400 },
      );
    }

    // 6. Update database record with manual transcription
    const updatedReport = await ocrRepository.updateTranscript(
      reportId,
      validation.data.transcript,
    );

    // Kick off AI analysis in the background asynchronously
    (async () => {
      try {
        await aiService.analyzeTranscript(reportId);
      } catch (aiErr) {
        console.error(
          `Automatic AI analysis failed after manual transcript save for report ${reportId}:`,
          aiErr,
        );
      }
    })();

    return NextResponse.json(
      { success: true, message: "Transcript updated successfully.", report: updatedReport },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("Manual transcript save failure:", error);
    const msg =
      error instanceof Error ? error.message : "An unexpected database save error occurred.";
    const status =
      error && typeof error === "object" && "status" in error
        ? (error as { status: number }).status
        : 500;

    return NextResponse.json({ error: msg }, { status });
  }
}
export const dynamic = "force-dynamic";

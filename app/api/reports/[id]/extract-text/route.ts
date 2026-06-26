import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { ocrService } from "@/services/ocr/ocr.service";
import { ocrRepository } from "@/repositories/ocr.repository";
import { OCRStatus } from "@/app/generated/prisma/client";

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

    // 2. Resolve dynamic route params asynchronously (Next.js 15 requirement)
    const { id: reportId } = await params;

    // 3. Verify ownership and details (throws 403 status error if unauthorized)
    const report = await patientService.getReportDetails(user.id, reportId);

    // 4. Update status to OCR_PROCESSING
    await ocrRepository.updateOCRStatus(reportId, OCRStatus.OCR_PROCESSING);

    // 5. Read saved document buffer from local disk
    const filePath = path.join(process.cwd(), "uploads", report.uploadedFile);
    const fileBuffer = await fs.readFile(filePath);

    // 6. Run text extraction synchronously
    const result = await ocrService.extractText(fileBuffer, report.fileType);

    // 7. Save extracted text into database
    if (result.success && result.transcript.replace(/\s+/g, "").length >= 20) {
      await ocrRepository.completeOCR(reportId, result.transcript, result.source);
    } else {
      await ocrRepository.failOCR(reportId);
    }

    return NextResponse.json(
      {
        success: true,
        transcript: result.transcript,
        source: result.source,
        pages: result.pages,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("OCR execution endpoint error:", error);
    const msg = error instanceof Error ? error.message : "An unexpected extraction error occurred.";
    const status =
      error && typeof error === "object" && "status" in error
        ? (error as { status: number }).status
        : 500;

    // In case of execution failures, transition database status to FAILED
    try {
      const { id: reportId } = await params;
      await ocrRepository.failOCR(reportId);
    } catch {
      // Ignore database save exceptions during crash response
    }

    return NextResponse.json({ error: msg }, { status });
  }
}
export const dynamic = "force-dynamic";

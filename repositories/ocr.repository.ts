import { db } from "@/lib/db";
import { OCRStatus, ReportStatus } from "@/app/generated/prisma/client";

export class OCRRepository {
  /**
   * Update only the OCR status of a report.
   */
  async updateOCRStatus(reportId: string, ocrStatus: OCRStatus) {
    return db.patientReport.update({
      where: { id: reportId },
      data: { ocrStatus },
    });
  }

  /**
   * Complete the OCR process, writing the transcript and marking status as completed.
   * Also sets the main report status to PENDING (making it ready for AI evaluation).
   */
  async completeOCR(reportId: string, transcript: string, ocrSource: string) {
    return db.patientReport.update({
      where: { id: reportId },
      data: {
        reportTranscript: transcript,
        ocrStatus: OCRStatus.OCR_COMPLETED,
        ocrSource,
        ocrCompletedAt: new Date(),
        status: ReportStatus.PENDING, // Transition main status to PENDING
      },
    });
  }

  /**
   * Mark OCR as failed. The report transcript remains empty or holds a failure notice.
   * The status changes to FAILED so the UI knows to prompt for manual input fallback.
   */
  async failOCR(reportId: string) {
    return db.patientReport.update({
      where: { id: reportId },
      data: {
        ocrStatus: OCRStatus.FAILED,
        ocrCompletedAt: new Date(),
      },
    });
  }

  /**
   * Save a manually entered or edited transcript and set the OCR status to MANUAL.
   * Also ensures the report's main status is updated to PENDING (ready for AI evaluation).
   */
  async updateTranscript(reportId: string, transcript: string) {
    return db.patientReport.update({
      where: { id: reportId },
      data: {
        reportTranscript: transcript,
        ocrStatus: OCRStatus.MANUAL,
        ocrSource: "MANUAL",
        ocrCompletedAt: new Date(),
        status: ReportStatus.PENDING, // Ensure it transitions to PENDING for AI ingestion
      },
    });
  }
}

export const ocrRepository = new OCRRepository();

import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { patientRepository } from "@/repositories/patient.repository";
import { reportRepository } from "@/repositories/report.repository";
import { PatientReport, ReportStatus, OCRStatus } from "@/app/generated/prisma/client";
import { ocrRepository } from "@/repositories/ocr.repository";
import { ocrService } from "@/services/ocr/ocr.service";
import { aiService } from "@/services/ai/ai.service";

export class PatientService {
  /**
   * Upload a patient medical report file, write it locally on disk under /uploads,
   * and save the record metadata in the database.
   */
  async uploadReport(userId: string, symptoms: string, file: File): Promise<PatientReport> {
    // 1. Resolve PatientProfile associated with user
    const profile = await patientRepository.findByUserId(userId);
    if (!profile) {
      throw new Error("Patient profile not found. Complete profile registration.");
    }

    // 2. Ensure /uploads directory exists in project root
    const uploadsDir = path.join(process.cwd(), "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    // 3. Generate unique filename and write buffer to disk
    const ext = path.extname(file.name) || ".pdf";
    const storedFilename = `${crypto.randomUUID()}${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filePath = path.join(uploadsDir, storedFilename);
    await fs.writeFile(filePath, buffer);

    // 4. Save PatientReport record in database
    const report = await reportRepository.createReport({
      patientId: profile.id,
      symptoms,
      uploadedFile: storedFilename,
      fileType: file.type || "application/octet-stream",
      reportTranscript: "", // Will be filled by OCR processing later
      ocrStatus: OCRStatus.UPLOADING,
      status: ReportStatus.UPLOADED,
    });

    // 5. Kick off OCR processing in the background asynchronously
    (async () => {
      const reportId = report.id;
      try {
        // Transition to OCR_PROCESSING state
        await ocrRepository.updateOCRStatus(reportId, OCRStatus.OCR_PROCESSING);

        // Read the written file back as a Buffer
        const fileBuffer = await fs.readFile(filePath);

        // Run the OCR Service
        const result = await ocrService.extractText(fileBuffer, report.fileType);

        // Verify transcript length is >= 20 non-whitespace characters
        if (result.success && result.transcript.replace(/\s+/g, "").length >= 20) {
          await ocrRepository.completeOCR(reportId, result.transcript, result.source);

          // Automatically run AI classification and doctor assignment in the background
          try {
            await aiService.analyzeTranscript(reportId);
          } catch (aiErr) {
            console.error(`Automatic background AI analysis failed for report ${reportId}:`, aiErr);
          }
        } else {
          // Empty or short transcript triggers the manual input fallback
          await ocrRepository.failOCR(reportId);
        }
      } catch (err) {
        console.error(`Background OCR extraction failed for report ${reportId}:`, err);
        await ocrRepository.failOCR(reportId);
      }
    })();

    return report;
  }

  /**
   * Retrieve patient profile metadata (auto-fill values for report uploads).
   */
  async getPatientProfile(userId: string) {
    const profile = await patientRepository.findByUserId(userId);
    if (!profile) {
      throw new Error("Patient profile not found.");
    }
    return profile;
  }

  /**
   * Retrieve patient dashboard context: counts of total, pending, assigned, reviewed
   * reports, and the recent 5 report submissions.
   */
  async getDashboardContext(userId: string) {
    const profile = await patientRepository.findByUserId(userId);
    if (!profile) {
      throw new Error("Patient profile not found.");
    }

    const stats = await reportRepository.getDashboardStats(profile.id);
    const recentReports = await reportRepository.findReportsByPatient(profile.id, {
      take: 5,
    });

    return {
      stats,
      recentReports,
      profile,
    };
  }

  /**
   * Retrieve list of reports for a patient with search querying, status filtering, and pagination.
   */
  async getPatientReports(
    userId: string,
    query: { search?: string; status?: ReportStatus; page?: number; limit?: number },
  ) {
    const profile = await patientRepository.findByUserId(userId);
    if (!profile) {
      throw new Error("Patient profile not found.");
    }

    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, query.limit || 10);
    const skip = (page - 1) * limit;

    const [reports, totalCount] = await Promise.all([
      reportRepository.findReportsByPatient(profile.id, {
        search: query.search,
        status: query.status,
        skip,
        take: limit,
      }),
      reportRepository.countReportsByPatient(profile.id, {
        search: query.search,
        status: query.status,
      }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      reports,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
      },
    };
  }

  /**
   * Fetch details of a single report, verifying ownership to prevent unauthorized access.
   */
  async getReportDetails(userId: string, reportId: string) {
    const profile = await patientRepository.findByUserId(userId);
    if (!profile) {
      throw new Error("Patient profile not found.");
    }

    const report = await reportRepository.findById(reportId);
    if (!report) {
      throw new Error("Report not found.");
    }

    // Security Check: Patient must only access their own reports
    if (report.patientId !== profile.id) {
      const error = new Error("Access Denied: You are not authorized to view this report.");
      (error as Error & { status?: number }).status = 403;
      throw error;
    }

    return report;
  }
}

export const patientService = new PatientService();

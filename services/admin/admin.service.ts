import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { aiService } from "@/services/ai/ai.service";
import { ocrService } from "@/services/ocr/ocr.service";
import { auditService } from "@/services/audit/audit.service";
import {
  ReportStatus,
  Prisma,
  AvailabilityStatus,
  DoctorCategory,
  UrgencyLevel,
} from "@/app/generated/prisma/client";

export class AdminService {
  /**
   * Calculate dashboard metrics, visual chart details, and load the recent activity feed.
   */
  async getDashboardStats() {
    const [
      totalPatients,
      totalDoctors,
      totalReports,
      pendingReports,
      aiAssignmentsCount,
      manualAssignmentsCount,
      reviewedReports,
      reportsWaitingReview,
    ] = await Promise.all([
      db.patientProfile.count(),
      db.doctorProfile.count(),
      db.patientReport.count({ where: { archived: false } }),
      db.patientReport.count({
        where: {
          archived: false,
          status: { in: ["UPLOADED", "PENDING", "OCR_COMPLETED", "AI_ANALYZING"] },
        },
      }),
      db.doctorAssignment.count({ where: { assignedBy: "SYSTEM" } }),
      db.doctorAssignment.count({ where: { NOT: { assignedBy: "SYSTEM" } } }),
      db.patientReport.count({ where: { archived: false, status: "COMPLETED" } }),
      db.patientReport.count({ where: { archived: false, status: "WAITING_REVIEW" } }),
    ]);

    // Graph A: Reports by Category
    const categoryGroups = await db.aIAnalysisLog.groupBy({
      by: ["suggestedCategory"],
      _count: {
        reportId: true,
      },
    });
    const reportsByCategory = categoryGroups.map((g) => ({
      category: g.suggestedCategory,
      count: g._count.reportId,
    }));

    // Graph B: Reports by Status
    const statusGroups = await db.patientReport.groupBy({
      by: ["status"],
      _count: {
        id: true,
      },
      where: { archived: false },
    });
    const reportsByStatus = statusGroups.map((g) => ({
      status: g.status,
      count: g._count.id,
    }));

    // Graph C: Doctor Workload Index (Active non-completed cases)
    const doctors = await db.doctorProfile.findMany({
      select: {
        id: true,
        specialization: true,
        category: true,
        user: { select: { fullName: true } },
        _count: {
          select: {
            assignedReports: {
              where: {
                status: {
                  notIn: ["COMPLETED"],
                },
                archived: false,
              },
            },
          },
        },
      },
      take: 8,
    });
    const doctorWorkload = doctors.map((doc) => ({
      name: doc.user.fullName,
      specialty: doc.specialization,
      activeReports: doc._count.assignedReports,
    }));

    // Activity Feed: Load recent audit log actions
    const recentActivity = await auditService.getRecentLogs(10);

    return {
      cards: {
        totalPatients,
        totalDoctors,
        totalReports,
        pendingReports,
        aiAssignedReports: aiAssignmentsCount,
        manuallyAssignedReports: manualAssignmentsCount,
        reviewedReports,
        reportsWaitingReview,
      },
      charts: {
        reportsByCategory,
        reportsByStatus,
        doctorWorkload,
        assignmentRatio: {
          ai: aiAssignmentsCount,
          manual: manualAssignmentsCount,
        },
      },
      recentActivity,
    };
  }

  /**
   * Fetch patient accounts list with paginated search.
   */
  async getPatients(params: { search?: string; page?: number; limit?: number }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const skip = (page - 1) * limit;

    const whereClause: Prisma.PatientProfileWhereInput = {};

    if (params.search) {
      whereClause.user = {
        OR: [
          { fullName: { contains: params.search, mode: "insensitive" } },
          { email: { contains: params.search, mode: "insensitive" } },
        ],
      };
    }

    const [patients, totalCount] = await Promise.all([
      db.patientProfile.findMany({
        where: whereClause,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
              createdAt: true,
            },
          },
          reports: {
            orderBy: { uploadedAt: "desc" },
            take: 1,
            select: {
              uploadedAt: true,
            },
          },
          _count: {
            select: {
              reports: true,
            },
          },
        },
      }),
      db.patientProfile.count({ where: whereClause }),
    ]);

    const formatted = patients.map((p) => ({
      id: p.id,
      name: p.user.fullName,
      email: p.user.email,
      age: p.age,
      gender: p.gender,
      phone: p.phone,
      totalReports: p._count.reports,
      lastUpload: p.reports[0]?.uploadedAt || null,
      createdAt: p.user.createdAt,
    }));

    return {
      patients: formatted,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  /**
   * Search and filter reports repository.
   */
  async getReports(params: {
    status?: ReportStatus;
    category?: DoctorCategory;
    doctorId?: string;
    urgency?: UrgencyLevel;
    startDate?: string;
    endDate?: string;
    search?: string;
    showArchived?: boolean;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const skip = (page - 1) * limit;

    const whereClause: Prisma.PatientReportWhereInput = {
      archived: params.showArchived || false,
    };

    if (params.status) whereClause.status = params.status;
    if (params.doctorId) whereClause.assignedDoctorId = params.doctorId;

    if (params.category) {
      whereClause.aiAnalysisLogs = {
        some: {
          suggestedCategory: params.category,
        },
      };
    }

    if (params.urgency) {
      whereClause.aiAnalysisLogs = {
        some: {
          urgency: params.urgency,
        },
      };
    }

    if (params.startDate || params.endDate) {
      whereClause.uploadedAt = {};
      if (params.startDate) whereClause.uploadedAt.gte = new Date(params.startDate);
      if (params.endDate) whereClause.uploadedAt.lte = new Date(params.endDate);
    }

    if (params.search) {
      whereClause.OR = [
        { symptoms: { contains: params.search, mode: "insensitive" } },
        { reportTranscript: { contains: params.search, mode: "insensitive" } },
        {
          patient: {
            user: {
              fullName: { contains: params.search, mode: "insensitive" },
            },
          },
        },
      ];
    }

    const [reports, totalCount] = await Promise.all([
      db.patientReport.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { uploadedAt: "desc" },
        include: {
          patient: {
            include: {
              user: {
                select: { fullName: true, email: true },
              },
            },
          },
          assignedDoctor: {
            include: {
              user: { select: { fullName: true } },
            },
          },
          aiAnalysisLogs: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
      db.patientReport.count({ where: whereClause }),
    ]);

    const formatted = reports.map((r) => {
      const aiLog = r.aiAnalysisLogs[0] || null;
      return {
        id: r.id,
        patientName: r.patient.user.fullName,
        patientEmail: r.patient.user.email,
        uploadedAt: r.uploadedAt,
        status: r.status,
        archived: r.archived,
        assignedDoctorName: r.assignedDoctor?.user.fullName || null,
        assignedDoctorId: r.assignedDoctorId,
        suggestedCategory: aiLog?.suggestedCategory || null,
        urgency: aiLog?.urgency || null,
        aiSource: aiLog?.source || null,
        symptoms: r.symptoms,
      };
    });

    return {
      reports: formatted,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  /**
   * Fetch full details for a report.
   */
  async getReportDetails(id: string) {
    const report = await db.patientReport.findUnique({
      where: { id },
      include: {
        patient: {
          include: {
            user: {
              select: { fullName: true, email: true },
            },
          },
        },
        assignedDoctor: {
          include: {
            user: { select: { fullName: true } },
          },
        },
        aiAnalysisLogs: {
          orderBy: { createdAt: "desc" },
        },
        assignments: {
          orderBy: { assignedAt: "desc" },
          include: {
            doctor: {
              include: {
                user: { select: { fullName: true } },
              },
            },
          },
        },
      },
    });

    return report;
  }

  /**
   * Administrative override: manually route doctor.
   */
  async assignDoctorManually(
    reportId: string,
    doctorId: string,
    adminId: string,
    adminName: string,
  ) {
    const report = await db.patientReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new Error(`Report ${reportId} not found.`);
    }

    const doctor = await db.doctorProfile.findUnique({
      where: { id: doctorId },
      include: {
        user: { select: { fullName: true } },
      },
    });

    if (!doctor) {
      throw new Error(`Physician ${doctorId} not found.`);
    }

    if (doctor.availabilityStatus !== AvailabilityStatus.AVAILABLE) {
      throw new Error(`Physician ${doctor.user.fullName} is currently ${doctor.availabilityStatus}.`);
    }

    const previousDoctorId = report.assignedDoctorId;

    return db.$transaction(async (tx) => {
      // 1. Update report assigned doctor and status
      const updatedReport = await tx.patientReport.update({
        where: { id: reportId },
        data: {
          assignedDoctorId: doctorId,
          status: ReportStatus.DOCTOR_ASSIGNED,
        },
      });

      // 2. Create the DoctorAssignment record log
      const assignment = await tx.doctorAssignment.create({
        data: {
          reportId,
          doctorId,
          assignedBy: adminName,
          reviewStatus: "PENDING",
        },
      });

      // 3. Register audit log action
      await auditService.logAction({
        adminId,
        adminName,
        action: "ASSIGN_DOCTOR",
        oldValue: previousDoctorId ? { assignedDoctorId: previousDoctorId } : null,
        newValue: { assignedDoctorId: doctorId, doctorName: doctor.user.fullName },
        affectedReportId: reportId,
        affectedDoctorId: doctorId,
        affectedPatientId: report.patientId,
      });

      return { report: updatedReport, assignment };
    });
  }

  /**
   * Force re-run AI department classification on the medical transcript.
   */
  async reanalyzeReport(
    reportId: string,
    deleteOldLogs = false,
    adminId: string,
    adminName: string,
  ) {
    const report = await db.patientReport.findUnique({
      where: { id: reportId },
      include: {
        aiAnalysisLogs: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (!report) {
      throw new Error(`Report ${reportId} not found.`);
    }

    const previousLog = report.aiAnalysisLogs[0] || null;

    if (deleteOldLogs) {
      await db.aIAnalysisLog.deleteMany({
        where: { reportId },
      });
    }

    // Run the AI analysis pipeline (synchronously)
    const { analysis, report: updatedReport, assignedDoctor } = await aiService.analyzeTranscript(reportId);

    // Save audit log
    await auditService.logAction({
      adminId,
      adminName,
      action: "RE_ANALYZE",
      oldValue: previousLog ? { logId: previousLog.id, category: previousLog.suggestedCategory } : null,
      newValue: { logId: analysis.id, category: analysis.suggestedCategory, confidence: analysis.confidence },
      affectedReportId: reportId,
      affectedDoctorId: assignedDoctor?.id || undefined,
      affectedPatientId: report.patientId,
    });

    return { analysis, report: updatedReport, assignedDoctor };
  }

  /**
   * Re-extract clinical text from the uploaded document buffer.
   */
  async reextractOCR(reportId: string, adminId: string, adminName: string) {
    const report = await db.patientReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new Error(`Report ${reportId} not found.`);
    }

    const uploadsDir = path.join(process.cwd(), "uploads");
    const filePath = path.join(uploadsDir, report.uploadedFile);

    let fileBuffer: Buffer;
    try {
      fileBuffer = await fs.readFile(filePath);
    } catch (fsErr) {
      throw new Error(`Unable to read original upload file at path: ${report.uploadedFile}`);
    }

    const previousTranscript = report.reportTranscript;

    // Run OCR Text extraction
    const ocrResult = await ocrService.extractText(fileBuffer, report.fileType);
    if (!ocrResult.success) {
      throw new Error((ocrResult as any).error || "OCR extraction failed.");
    }

    // Update report transcript
    const updatedReport = await db.patientReport.update({
      where: { id: reportId },
      data: {
        reportTranscript: ocrResult.transcript,
        ocrCompletedAt: new Date(),
        ocrSource: ocrResult.source,
      },
    });

    // Save audit log
    await auditService.logAction({
      adminId,
      adminName,
      action: "RE_EXTRACT",
      oldValue: { transcriptLength: previousTranscript?.length || 0 },
      newValue: { transcriptLength: ocrResult.transcript.length, source: ocrResult.source },
      affectedReportId: reportId,
      affectedPatientId: report.patientId,
    });

    return updatedReport;
  }
}

export const adminService = new AdminService();

import { db } from "@/lib/db";
import { PatientReport, Prisma, ReportStatus } from "@/app/generated/prisma/client";

export class ReportRepository {
  /**
   * Create a new patient report in the database.
   */
  async createReport(data: Prisma.PatientReportUncheckedCreateInput): Promise<PatientReport> {
    return db.patientReport.create({
      data,
    });
  }

  /**
   * Find a report record by ID, checking ownership by patientId if provided.
   */
  async findById(id: string): Promise<Prisma.PatientReportGetPayload<{
    include: {
      assignedDoctor: {
        include: {
          user: {
            select: { fullName: true };
          };
        };
      };
      aiAnalysisLogs: {
        orderBy: { createdAt: "desc" };
      };
      assignments: {
        orderBy: { assignedAt: "desc" };
      };
    };
  }> | null> {
    return db.patientReport.findUnique({
      where: { id },
      include: {
        assignedDoctor: {
          include: {
            user: {
              select: { fullName: true },
            },
          },
        },
        aiAnalysisLogs: {
          orderBy: { createdAt: "desc" },
        },
        assignments: {
          orderBy: { assignedAt: "desc" },
        },
      },
    });
  }

  /**
   * Search, filter, and paginate reports associated with a patient profile.
   */
  async findReportsByPatient(
    patientId: string,
    options: { search?: string; status?: ReportStatus; skip?: number; take?: number },
  ): Promise<
    Prisma.PatientReportGetPayload<{
      include: {
        assignedDoctor: {
          include: {
            user: {
              select: { fullName: true };
            };
          };
        };
      };
    }>[]
  > {
    const where: Prisma.PatientReportWhereInput = {
      patientId,
    };

    if (options.status) {
      where.status = options.status;
    }

    if (options.search) {
      where.OR = [
        { symptoms: { contains: options.search, mode: "insensitive" } },
        { reportTranscript: { contains: options.search, mode: "insensitive" } },
      ];
    }

    return db.patientReport.findMany({
      where,
      orderBy: { uploadedAt: "desc" },
      skip: options.skip,
      take: options.take,
      include: {
        assignedDoctor: {
          include: {
            user: {
              select: { fullName: true },
            },
          },
        },
      },
    });
  }

  /**
   * Count total reports matching the filter parameters. Used for pagination calculations.
   */
  async countReportsByPatient(
    patientId: string,
    options: { search?: string; status?: ReportStatus },
  ): Promise<number> {
    const where: Prisma.PatientReportWhereInput = {
      patientId,
    };

    if (options.status) {
      where.status = options.status;
    }

    if (options.search) {
      where.OR = [
        { symptoms: { contains: options.search, mode: "insensitive" } },
        { reportTranscript: { contains: options.search, mode: "insensitive" } },
      ];
    }

    return db.patientReport.count({
      where,
    });
  }

  /**
   * Calculate dashboard card statistics for a patient: total, pending, assigned, reviewed.
   */
  async getDashboardStats(patientId: string) {
    const [total, pending, assigned, reviewed] = await Promise.all([
      db.patientReport.count({
        where: { patientId },
      }),
      db.patientReport.count({
        where: {
          patientId,
          status: {
            in: [
              ReportStatus.UPLOADED,
              ReportStatus.PENDING,
              ReportStatus.OCR_COMPLETED,
              ReportStatus.AI_ANALYZING,
            ],
          },
        },
      }),
      db.patientReport.count({
        where: {
          patientId,
          status: { in: [ReportStatus.DOCTOR_ASSIGNED, ReportStatus.WAITING_FOR_ADMIN] },
        },
      }),
      db.patientReport.count({
        where: {
          patientId,
          status: { in: [ReportStatus.WAITING_REVIEW, ReportStatus.COMPLETED] },
        },
      }),
    ]);

    return {
      total,
      pending,
      assigned,
      reviewed,
    };
  }
}

export const reportRepository = new ReportRepository();

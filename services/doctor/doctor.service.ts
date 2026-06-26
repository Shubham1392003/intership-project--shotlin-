import bcrypt from "bcryptjs";
import { doctorRepository } from "@/repositories/doctor.repository";
import { db } from "@/lib/db";
import { UserRole, DoctorCategory, AvailabilityStatus } from "@/app/generated/prisma/client";

export class DoctorService {
  /**
   * Register a new doctor. Validates email uniqueness and hashes passwords using bcryptjs.
   */
  async registerDoctor(data: {
    fullName: string;
    email: string;
    password: string;
    category: DoctorCategory;
    specialization: string;
    qualification: string;
    hospitalName: string;
    experienceYears: number;
    availabilityStatus?: AvailabilityStatus;
    bio?: string;
  }) {
    // 1. Enforce email uniqueness check
    const existingUser = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      const err = new Error("Registration failed: A user account with this email already exists.");
      (err as any).status = 400;
      throw err;
    }

    // 2. Hash raw password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 3. Create transactional records
    return doctorRepository.createDoctor(
      {
        fullName: data.fullName,
        email: data.email,
        password: hashedPassword,
        role: UserRole.DOCTOR,
      },
      {
        specialization: data.specialization || data.category,
        category: data.category,
        experienceYears: Number(data.experienceYears) || 0,
        availabilityStatus: data.availabilityStatus || AvailabilityStatus.AVAILABLE,
        qualification: data.qualification,
        hospitalName: data.hospitalName,
        bio: data.bio || "",
      },
    );
  }

  /**
   * Update doctor metadata and name.
   */
  async updateDoctorProfile(
    id: string,
    data: {
      fullName?: string;
      category?: DoctorCategory;
      specialization?: string;
      qualification?: string;
      hospitalName?: string;
      experienceYears?: number;
      availabilityStatus?: AvailabilityStatus;
      phone?: string;
      profileImage?: string;
      bio?: string;
    },
  ) {
    const profileUpdate: any = {};
    if (data.specialization !== undefined) profileUpdate.specialization = data.specialization;
    if (data.category !== undefined) profileUpdate.category = data.category;
    if (data.experienceYears !== undefined)
      profileUpdate.experienceYears = Number(data.experienceYears) || 0;
    if (data.availabilityStatus !== undefined)
      profileUpdate.availabilityStatus = data.availabilityStatus;
    if (data.qualification !== undefined) profileUpdate.qualification = data.qualification;
    if (data.hospitalName !== undefined) profileUpdate.hospitalName = data.hospitalName;
    if (data.phone !== undefined) profileUpdate.phone = data.phone;
    if (data.profileImage !== undefined) profileUpdate.profileImage = data.profileImage;
    if (data.bio !== undefined) profileUpdate.bio = data.bio;

    return doctorRepository.updateDoctor(id, profileUpdate, data.fullName);
  }

  /**
   * Remove doctor account.
   */
  async removeDoctor(id: string) {
    return doctorRepository.deleteDoctor(id);
  }

  /**
   * List all doctors.
   */
  async getDoctorsList() {
    return doctorRepository.findAll();
  }

  /**
   * Fetch doctor details.
   */
  async getDoctorDetails(id: string) {
    return doctorRepository.findById(id);
  }

  // --- Doctor Module Specific Methods ---

  /**
   * Get dashboard statistics for a specific doctor.
   */
  async getDoctorDashboardStats(doctorId: string) {
    // We expect doctorId to be the DoctorProfile.id (or userId, let's assume DoctorProfile.id)
    // Wait, the JWT gives us User.id. We need to get DoctorProfile.id first.
    const doctor = await db.doctorProfile.findUnique({
      where: { userId: doctorId },
    });

    if (!doctor) throw new Error("Doctor profile not found.");
    const profileId = doctor.id;

    // Get assigned reports
    const assignedReportsCount = await db.patientReport.count({
      where: { assignedDoctorId: profileId },
    });

    // Pending reviews (Report is DOCTOR_ASSIGNED or WAITING_REVIEW)
    const pendingReviewsCount = await db.patientReport.count({
      where: {
        assignedDoctorId: profileId,
        status: { in: ["DOCTOR_ASSIGNED", "WAITING_REVIEW"] },
      },
    });

    // Reviewed reports (COMPLETED or WAITING_FOR_ADMIN if escalated)
    // Let's use DoctorAssignment table for accurate review status
    const reviewedCount = await db.doctorAssignment.count({
      where: {
        doctorId: profileId,
        reviewStatus: { in: ["REVIEWED", "NEEDS_FOLLOW_UP", "ESCALATED", "APPROVED", "REJECTED"] },
      },
    });

    // High urgency reports assigned to this doctor
    const highUrgencyCount = await db.patientReport.count({
      where: {
        assignedDoctorId: profileId,
        status: { in: ["DOCTOR_ASSIGNED", "WAITING_REVIEW"] },
        aiAnalysisLogs: {
          some: {
            urgency: { in: ["HIGH", "CRITICAL"] },
          },
        },
      },
    });

    // Charts: Reports by Category (using AI analysis suggested category)
    const categoryGroups = await db.aIAnalysisLog.groupBy({
      by: ["suggestedCategory"],
      where: {
        report: {
          assignedDoctorId: profileId,
        },
      },
      _count: {
        reportId: true,
      },
    });

    const reportsByCategory = categoryGroups.map((g: any) => ({
      category: g.suggestedCategory,
      count: g._count.reportId,
    }));

    // Pending vs Reviewed
    const statusRatio = {
      pending: pendingReviewsCount,
      reviewed: reviewedCount,
    };

    // Weekly Assigned Reports
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const weeklyAssigned = await db.patientReport.count({
      where: {
        assignedDoctorId: profileId,
        uploadedAt: { gte: oneWeekAgo },
      },
    });

    const recentAssigned = await db.patientReport.findMany({
      where: {
        assignedDoctorId: profileId,
      },
      include: {
        patient: {
          include: {
            user: { select: { fullName: true } },
          },
        },
        aiAnalysisLogs: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { uploadedAt: "desc" },
      take: 5,
    });

    return {
      cards: {
        assignedReports: assignedReportsCount,
        pendingReviews: pendingReviewsCount,
        reviewedReports: reviewedCount,
        highUrgency: highUrgencyCount,
      },
      charts: {
        reportsByCategory,
        statusRatio,
        weeklyAssigned,
      },
      recentAssigned,
    };
  }

  /**
   * Get assigned reports with filtering and pagination.
   */
  async getAssignedReports(userId: string, filters: any = {}, page: number = 1, limit: number = 10) {
    const doctor = await db.doctorProfile.findUnique({
      where: { userId },
    });
    if (!doctor) throw new Error("Doctor profile not found.");

    const whereClause: any = {
      assignedDoctorId: doctor.id,
    };

    if (filters.status) {
      whereClause.status = filters.status;
    }

    if (filters.urgency) {
      whereClause.aiAnalysisLogs = {
        some: {
          urgency: filters.urgency,
        },
      };
    }

    if (filters.search) {
      whereClause.OR = [
        { patient: { user: { fullName: { contains: filters.search, mode: "insensitive" } } } },
        { symptoms: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const total = await db.patientReport.count({ where: whereClause });
    const reports = await db.patientReport.findMany({
      where: whereClause,
      include: {
        patient: {
          include: {
            user: { select: { fullName: true } },
          },
        },
        aiAnalysisLogs: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { uploadedAt: filters.sort === "oldest" ? "asc" : "desc" },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { reports, total, page, totalPages: Math.ceil(total / limit) };
  }

  /**
   * Get report details. Ensures doctor has access.
   */
  async getReportDetails(userId: string, reportId: string) {
    const doctor = await db.doctorProfile.findUnique({
      where: { userId },
    });
    if (!doctor) throw new Error("Doctor profile not found.");

    const report = await db.patientReport.findUnique({
      where: { id: reportId },
      include: {
        patient: {
          include: {
            user: { select: { fullName: true, email: true } },
          },
        },
        aiAnalysisLogs: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        assignments: {
          where: { doctorId: doctor.id },
          orderBy: { assignedAt: "desc" },
          take: 1,
        },
      },
    });

    if (!report) throw new Error("Report not found.");
    if (report.assignedDoctorId !== doctor.id) {
      const err = new Error("Forbidden: You do not have access to this report.");
      (err as any).status = 403;
      throw err;
    }

    return report;
  }

  /**
   * Mark report as reviewed.
   */
  async markReportAsReviewed(
    userId: string,
    reportId: string,
    outcome: "REVIEWED" | "NEEDS_FOLLOW_UP" | "ESCALATED",
    notes?: string
  ) {
    const doctor = await db.doctorProfile.findUnique({
      where: { userId },
    });
    if (!doctor) throw new Error("Doctor profile not found.");

    if ((outcome === "NEEDS_FOLLOW_UP" || outcome === "ESCALATED") && !notes) {
      throw new Error("Review notes are required for this outcome.");
    }

    const report = await db.patientReport.findUnique({
      where: { id: reportId, assignedDoctorId: doctor.id },
    });

    if (!report) {
      const err = new Error("Forbidden: You do not have access to this report.");
      (err as any).status = 403;
      throw err;
    }

    return db.$transaction(async (tx) => {
      // Find the latest assignment record
      const assignment = await tx.doctorAssignment.findFirst({
        where: { reportId, doctorId: doctor.id },
        orderBy: { assignedAt: "desc" },
      });

      if (assignment) {
        if (assignment.reviewStatus !== "PENDING" && assignment.reviewStatus !== "APPROVED" && assignment.reviewStatus !== "REJECTED") {
           // It's already reviewed
        }
        await tx.doctorAssignment.update({
          where: { id: assignment.id },
          data: {
            reviewStatus: outcome as any,
            reviewNotes: notes,
            reviewedAt: new Date(),
          },
        });
      }

      let newStatus: any = "COMPLETED";
      if (outcome === "ESCALATED") newStatus = "WAITING_FOR_ADMIN";

      const updatedReport = await tx.patientReport.update({
        where: { id: reportId },
        data: {
          status: newStatus,
        },
      });

      // Audit log entry for Doctor review (Assuming AuditLog takes adminId? We shouldn't use AuditLog if it's only for Admin)
      // Since AuditLog requires adminId, we'll skip adding AuditLog here as doctors are not admins.

      return updatedReport;
    });
  }
}

export const doctorService = new DoctorService();

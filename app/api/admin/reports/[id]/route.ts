import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { adminService } from "@/services/admin/admin.service";
import { auditService } from "@/services/audit/audit.service";
import { db } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Assert ADMIN role
    await requireRole(["ADMIN"]);

    const { id } = await params;
    const report = await adminService.getReportDetails(id);
    if (!report) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }
    return NextResponse.json({ report }, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to load report details." }, { status });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Assert ADMIN role
    const admin = await requireRole(["ADMIN"]);
    const { id: reportId } = await params;
    const body = await request.json();

    const report = await db.patientReport.findUnique({
      where: { id: reportId },
      include: { aiAnalysisLogs: { orderBy: { createdAt: "desc" }, take: 1 } },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    const updates: any = {};
    let action = "";
    let oldValue: any = null;
    let newValue: any = null;

    if (body.archived !== undefined) {
      updates.archived = body.archived;
      action = "ARCHIVE";
      oldValue = { archived: report.archived };
      newValue = { archived: body.archived };
    }

    if (body.transcript !== undefined) {
      updates.reportTranscript = body.transcript;
      updates.ocrStatus = "MANUAL";
      updates.ocrSource = "MANUAL";
      action = "EDIT_TRANSCRIPT";
      oldValue = { transcriptLength: report.reportTranscript?.length || 0 };
      newValue = { transcriptLength: body.transcript.length };
    }

    // Toggle Urgency Level
    if (body.urgency !== undefined) {
      action = "MARK_URGENT";
      const latestLog = report.aiAnalysisLogs[0] || null;
      if (latestLog) {
        oldValue = { urgency: latestLog.urgency };
        await db.aIAnalysisLog.update({
          where: { id: latestLog.id },
          data: { urgency: body.urgency },
        });
        newValue = { urgency: body.urgency };
      } else {
        // Create placeholder AIAnalysisLog
        const newLog = await db.aIAnalysisLog.create({
          data: {
            reportId,
            modelUsed: "manual-admin",
            source: "FALLBACK_RULE_ENGINE",
            suggestedCategory: "OTHER",
            confidence: 1.0,
            urgency: body.urgency,
            reason: "Manually set by Administrator",
            keywords: [],
            manualReviewRequired: true,
            rawResponse: {},
          },
        });
        oldValue = { urgency: null };
        newValue = { urgency: body.urgency, logId: newLog.id };
      }
    }

    // Execute database changes
    let updatedReport = report as any;
    if (Object.keys(updates).length > 0) {
      updatedReport = await db.patientReport.update({
        where: { id: reportId },
        data: updates,
      });
    }

    // Log Action to Audit log
    if (action) {
      await auditService.logAction({
        adminId: admin.id,
        adminName: admin.fullName,
        action,
        oldValue,
        newValue,
        affectedReportId: reportId,
        affectedPatientId: report.patientId,
      });
    }

    return NextResponse.json({ success: true, report: updatedReport }, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to update report." }, { status });
  }
}

export const dynamic = "force-dynamic";

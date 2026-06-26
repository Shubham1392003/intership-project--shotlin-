import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { adminService } from "@/services/admin/admin.service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Assert ADMIN role
    const admin = await requireRole(["ADMIN"]);
    const { id: reportId } = await params;
    const body = await request.json().catch(() => ({}));
    const deleteOld = body.deleteOldLogs === true;

    const result = await adminService.reanalyzeReport(
      reportId,
      deleteOld,
      admin.id,
      admin.fullName,
    );

    return NextResponse.json(
      {
        success: true,
        analysis: result.analysis,
        report: result.report,
        assignedDoctor: result.assignedDoctor,
      },
      { status: 200 },
    );
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to execute AI re-analysis." }, { status });
  }
}

export const dynamic = "force-dynamic";

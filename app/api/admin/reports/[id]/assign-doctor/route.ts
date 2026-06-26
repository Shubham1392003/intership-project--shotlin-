import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { adminService } from "@/services/admin/admin.service";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Assert ADMIN role
    const admin = await requireRole(["ADMIN"]);
    const { id: reportId } = await params;
    const body = await request.json();
    const { doctorId } = body;

    if (!doctorId) {
      return NextResponse.json({ error: "Required parameter 'doctorId' is missing." }, { status: 400 });
    }

    const result = await adminService.assignDoctorManually(
      reportId,
      doctorId,
      admin.id,
      admin.fullName,
    );

    return NextResponse.json(
      { success: true, report: result.report, assignment: result.assignment },
      { status: 200 },
    );
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 400;

    return NextResponse.json({ error: error.message || "Failed to update doctor assignment." }, { status });
  }
}

export const dynamic = "force-dynamic";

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

    const updatedReport = await adminService.reextractOCR(
      reportId,
      admin.id,
      admin.fullName,
    );

    return NextResponse.json(
      { success: true, report: updatedReport },
      { status: 200 },
    );
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to execute OCR re-extraction." }, { status });
  }
}

export const dynamic = "force-dynamic";

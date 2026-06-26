import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { adminService } from "@/services/admin/admin.service";
import { ReportStatus, DoctorCategory, UrgencyLevel } from "@/app/generated/prisma/client";

export async function GET(request: NextRequest) {
  try {
    // Assert ADMIN role
    await requireRole(["ADMIN"]);

    const { searchParams } = new URL(request.url);
    const status = (searchParams.get("status") as ReportStatus) || undefined;
    const category = (searchParams.get("category") as DoctorCategory) || undefined;
    const doctorId = searchParams.get("doctorId") || undefined;
    const urgency = (searchParams.get("urgency") as UrgencyLevel) || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const search = searchParams.get("search") || undefined;
    const showArchived = searchParams.get("showArchived") === "true";
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;

    const data = await adminService.getReports({
      status,
      category,
      doctorId,
      urgency,
      startDate,
      endDate,
      search,
      showArchived,
      page,
      limit,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to query reports list." }, { status });
  }
}

export const dynamic = "force-dynamic";

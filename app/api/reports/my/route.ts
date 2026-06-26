import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { ReportStatus, UserRole } from "@/app/generated/prisma/client";

export async function GET(request: Request) {
  try {
    // 1. Authenticate user session
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required." },
        { status: 401 },
      );
    }

    // 2. Authorize role: Must be a PATIENT
    if (user.role !== UserRole.PATIENT) {
      return NextResponse.json(
        { error: "Forbidden: Only patients can view their report dashboard." },
        { status: 403 },
      );
    }

    // 3. Extract query parameters from URL
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const statusParam = searchParams.get("status");
    const status =
      statusParam && Object.values(ReportStatus).includes(statusParam as ReportStatus)
        ? (statusParam as ReportStatus)
        : undefined;

    const pageParam = searchParams.get("page");
    const page = pageParam ? parseInt(pageParam, 10) : 1;

    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 10;

    // 4. Fetch records from service layer
    const result = await patientService.getPatientReports(user.id, {
      search,
      status,
      page,
      limit,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected database query error occurred.";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { UserRole } from "@/app/generated/prisma/client";
import { doctorService } from "@/services/doctor/doctor.service";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== UserRole.DOCTOR) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const urgency = searchParams.get("urgency") || undefined;
    const sort = searchParams.get("sort") || "newest";

    const filters = { search, status, urgency, sort };
    const result = await doctorService.getAssignedReports(user.id, filters, page, limit);

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error: any) {
    console.error("Doctor Reports API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch assigned reports." },
      { status: 500 }
    );
  }
}

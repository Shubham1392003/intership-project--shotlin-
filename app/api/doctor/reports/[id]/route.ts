import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { UserRole } from "@/app/generated/prisma/client";
import { doctorService } from "@/services/doctor/doctor.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== UserRole.DOCTOR) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { id } = await params;
    const report = await doctorService.getReportDetails(user.id, id);

    return NextResponse.json({ success: true, report }, { status: 200 });
  } catch (error: any) {
    console.error("Doctor Report Details API Error:", error);
    const status = error.status || 500;
    return NextResponse.json(
      { error: error.message || "Failed to fetch report details." },
      { status }
    );
  }
}

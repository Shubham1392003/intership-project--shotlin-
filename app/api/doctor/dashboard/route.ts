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

    const stats = await doctorService.getDoctorDashboardStats(user.id);
    return NextResponse.json({ success: true, stats }, { status: 200 });
  } catch (error: any) {
    console.error("Doctor Dashboard API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch dashboard data." },
      { status: 500 }
    );
  }
}

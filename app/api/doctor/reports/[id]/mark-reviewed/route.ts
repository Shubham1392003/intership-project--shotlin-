import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { UserRole } from "@/app/generated/prisma/client";
import { doctorService } from "@/services/doctor/doctor.service";
import { z } from "zod";

const markReviewedSchema = z.object({
  outcome: z.enum(["REVIEWED", "NEEDS_FOLLOW_UP", "ESCALATED"]),
  notes: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== UserRole.DOCTOR) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = markReviewedSchema.parse(body);

    const report = await doctorService.markReportAsReviewed(
      user.id,
      id,
      validatedData.outcome,
      validatedData.notes
    );

    return NextResponse.json({ success: true, report }, { status: 200 });
  } catch (error: any) {
    console.error("Doctor Mark Reviewed API Error:", error);
    const status = error.status || 500;
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data.", details: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: error.message || "Failed to mark report as reviewed." },
      { status }
    );
  }
}

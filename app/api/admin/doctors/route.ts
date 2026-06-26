import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { doctorService } from "@/services/doctor/doctor.service";
import { auditService } from "@/services/audit/audit.service";
import { z } from "zod";
import { DoctorCategory } from "@/app/generated/prisma/client";

const AddDoctorSchema = z.object({
  fullName: z.string().min(2, "Full Name must be at least 2 characters long"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  category: z.nativeEnum(DoctorCategory),
  specialization: z.string().min(2, "Specialization must be at least 2 characters long"),
  qualification: z.string().min(2, "Qualification must be at least 2 characters long"),
  hospitalName: z.string().min(2, "Hospital Name must be at least 2 characters long"),
  experienceYears: z.coerce.number().int().nonnegative("Experience years must be a positive number"),
  bio: z.string().optional(),
});

export async function GET() {
  try {
    // Assert ADMIN role
    await requireRole(["ADMIN"]);

    const doctors = await doctorService.getDoctorsList();
    return NextResponse.json({ doctors }, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to load doctors list." }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Assert ADMIN role
    const admin = await requireRole(["ADMIN"]);
    const body = await request.json();

    const parsed = AddDoctorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 },
      );
    }

    const { user, profile } = await doctorService.registerDoctor(parsed.data);

    // Save audit log
    await auditService.logAction({
      adminId: admin.id,
      adminName: admin.fullName,
      action: "CREATE_DOCTOR",
      newValue: { doctorId: profile.id, name: user.fullName, email: user.email, category: profile.category },
      affectedDoctorId: profile.id,
    });

    return NextResponse.json({ success: true, doctor: profile }, { status: 201 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : (error.status || 400);

    return NextResponse.json({ error: error.message || "Failed to create doctor account." }, { status });
  }
}

export const dynamic = "force-dynamic";

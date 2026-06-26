import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { doctorService } from "@/services/doctor/doctor.service";
import { auditService } from "@/services/audit/audit.service";
import { z } from "zod";
import { DoctorCategory, AvailabilityStatus } from "@/app/generated/prisma/client";

const EditDoctorSchema = z.object({
  fullName: z.string().min(2).optional(),
  category: z.nativeEnum(DoctorCategory).optional(),
  specialization: z.string().min(2).optional(),
  qualification: z.string().min(2).optional(),
  hospitalName: z.string().min(2).optional(),
  experienceYears: z.coerce.number().int().nonnegative().optional(),
  availabilityStatus: z.nativeEnum(AvailabilityStatus).optional(),
  bio: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Assert ADMIN role
    const admin = await requireRole(["ADMIN"]);
    const { id: doctorId } = await params;
    const body = await request.json();

    const parsed = EditDoctorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 },
      );
    }

    const previousDoctor = await doctorService.getDoctorDetails(doctorId);
    if (!previousDoctor) {
      return NextResponse.json({ error: "Doctor profile not found." }, { status: 404 });
    }

    const updatedProfile = await doctorService.updateDoctorProfile(doctorId, parsed.data);

    // Save audit log
    await auditService.logAction({
      adminId: admin.id,
      adminName: admin.fullName,
      action: "UPDATE_DOCTOR",
      oldValue: {
        name: previousDoctor.user.fullName,
        category: previousDoctor.category,
        availability: previousDoctor.availabilityStatus,
      },
      newValue: parsed.data,
      affectedDoctorId: doctorId,
    });

    return NextResponse.json({ success: true, doctor: updatedProfile }, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to update doctor profile." }, { status });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // Assert ADMIN role
    const admin = await requireRole(["ADMIN"]);
    const { id: doctorId } = await params;

    const previousDoctor = await doctorService.getDoctorDetails(doctorId);
    if (!previousDoctor) {
      return NextResponse.json({ error: "Doctor profile not found." }, { status: 404 });
    }

    await doctorService.removeDoctor(doctorId);

    // Save audit log
    await auditService.logAction({
      adminId: admin.id,
      adminName: admin.fullName,
      action: "DELETE_DOCTOR",
      oldValue: {
        name: previousDoctor.user.fullName,
        email: previousDoctor.user.email,
        category: previousDoctor.category,
      },
      affectedDoctorId: doctorId,
    });

    return NextResponse.json({ success: true, message: "Doctor account deleted successfully." }, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to delete doctor account." }, { status });
  }
}

export const dynamic = "force-dynamic";

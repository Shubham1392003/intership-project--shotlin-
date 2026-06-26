import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { UserRole, DoctorCategory, AvailabilityStatus } from "@/app/generated/prisma/client";
import { doctorService } from "@/services/doctor/doctor.service";
import { z } from "zod";

const profileUpdateSchema = z.object({
  fullName: z.string().optional(),
  availabilityStatus: z.nativeEnum(AvailabilityStatus).optional(),
  phone: z.string().optional(),
  bio: z.string().optional(),
  // Can add more fields if needed
});

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== UserRole.DOCTOR) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = profileUpdateSchema.parse(body);

    // Get doctor profile ID from user ID
    const { db } = await import("@/lib/db");
    const doctor = await db.doctorProfile.findUnique({
      where: { userId: user.id },
    });

    if (!doctor) {
      return NextResponse.json({ error: "Doctor profile not found." }, { status: 404 });
    }

    const updatedProfile = await doctorService.updateDoctorProfile(doctor.id, validatedData);

    return NextResponse.json({ success: true, profile: updatedProfile }, { status: 200 });
  } catch (error: any) {
    console.error("Doctor Profile Update API Error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data.", details: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: error.message || "Failed to update profile." },
      { status: 500 }
    );
  }
}

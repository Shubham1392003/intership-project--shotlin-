import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { UserRole, DoctorCategory, AvailabilityStatus } from "@/app/generated/prisma/client";

export async function GET() {
  try {
    // 1. Seed Admin
    const adminEmail = "admin@aurahealth.com";
    let adminUser = await db.user.findUnique({ where: { email: adminEmail } });
    if (!adminUser) {
      const adminPasswordHash = await bcrypt.hash("AdminPassword123!", 10);
      adminUser = await db.user.create({
        data: {
          fullName: "System Administrator",
          email: adminEmail,
          password: adminPasswordHash,
          role: UserRole.ADMIN,
        },
      });
    }

    // 2. Seed Doctor
    const doctorEmail = "sarah.jenkins@aurahealth.com";
    let doctorUser = await db.user.findUnique({ where: { email: doctorEmail } });
    if (!doctorUser) {
      const doctorPasswordHash = await bcrypt.hash("DoctorPassword123!", 10);
      doctorUser = await db.user.create({
        data: {
          fullName: "Dr. Sarah Jenkins",
          email: doctorEmail,
          password: doctorPasswordHash,
          role: UserRole.DOCTOR,
          doctorProfile: {
            create: {
              specialization: "Cardiology",
              category: DoctorCategory.CARDIOLOGIST,
              experienceYears: 12,
              availabilityStatus: AvailabilityStatus.AVAILABLE,
              qualification: "MD, FACC",
              hospitalName: "AuraHealth General Hospital",
              phone: "+1(555)019-2834",
              bio: "Dr. Sarah Jenkins is a board-certified cardiologist with over 12 years of experience specializing in cardiovascular health, clinical heart failures, and non-invasive imaging diagnostics.",
            },
          },
        },
      });
    }

    return NextResponse.json({
      message: "Seeding completed successfully!",
      admin: {
        email: adminEmail,
        password: "AdminPassword123!",
        role: "ADMIN",
      },
      doctor: {
        email: doctorEmail,
        password: "DoctorPassword123!",
        role: "DOCTOR",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
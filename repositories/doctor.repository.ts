import { db } from "@/lib/db";
import { Prisma, DoctorCategory, AvailabilityStatus } from "@/app/generated/prisma/client";

export class DoctorRepository {
  /**
   * Fetch all doctor profiles, including their user account details and the count of assigned reports.
   */
  async findAll() {
    return db.doctorProfile.findMany({
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
        _count: {
          select: {
            assignedReports: {
              where: {
                status: {
                  notIn: ["COMPLETED"],
                },
              },
            },
          },
        },
      },
      orderBy: {
        category: "asc",
      },
    });
  }

  /**
   * Find a doctor profile by its ID.
   */
  async findById(id: string) {
    return db.doctorProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Create a new doctor user account and profile in a transaction.
   */
  async createDoctor(
    userData: Prisma.UserCreateWithoutDoctorProfileInput,
    profileData: Omit<Prisma.DoctorProfileCreateWithoutUserInput, "userId">,
  ) {
    return db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: userData,
      });

      const profile = await tx.doctorProfile.create({
        data: {
          ...profileData,
          userId: user.id,
        },
      });

      return { user, profile };
    });
  }

  /**
   * Update doctor user full name and profile details in a transaction.
   */
  async updateDoctor(
    id: string,
    profileData: Prisma.DoctorProfileUpdateWithoutUserInput,
    fullName?: string,
  ) {
    return db.$transaction(async (tx) => {
      const profile = await tx.doctorProfile.update({
        where: { id },
        data: profileData,
      });

      if (fullName) {
        await tx.user.update({
          where: { id: profile.userId },
          data: { fullName },
        });
      }

      return profile;
    });
  }

  /**
   * Delete a doctor profile and their user account in a transaction.
   */
  async deleteDoctor(id: string) {
    const profile = await db.doctorProfile.findUnique({
      where: { id },
    });

    if (!profile) {
      throw new Error(`Doctor profile with ID ${id} not found.`);
    }

    return db.$transaction(async (tx) => {
      await tx.doctorProfile.delete({
        where: { id },
      });

      await tx.user.delete({
        where: { id: profile.userId },
      });

      return profile;
    });
  }
}

export const doctorRepository = new DoctorRepository();

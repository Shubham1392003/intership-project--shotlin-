import { db } from "@/lib/db";
import { PatientProfile, Prisma, User } from "@/app/generated/prisma/client";

export class PatientRepository {
  /**
   * Find a patient profile by userId.
   */
  async findByUserId(userId: string): Promise<PatientProfile | null> {
    return db.patientProfile.findFirst({
      where: { userId },
    });
  }

  /**
   * Find a patient profile by profile ID.
   */
  async findById(id: string): Promise<PatientProfile | null> {
    return db.patientProfile.findUnique({
      where: { id },
    });
  }

  /**
   * Performs an atomic database transaction to register a User and create their PatientProfile.
   */
  async createPatientWithProfile(
    userInput: Prisma.UserCreateInput,
    profileInput: Omit<Prisma.PatientProfileCreateWithoutUserInput, "user">,
  ): Promise<{ user: User; profile: PatientProfile }> {
    return db.$transaction(async (tx) => {
      // 1. Create the base User
      const user = await tx.user.create({
        data: userInput,
      });

      // 2. Create the associated PatientProfile
      const profile = await tx.patientProfile.create({
        data: {
          ...profileInput,
          user: { connect: { id: user.id } },
        },
      });

      return { user, profile };
    });
  }
}

export const patientRepository = new PatientRepository();

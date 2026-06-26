import { cookies } from "next/headers";
import { verifyJWT } from "./jwt";
import { db } from "@/lib/db";
import { User, PatientProfile, DoctorProfile } from "@/app/generated/prisma/client";

export type SessionUser = User & {
  patientProfiles: PatientProfile[];
  doctorProfile: DoctorProfile | null;
};

/**
 * Retrieves the currently authenticated user from the HTTP-only cookie session.
 * Automatically loads user profile details (Patient or Doctor).
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;

    const decoded = await verifyJWT(token);
    if (!decoded) return null;

    const user = await db.user.findUnique({
      where: { id: decoded.id },
      include: {
        patientProfiles: true,
        doctorProfile: true,
      },
    });

    return user as SessionUser | null;
  } catch (error) {
    console.error("Failed to get current user session:", error);
    return null;
  }
}

/**
 * Access control helper. Resolves the current user session and asserts their role.
 * Throws a TypeScript error if user lacks authorization.
 */
export async function requireRole(allowedRoles: string[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized: Authentication required");
  }

  if (!allowedRoles.includes(user.role)) {
    throw new Error("Forbidden: Access denied due to role mismatch");
  }

  return user;
}

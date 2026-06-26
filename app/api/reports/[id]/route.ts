import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { UserRole } from "@/app/generated/prisma/client";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    // 1. Authenticate user session
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required." },
        { status: 401 },
      );
    }

    // 2. Authorize role: Must be a PATIENT
    if (user.role !== UserRole.PATIENT) {
      return NextResponse.json(
        { error: "Forbidden: Access denied to other roles." },
        { status: 403 },
      );
    }

    // 3. Resolve dynamic route params asynchronously (Next.js 15 breaking change)
    const { id } = await params;

    // 4. Fetch details via service layer (enforces ownership checks internally)
    const report = await patientService.getReportDetails(user.id, id);

    return NextResponse.json({ report }, { status: 200 });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected details query error occurred.";
    const status =
      error && typeof error === "object" && "status" in error
        ? (error as { status: number }).status
        : 500;

    return NextResponse.json({ error: errorMessage }, { status });
  }
}
export const dynamic = "force-dynamic";

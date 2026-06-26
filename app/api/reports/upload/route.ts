import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { UploadReportSchema } from "@/lib/validations/patient";
import { UserRole } from "@/app/generated/prisma/client";

export async function POST(request: Request) {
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
        { error: "Forbidden: Only patients can upload medical reports." },
        { status: 403 },
      );
    }

    // 3. Parse FormData payload
    const formData = await request.formData();
    const symptoms = formData.get("symptoms");
    const file = formData.get("file");

    // 4. Validate input with Zod
    const validation = UploadReportSchema.safeParse({ symptoms, file });
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.format() },
        { status: 400 },
      );
    }

    // 5. Call service to process report ingestion
    const report = await patientService.uploadReport(
      user.id,
      validation.data.symptoms,
      validation.data.file as File,
    );

    return NextResponse.json({ message: "Report uploaded successfully.", report }, { status: 201 });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected upload error occurred.";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
export const dynamic = "force-dynamic";

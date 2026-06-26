import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import UploadReportForm from "./UploadReportForm";

export default async function UploadReportPage() {
  // 1. Resolve server session
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Load PatientProfile details for auto-fill data binding
  let profile;
  try {
    profile = await patientService.getPatientProfile(user.id);
  } catch (error) {
    console.error("Failed to load profile for report upload:", error);
    redirect("/login");
  }

  return <UploadReportForm user={user} profile={profile} />;
}
export const dynamic = "force-dynamic";

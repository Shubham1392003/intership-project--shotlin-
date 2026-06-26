import { db } from "@/lib/db";
import { ExtractedSymptoms } from "./gemini";

export interface MatchResult {
  doctorId: string;
  doctorName: string;
  specialty: string;
  score: number; // Score from 0 to 100 representing match quality
  reason: string;
}

/**
 * Core matching algorithm placeholder.
 * Fetches available doctors from the database who match the required specialty
 * and ranks them based on load, experience, or ratings.
 */
export async function findMatchingDoctors(
  extractedData: ExtractedSymptoms,
): Promise<MatchResult[]> {
  try {
    const { specialtyRequired, severity } = extractedData;

    // Log db availability and matching parameters to resolve unused variables
    console.log("Doctor matching engine database active:", !!db);
    console.log(`Calculating matches for specialty: ${specialtyRequired} (Severity: ${severity})`);

    // In execution, we would query the database:
    // const doctors = await db.doctor.findMany({
    //   where: {
    //     specialty: specialtyRequired,
    //     isAvailable: true,
    //   },
    // });

    // For now, return mock recommendations matching the specialty requirement
    return [
      {
        doctorId: "doc-1",
        doctorName: `Dr. Alice (Specialist in ${specialtyRequired})`,
        specialty: specialtyRequired,
        score: 95,
        reason: `Perfect match for required specialty: ${specialtyRequired}. Doctor is currently active with low workload.`,
      },
      {
        doctorId: "doc-2",
        doctorName: `Dr. Bob (Secondary Specialist)`,
        specialty: specialtyRequired,
        score: 82,
        reason: `Matches specialty: ${specialtyRequired}. Currently has medium workload.`,
      },
    ];
  } catch (error) {
    console.error("Doctor matching error:", error);
    throw new Error("Failed to calculate doctor-patient matching recommendations.");
  }
}

import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { db } from "@/lib/db";
import {
  AISource,
  DoctorCategory,
  ReportStatus,
  DoctorProfile,
  AIAnalysisLog,
  PatientReport,
  Prisma,
} from "@/app/generated/prisma/client";
import { classifierService, ClassificationResult } from "@/services/classifier/classifier.service";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export class AIService {
  /**
   * Run Gemini Flash text classification with structured JSON response config.
   * If Gemini fails for any reason (missing key, quota limits, timeout), it catches
   * the exception and executes a local keyword rule-based fallback bypass.
   */
  async callGemini(transcript: string): Promise<ClassificationResult> {
    if (!genAI) {
      throw new Error("Missing GEMINI_API_KEY environment configuration.");
    }

    const systemPrompt = `You are an AI routing assistant for a hospital.
Your task is ONLY to determine the most suitable doctor specialty from the supported list.

Supported specialties:
- General Physician
- Cardiologist
- Dermatologist
- Orthopedic
- Neurologist
- Gynecologist
- Pediatrician
- ENT Specialist
- Diabetologist

Safety Instructions:
1. Do NOT diagnose any diseases or conditions.
2. Do NOT recommend any medicines.
3. Do NOT provide or suggest treatment advice.
4. Keep the reason concise and focus only on the specialty relevance.

Return valid JSON matching this schema:
{
  "suggestedCategory": "Specialty Name",
  "confidence": 0.91,
  "urgency": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "reason": "Transcript mentions ECG findings...",
  "keywords": ["ECG", "Blood Pressure"],
  "manualReviewRequired": false
}`;

    const executeCall = async () => {
      // Use gemini-1.5-flash which is widely supported and highly reliable for structured outputs
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
              suggestedCategory: {
                type: SchemaType.STRING,
                description:
                  "Must be one of: General Physician, Cardiologist, Dermatologist, Orthopedic, Neurologist, Gynecologist, Pediatrician, ENT Specialist, Diabetologist",
              },
              confidence: {
                type: SchemaType.NUMBER,
                description: "Confidence rating score between 0.0 and 1.0",
              },
              urgency: {
                type: SchemaType.STRING,
                description: "Urgency level rating. Must be one of: LOW, MEDIUM, HIGH, CRITICAL",
              },
              reason: {
                type: SchemaType.STRING,
                description:
                  "Brief justification explaining why the specialty is selected based on keywords, avoiding diagnostics or prescriptions.",
              },
              keywords: {
                type: SchemaType.ARRAY,
                items: { type: SchemaType.STRING },
                description: "Clinical keyword tags extracted from the transcript",
              },
              manualReviewRequired: {
                type: SchemaType.BOOLEAN,
              },
            },
            required: [
              "suggestedCategory",
              "confidence",
              "urgency",
              "reason",
              "keywords",
              "manualReviewRequired",
            ],
          },
        },
      });

      const result = await model.generateContent({
        contents: [
          { role: "user", parts: [{ text: `Clinical transcript to route: "${transcript}"` }] },
        ],
        systemInstruction: systemPrompt,
      });

      const responseText = result.response.text();
      if (!responseText) {
        throw new Error("Empty response received from Gemini API.");
      }

      const parsed: ClassificationResult = JSON.parse(responseText);
      return parsed;
    };

    // Retry logic: try once, retry once upon failure
    try {
      return await executeCall();
    } catch (firstErr) {
      console.warn("First Gemini AI call failed, retrying once...", firstErr);
      try {
        return await executeCall();
      } catch (retryErr) {
        console.error("Gemini AI retry attempt failed:", retryErr);
        throw retryErr;
      }
    }
  }

  /**
   * Route transcript mapping to local keyword dictionary.
   */
  fallbackClassifier(transcript: string): ClassificationResult {
    return classifierService.classifyRuleBased(transcript);
  }

  /**
   * Query database for available doctor matching the category, and assign them.
   * If none found, updates status to WAITING_FOR_ADMIN.
   */
  async assignDoctor(reportId: string, suggestedCategory: string): Promise<DoctorProfile | null> {
    const dbCategory = this.mapStringToDoctorCategory(suggestedCategory);

    // Query DoctorProfile for available physician matching the specialty
    const availableDoctor = await db.doctorProfile.findFirst({
      where: {
        category: dbCategory,
        availabilityStatus: "AVAILABLE",
      },
      include: {
        user: {
          select: { fullName: true },
        },
      },
    });

    if (availableDoctor) {
      // 1. Assign doctor to report and set status to DOCTOR_ASSIGNED
      await db.patientReport.update({
        where: { id: reportId },
        data: {
          assignedDoctorId: availableDoctor.id,
          status: ReportStatus.DOCTOR_ASSIGNED,
        },
      });

      // 2. Create the DoctorAssignment record log
      await db.doctorAssignment.create({
        data: {
          reportId,
          doctorId: availableDoctor.id,
          assignedBy: "SYSTEM",
          reviewStatus: "PENDING",
        },
      });

      return availableDoctor;
    } else {
      // Transition to admin waiting queue if no physician matches
      await db.patientReport.update({
        where: { id: reportId },
        data: {
          status: ReportStatus.WAITING_FOR_ADMIN,
        },
      });

      return null;
    }
  }

  /**
   * Coordinate the complete AI analysis pipeline:
   * 1. Updates status to AI_ANALYZING.
   * 2. Runs Gemini (or falls back to keyword classifier).
   * 3. Writes the AIAnalysisLog entry.
   * 4. Allocates matching physician.
   */
  async analyzeTranscript(reportId: string): Promise<{
    analysis: AIAnalysisLog;
    report: PatientReport;
    assignedDoctor: DoctorProfile | null;
  }> {
    // 1. Set state to AI_ANALYZING
    await db.patientReport.update({
      where: { id: reportId },
      data: {
        status: ReportStatus.AI_ANALYZING,
      },
    });

    // 2. Load report transcript details
    const report = await db.patientReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new Error(`Report record with ID ${reportId} not found.`);
    }

    const transcript = report.reportTranscript || "";
    let result: ClassificationResult;
    let modelUsed = "gemini-1.5-flash";
    let source: AISource = AISource.GEMINI;

    // 3. Process classification with retry-fallback boundaries
    try {
      result = await this.callGemini(transcript);
    } catch (err) {
      console.warn("Gemini service failed. Activating local keyword fallback engine:", err);
      result = this.fallbackClassifier(transcript);
      modelUsed = "keyword-score-classifier";
      source = AISource.FALLBACK_RULE_ENGINE;
    }

    // 4. Save AIAnalysisLog
    const dbCategory = this.mapStringToDoctorCategory(result.suggestedCategory);
    const analysisLog = await db.aIAnalysisLog.create({
      data: {
        reportId,
        modelUsed,
        source,
        suggestedCategory: dbCategory,
        confidence: result.confidence,
        urgency: result.urgency,
        reason: result.reason,
        keywords: result.keywords,
        manualReviewRequired: result.manualReviewRequired,
        rawResponse: result as unknown as Prisma.InputJsonValue, // Saves full parsed configuration output
      },
    });

    // 5. Execute Doctor Assignment
    const assignedDoctor = await this.assignDoctor(reportId, result.suggestedCategory);

    // Load updated report with new values
    const updatedReport = await db.patientReport.findUnique({
      where: { id: reportId },
      include: {
        assignedDoctor: {
          include: {
            user: { select: { fullName: true } },
          },
        },
      },
    });

    return {
      analysis: analysisLog,
      report: updatedReport!,
      assignedDoctor,
    };
  }

  /**
   * Helper utility mapping string specialties to database DoctorCategory enums.
   */
  private mapStringToDoctorCategory(specialty: string): DoctorCategory {
    const norm = specialty.toUpperCase().trim().replace(/\s+/g, "_");
    if (norm === "ENT_SPECIALIST" || norm === "ENT" || norm === "ENT_SPECIALIST") {
      return DoctorCategory.ENT_SPECIALIST;
    }
    if (norm === "GYNECOLOGIST" || norm === "OBGYN") {
      return DoctorCategory.GYNECOLOGIST;
    }
    if (norm === "DIABETOLOGIST") {
      return DoctorCategory.DIABETOLOGIST;
    }
    if (norm === "CARDIOLOGIST") {
      return DoctorCategory.CARDIOLOGIST;
    }
    if (norm === "DERMATOLOGIST") {
      return DoctorCategory.DERMATOLOGIST;
    }
    if (norm === "ORTHOPEDIC") {
      return DoctorCategory.ORTHOPEDIC;
    }
    if (norm === "NEUROLOGIST") {
      return DoctorCategory.NEUROLOGIST;
    }
    if (norm === "PEDIATRICIAN") {
      return DoctorCategory.PEDIATRICIAN;
    }
    if (
      norm === "GENERAL_PHYSICIAN" ||
      norm === "GENERAL_MEDICINE" ||
      norm === "GENERAL" ||
      norm === "GENERALPHYSICIAN"
    ) {
      return DoctorCategory.GENERAL_PHYSICIAN;
    }
    return DoctorCategory.OTHER;
  }
}

export const aiService = new AIService();

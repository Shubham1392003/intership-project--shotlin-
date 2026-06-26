import { ExtractedSymptoms } from "./gemini";

// Standard dictionary of medical keywords mapped to specialties and severities
const SPECIALTY_KEYWORDS: Record<string, string[]> = {
  Cardiology: [
    "chest pain",
    "heart",
    "cardiac",
    "arrhythmia",
    "palpitations",
    "ekg",
    "hypertension",
  ],
  Neurology: [
    "seizure",
    "migraine",
    "headache",
    "numbness",
    "stroke",
    "paralysis",
    "tremor",
    "dizzy",
  ],
  Pediatrics: ["child", "infant", "toddler", "pediatric", "immunization", "measles", "chickenpox"],
  Dermatology: ["rash", "acne", "eczema", "skin", "mole", "itching", "lesion", "psoriasis"],
  Orthopedics: ["fracture", "bone", "joint", "sprain", "arthritis", "back pain", "scoliosis"],
};

const SEVERITY_KEYWORDS = {
  CRITICAL: [
    "unconscious",
    "cardiac arrest",
    "not breathing",
    "severe hemorrhage",
    "stroke",
    "anaphylaxis",
  ],
  HIGH: ["chest pain", "difficulty breathing", "high fever", "acute pain", "broken bone"],
  MEDIUM: ["moderate pain", "persistent cough", "vomiting", "mild fever", "dizziness"],
  LOW: ["minor scratch", "cough", "runny nose", "acne", "routine checkup"],
};

/**
 * A rule-based keyword matcher that serves as a fallback clinical text classifier.
 */
export function classifyTextFallback(clinicalText: string): ExtractedSymptoms {
  const textLower = clinicalText.toLowerCase();
  const symptoms: string[] = [];
  let specialtyRequired = "General Medicine";
  let severity: ExtractedSymptoms["severity"] = "LOW";

  // 1. Detect Specialty
  for (const [specialty, keywords] of Object.entries(SPECIALTY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (textLower.includes(keyword)) {
        specialtyRequired = specialty;
        if (!symptoms.includes(keyword)) {
          symptoms.push(keyword);
        }
        break;
      }
    }
  }

  // 2. Detect Severity
  let severityScore = 0; // 0=LOW, 1=MEDIUM, 2=HIGH, 3=CRITICAL
  for (const keyword of SEVERITY_KEYWORDS.CRITICAL) {
    if (textLower.includes(keyword)) {
      severityScore = 3;
      break;
    }
  }
  if (severityScore < 3) {
    for (const keyword of SEVERITY_KEYWORDS.HIGH) {
      if (textLower.includes(keyword)) {
        severityScore = 2;
        break;
      }
    }
  }
  if (severityScore < 2) {
    for (const keyword of SEVERITY_KEYWORDS.MEDIUM) {
      if (textLower.includes(keyword)) {
        severityScore = 1;
        break;
      }
    }
  }

  // Map score to label
  switch (severityScore) {
    case 3:
      severity = "CRITICAL";
      break;
    case 2:
      severity = "HIGH";
      break;
    case 1:
      severity = "MEDIUM";
      break;
    default:
      severity = "LOW";
  }

  // Add default symptom if none found
  if (symptoms.length === 0) {
    symptoms.push("general consultation");
  }

  return {
    symptoms,
    severity,
    specialtyRequired,
    notes: "Classified using Rule-Based Fallback Classifier.",
  };
}

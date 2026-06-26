export interface ClassificationResult {
  suggestedCategory: string; // "General Physician", "Cardiologist", etc.
  confidence: number;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  reason: string;
  keywords: string[];
  manualReviewRequired: boolean;
}

export class ClassifierService {
  /**
   * Rule-based clinical keyword classifier. Matches text tokens against a curated
   * dictionary of medical specialties, counting matches to select the best category.
   */
  classifyRuleBased(transcript: string): ClassificationResult {
    const text = transcript.toLowerCase();

    const keywordDicts: Record<string, string[]> = {
      Cardiologist: [
        "ecg",
        "ekg",
        "heart",
        "bp",
        "hypertension",
        "cardiac",
        "pulse",
        "chest pain",
        "arrhythmia",
        "palpitations",
        "tachycardia",
        "murmur",
        "shortness of breath",
        "angina",
        "coronary",
        "cholesterol",
        "ventricle",
        "cardiovascular",
      ],
      Dermatologist: [
        "rash",
        "skin",
        "acne",
        "itching",
        "itch",
        "allergy",
        "eczema",
        "psoriasis",
        "dermatitis",
        "hives",
        "lesion",
        "mole",
        "wart",
        "blister",
        "dry skin",
        "redness",
        "skin condition",
        "dermatology",
      ],
      Orthopedic: [
        "fracture",
        "bone",
        "joint",
        "knee",
        "back pain",
        "sprain",
        "strain",
        "arthritis",
        "ligament",
        "tendon",
        "dislocation",
        "spine",
        "osteoporosis",
        "shoulder",
        "muscle pain",
        "hip",
        "orthopedic",
      ],
      Neurologist: [
        "migraine",
        "seizure",
        "stroke",
        "numbness",
        "paralysis",
        "nerve",
        "brain",
        "tremor",
        "neuropathy",
        "concussion",
        "epilepsy",
        "reflex",
        "vertigo",
        "tingling",
        "cognitive",
        "memory",
      ],
      Gynecologist: [
        "pregnancy",
        "menstruation",
        "uterus",
        "vaginal",
        "ovary",
        "period",
        "cramps",
        "pelvic",
        "gynaecology",
        "prenatal",
        "postnatal",
        "fibroids",
        "cervix",
        "pregnancy test",
        "obgyn",
        "obstetric",
        "gynecologist",
      ],
      Pediatrician: [
        "child",
        "infant",
        "pediatric",
        "baby",
        "toddler",
        "newborn",
        "vaccination",
        "pediatrician",
        "developmental",
        "colic",
        "teething",
        "childhood",
        "pediatric care",
      ],
      "ENT Specialist": [
        "ear",
        "nose",
        "throat",
        "sinus",
        "hearing",
        "tonsils",
        "tinnitus",
        "otitis",
        "laryngitis",
        "vertigo",
        "voice",
        "congestion",
        "nasal",
        "septum",
        "earache",
        "deafness",
        "ent",
      ],
      Diabetologist: [
        "diabetes",
        "insulin",
        "blood sugar",
        "glucose",
        "hyperglycemia",
        "hypoglycemia",
        "diabetic",
        "metformin",
        "hba1c",
        "polydipsia",
        "polyuria",
        "diabetic neuropathy",
        "glycosuria",
      ],
      "General Physician": [
        "fever",
        "cold",
        "cough",
        "weakness",
        "headache",
        "flu",
        "infection",
        "throat",
        "fatigue",
        "chills",
        "body ache",
        "nausea",
        "vomiting",
        "dizziness",
        "viral",
        "stomach",
        "diarrhea",
        "congestion",
      ],
    };

    const scores: Record<string, number> = {};
    const matchedKeywords: Record<string, string[]> = {};

    for (const [specialty, keywords] of Object.entries(keywordDicts)) {
      scores[specialty] = 0;
      matchedKeywords[specialty] = [];
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          scores[specialty]++;
          matchedKeywords[specialty].push(keyword);
        }
      }
    }

    // Find specialty category with highest score matches
    let bestCategory = "General Physician";
    let maxScore = 0;

    for (const [specialty, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        bestCategory = specialty;
      }
    }

    // Urgency rules
    const criticalWords = [
      "chest pain",
      "stroke",
      "paralysis",
      "fracture",
      "seizure",
      "unconscious",
      "bleeding",
      "severe",
      "critical",
      "angina",
      "difficulty breathing",
      "dyspnea",
    ];
    let urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";

    const foundCritical = criticalWords.filter((word) => text.includes(word));
    if (foundCritical.length > 0) {
      const isCritical =
        foundCritical.includes("chest pain") ||
        foundCritical.includes("stroke") ||
        foundCritical.includes("paralysis");
      urgency = isCritical ? "CRITICAL" : "HIGH";
    } else if (maxScore > 3) {
      urgency = "MEDIUM";
    }

    // Calculate confidence based on keyword match score
    const confidence = maxScore === 0 ? 0.5 : Math.min(0.5 + maxScore * 0.05, 0.85);
    const keywordsUsed = matchedKeywords[bestCategory] || [];

    return {
      suggestedCategory: bestCategory,
      confidence,
      urgency,
      reason:
        maxScore > 0
          ? `Rule-based classifier matched ${bestCategory} specialty keywords: ${keywordsUsed.slice(0, 3).join(", ")}.`
          : "Rule-based classifier default fallback triggered due to zero keyword matches.",
      keywords: keywordsUsed.map((k) => k.charAt(0).toUpperCase() + k.slice(1)),
      manualReviewRequired: true,
    };
  }
}

export const classifierService = new ClassifierService();

import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

// Initialize the Google Generative AI client
export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export interface ExtractedSymptoms {
  symptoms: string[];
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  specialtyRequired: string;
  notes: string;
}

/**
 * Uses Gemini Flash API to extract symptoms and structured health data from clinical text.
 */
export async function extractSymptomsFromText(clinicalText: string): Promise<ExtractedSymptoms> {
  if (!genAI) {
    throw new Error("Gemini API client is not configured. Missing GEMINI_API_KEY.");
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Placeholder prompting logic
    const prompt = `Analyze the following patient clinical text and extract:
1. Primary symptoms (list)
2. Severity classification (LOW, MEDIUM, HIGH, CRITICAL)
3. Recommended medical specialty required (e.g., Cardiology, Neurology, Pediatrics)
4. Key clinical notes summary

Clinical text:
"${clinicalText}"`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();

    // Placeholder parser logic (Zod validation would be used here in implementation)
    return {
      symptoms: ["Extracted symptom placeholder"],
      severity: "MEDIUM",
      specialtyRequired: "General Medicine",
      notes: "Extracted summary from Gemini response: " + responseText.substring(0, 100) + "...",
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to extract medical data using Gemini API.");
  }
}

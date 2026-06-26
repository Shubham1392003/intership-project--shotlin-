import { useState } from "react";
import { MatchResult } from "@/services/doctorAssignment";

export interface AssignmentState {
  isUploading: boolean;
  isProcessingOCR: boolean;
  isMatching: boolean;
  error: string | null;
  extractedText: string | null;
  suggestions: MatchResult[];
}

/**
 * Custom hook to handle medical record ingestion, OCR processing,
 * and AI doctor assignment recommendations flow.
 */
export function useDoctorAssignment() {
  const [state, setState] = useState<AssignmentState>({
    isUploading: false,
    isProcessingOCR: false,
    isMatching: false,
    error: null,
    extractedText: null,
    suggestions: [],
  });

  const processMedicalRecord = async (file: File) => {
    setState((prev) => ({
      ...prev,
      isUploading: true,
      error: null,
    }));

    try {
      console.log("Processing document:", file.name);
      // 1. Simulate Uploading
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setState((prev) => ({ ...prev, isUploading: false, isProcessingOCR: true }));

      // 2. Simulate OCR & AI Processing
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const mockExtractedText =
        "Patient complains of sharp chest pain shooting to the left arm, accompanied by dyspnea.";
      setState((prev) => ({
        ...prev,
        isProcessingOCR: false,
        isMatching: true,
        extractedText: mockExtractedText,
      }));

      // 3. Simulate Doctor Matching Engine
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const mockSuggestions: MatchResult[] = [
        {
          doctorId: "doc-1",
          doctorName: "Dr. Alice (Cardiology Specialist)",
          specialty: "Cardiology",
          score: 98,
          reason:
            "Patient reports chest pain and dyspnea. Match score based on Cardiology specialty alignment.",
        },
      ];

      setState((prev) => ({
        ...prev,
        isMatching: false,
        suggestions: mockSuggestions,
      }));
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "An unexpected error occurred during processing.";
      setState({
        isUploading: false,
        isProcessingOCR: false,
        isMatching: false,
        error: errorMessage,
        extractedText: null,
        suggestions: [],
      });
    }
  };

  const resetState = () => {
    setState({
      isUploading: false,
      isProcessingOCR: false,
      isMatching: false,
      error: null,
      extractedText: null,
      suggestions: [],
    });
  };

  return {
    ...state,
    processMedicalRecord,
    resetState,
  };
}

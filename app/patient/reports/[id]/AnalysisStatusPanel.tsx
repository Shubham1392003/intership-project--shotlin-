"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import GlassBadge from "@/components/glass/GlassBadge";
import { Activity, ShieldAlert, CheckCircle2, User, HelpCircle, Tags, Compass } from "lucide-react";

type ReportStatus =
  | "UPLOADED"
  | "PENDING"
  | "OCR_COMPLETED"
  | "AI_ANALYZING"
  | "DOCTOR_ASSIGNED"
  | "WAITING_FOR_ADMIN"
  | "WAITING_REVIEW"
  | "COMPLETED";

type OCRStatus = "UPLOADING" | "OCR_PROCESSING" | "OCR_COMPLETED" | "MANUAL" | "FAILED";

type AISource = "GEMINI" | "FALLBACK_RULE_ENGINE";

type UrgencyLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

type DoctorCategory =
  | "GENERAL_PHYSICIAN"
  | "CARDIOLOGIST"
  | "NEUROLOGIST"
  | "PEDIATRICIAN"
  | "DERMATOLOGIST"
  | "ORTHOPEDIC"
  | "GYNECOLOGIST"
  | "ENT_SPECIALIST"
  | "DIABETOLOGIST"
  | "OTHER";

interface DoctorWithUser {
  id: string;
  specialization: string;
  category: DoctorCategory;
  qualification: string;
  hospitalName: string;
  experienceYears: number;
  user: {
    fullName: string;
  };
}

interface AIAnalysisLog {
  id: string;
  modelUsed: string;
  source: AISource;
  suggestedCategory: DoctorCategory;
  confidence: number;
  urgency: UrgencyLevel;
  reason: string;
  keywords: unknown; // Json type
  manualReviewRequired: boolean;
  createdAt: Date;
}

interface AnalysisStatusPanelProps {
  reportId: string;
  initialStatus: ReportStatus;
  initialOcrStatus: OCRStatus;
  initialAiLog: AIAnalysisLog | null;
  initialDoctor: DoctorWithUser | null;
}

const sourceLabels: Record<AISource, string> = {
  GEMINI: "Gemini Flash AI",
  FALLBACK_RULE_ENGINE: "Fallback Rule Classifier",
};

const categoryLabels: Record<DoctorCategory, string> = {
  GENERAL_PHYSICIAN: "General Physician",
  CARDIOLOGIST: "Cardiologist",
  NEUROLOGIST: "Neurologist",
  PEDIATRICIAN: "Pediatrician",
  DERMATOLOGIST: "Dermatologist",
  ORTHOPEDIC: "Orthopedic",
  GYNECOLOGIST: "Gynecologist",
  ENT_SPECIALIST: "ENT Specialist",
  DIABETOLOGIST: "Diabetologist",
  OTHER: "Other specialty",
};

export default function AnalysisStatusPanel({
  reportId,
  initialStatus,
  initialOcrStatus,
  initialAiLog,
  initialDoctor,
}: AnalysisStatusPanelProps) {
  const router = useRouter();

  const [status, setStatus] = useState<ReportStatus>(initialStatus);
  const [ocrStatus, setOcrStatus] = useState<OCRStatus>(initialOcrStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync props to state on parent re-renders
  const [prevInitialStatus, setPrevInitialStatus] = useState<ReportStatus>(initialStatus);
  if (initialStatus !== prevInitialStatus) {
    setPrevInitialStatus(initialStatus);
    setStatus(initialStatus);
  }

  const [prevInitialOcrStatus, setPrevInitialOcrStatus] = useState<OCRStatus>(initialOcrStatus);
  if (initialOcrStatus !== prevInitialOcrStatus) {
    setPrevInitialOcrStatus(initialOcrStatus);
    setOcrStatus(initialOcrStatus);
  }

  // Polling mechanism specifically when report status is AI_ANALYZING
  useEffect(() => {
    if (status !== "AI_ANALYZING") return;

    const intervalId = setInterval(async () => {
      try {
        const response = await fetch(`/api/reports/${reportId}`);
        if (!response.ok) return;

        const data = await response.json();
        if (data.report) {
          const newStatus = data.report.status;
          if (newStatus !== status) {
            setStatus(newStatus);
            if (newStatus !== "AI_ANALYZING") {
              clearInterval(intervalId);
              router.refresh();
            }
          }
        }
      } catch (err) {
        console.error("Failed to poll report analysis status:", err);
      }
    }, 2500);

    return () => clearInterval(intervalId);
  }, [status, reportId, router]);

  const handleTriggerAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/reports/${reportId}/analyze`, {
        method: "POST",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to trigger AI Analysis pipeline.");
      }

      setStatus("AI_ANALYZING");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Determine timeline indicator properties
  const isOcrComplete = ocrStatus === "OCR_COMPLETED" || ocrStatus === "MANUAL";
  const isAiAnalyzed =
    !!initialAiLog ||
    status === "DOCTOR_ASSIGNED" ||
    status === "WAITING_FOR_ADMIN" ||
    status === "WAITING_REVIEW" ||
    status === "COMPLETED";

  const isDoctorAssigned =
    status === "DOCTOR_ASSIGNED" ||
    status === "WAITING_REVIEW" ||
    status === "COMPLETED" ||
    !!initialDoctor;

  const isReviewed = status === "COMPLETED";
  const isWaitingReview = status === "WAITING_REVIEW";

  const keywordsList =
    initialAiLog && Array.isArray(initialAiLog.keywords) ? (initialAiLog.keywords as string[]) : [];

  const getUrgencyBadge = (level: UrgencyLevel) => {
    switch (level) {
      case "LOW":
        return <GlassBadge variant="success">Low Urgency</GlassBadge>;
      case "MEDIUM":
        return <GlassBadge variant="warning">Medium Urgency</GlassBadge>;
      case "HIGH":
        return <GlassBadge variant="danger">High Urgency</GlassBadge>;
      case "CRITICAL":
        return <GlassBadge variant="danger" className="animate-pulse">Critical Urgency</GlassBadge>;
      default:
        return <GlassBadge variant="neutral">{level}</GlassBadge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Timeline Ingestion Audit */}
      <GlassCard className="p-6 space-y-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">
          Ingestion Audit Timeline
        </h2>
        <div className="relative border-l border-white/5 pl-6 ml-3 space-y-6 text-sm font-medium">
          {/* Step 1: Uploaded */}
          <div className="relative">
            <span className="absolute -left-[31px] w-4 h-4 rounded-full border border-blue-500 bg-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.3)]" />
            <p className="text-xs uppercase tracking-wider font-semibold text-blue-400">
              1. Document Uploaded
            </p>
            <p className="text-xs text-gray-500 mt-0.5 font-light">Success. Records saved in DB.</p>
          </div>

          {/* Step 2: OCR Ingestion */}
          <div className="relative">
            <span
              className={`absolute -left-[31px] w-4 h-4 rounded-full border ${
                isOcrComplete
                  ? "bg-blue-500/20 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                  : ocrStatus === "FAILED"
                    ? "bg-red-500/20 border-red-500"
                    : ocrStatus === "OCR_PROCESSING" || ocrStatus === "UPLOADING"
                      ? "bg-amber-500/20 border-amber-500 animate-pulse"
                      : "bg-black border-white/10"
              }`}
            />
            <p
              className={`text-xs uppercase tracking-wider font-semibold ${
                isOcrComplete
                  ? "text-blue-400"
                  : ocrStatus === "FAILED"
                    ? "text-red-400"
                    : ocrStatus === "OCR_PROCESSING" || ocrStatus === "UPLOADING"
                      ? "text-amber-400"
                      : "text-gray-500"
              }`}
            >
              2. OCR Ingestion{" "}
              {isOcrComplete
                ? "Completed"
                : ocrStatus === "FAILED"
                  ? "Failed"
                  : ocrStatus === "OCR_PROCESSING" || ocrStatus === "UPLOADING"
                    ? "Processing"
                    : "Pending"}
            </p>
            <p className="text-xs text-gray-550 mt-0.5 font-light">
              {isOcrComplete
                ? ocrStatus === "MANUAL"
                  ? "Manual transcript submitted."
                  : "Text parsed successfully."
                : ocrStatus === "FAILED"
                  ? "Transcription failed. Manual input required."
                  : ocrStatus === "OCR_PROCESSING" || ocrStatus === "UPLOADING"
                    ? "Extracting document clinical text..."
                    : "Awaiting file upload ingestion."}
            </p>
          </div>

          {/* Step 3: Clinical AI Evaluation */}
          <div className="relative">
            <span
              className={`absolute -left-[31px] w-4 h-4 rounded-full border ${
                isAiAnalyzed
                  ? "bg-blue-500/20 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                  : status === "AI_ANALYZING"
                    ? "bg-amber-500/20 border-amber-500 animate-pulse"
                    : "bg-black border-white/10"
              }`}
            />
            <p
              className={`text-xs uppercase tracking-wider font-semibold ${
                isAiAnalyzed
                  ? "text-blue-400"
                  : status === "AI_ANALYZING"
                    ? "text-amber-400"
                    : "text-gray-500"
              }`}
            >
              3. Clinical AI Evaluated
            </p>
            <p className="text-xs text-gray-550 mt-0.5 font-light">
              {isAiAnalyzed
                ? "Specialties & urgency levels mapped."
                : status === "AI_ANALYZING"
                  ? "Running AI routing classifiers..."
                  : "Awaiting text transcription."}
            </p>
          </div>

          {/* Step 4: Physician Assigned */}
          <div className="relative">
            <span
              className={`absolute -left-[31px] w-4 h-4 rounded-full border ${
                isDoctorAssigned
                  ? "bg-blue-500/20 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                  : status === "WAITING_FOR_ADMIN"
                    ? "bg-amber-500/20 border-amber-500 animate-pulse"
                    : "bg-black border-white/10"
              }`}
            />
            <p
              className={`text-xs uppercase tracking-wider font-semibold ${
                isDoctorAssigned
                  ? "text-blue-400"
                  : status === "WAITING_FOR_ADMIN"
                    ? "text-amber-400"
                    : "text-gray-500"
              }`}
            >
              4. Physician Assigned
            </p>
            <p className="text-xs text-gray-550 mt-0.5 font-light">
              {isDoctorAssigned
                ? `Allocated: ${initialDoctor?.user.fullName || "Specialist Physician"}`
                : status === "WAITING_FOR_ADMIN"
                  ? "No matching doctor available. Routing to Admin."
                  : "Awaiting routing completion."}
            </p>
          </div>

          {/* Step 5: Clinical Review */}
          <div className="relative">
            <span
              className={`absolute -left-[31px] w-4 h-4 rounded-full border ${
                isReviewed
                  ? "bg-blue-500/20 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                  : isWaitingReview
                    ? "bg-amber-500/20 border-amber-500 animate-pulse"
                    : "bg-black border-white/10"
              }`}
            />
            <p
              className={`text-xs uppercase tracking-wider font-semibold ${
                isReviewed ? "text-blue-400" : isWaitingReview ? "text-amber-400" : "text-gray-500"
              }`}
            >
              5. Clinical Review Released
            </p>
            <p className="text-xs text-gray-550 mt-0.5 font-light">
              {isReviewed
                ? "Diagnostic review & report released."
                : isWaitingReview
                  ? "Physician is evaluating details."
                  : "Awaiting doctor assignment."}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* 2. Loading State, Manual Trigger, or AI Analysis Results Card */}
      {status === "AI_ANALYZING" ? (
        <GlassCard className="p-6 text-center space-y-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-blue-500/5 opacity-45 animate-pulse" />
          <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center justify-center mx-auto relative animate-spin">
            <span className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full" />
            <span className="absolute w-full h-full rounded-full border border-blue-500/15 animate-ping opacity-60" />
          </div>
          <div className="space-y-1 relative z-10">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Running Clinical AI Analysis
            </h3>
            <p className="text-xs text-gray-450 max-w-xs mx-auto leading-relaxed font-light">
              Evaluating medical transcript parameters and mapping hospital specialist departments.
            </p>
          </div>
        </GlassCard>
      ) : status === "PENDING" && isOcrComplete && !initialAiLog ? (
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400">
              <Activity className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">Clinical AI Evaluation Pending</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                The report transcript is ready. Run the AI router to map the clinical category and assign a physician.
              </p>
            </div>
          </div>
          {error && <p className="text-xs text-red-400 font-semibold">{error}</p>}
          <GlassButton
            onClick={handleTriggerAnalysis}
            disabled={loading}
            variant="primary"
            className="w-full h-11 text-xs uppercase tracking-wider font-semibold"
          >
            {loading ? "Running AI Router..." : "Run Clinical AI Analysis"}
          </GlassButton>
        </GlassCard>
      ) : initialAiLog ? (
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">
            Clinical AI Analysis
          </h2>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-gray-500 uppercase tracking-wider text-[10px] font-semibold">Suggested Specialty</p>
              <p className="text-sm text-gray-200 font-semibold mt-1">
                {categoryLabels[initialAiLog.suggestedCategory] || initialAiLog.suggestedCategory}
              </p>
            </div>
            <div>
              <p className="text-gray-500 uppercase tracking-wider text-[10px] font-semibold">Urgency Rating</p>
              <div className="mt-1">
                {getUrgencyBadge(initialAiLog.urgency)}
              </div>
            </div>
            <div>
              <p className="text-gray-500 uppercase tracking-wider text-[10px] font-semibold">AI Classifier Source</p>
              <p className="text-sm text-gray-300 font-semibold mt-1">
                {sourceLabels[initialAiLog.source] || initialAiLog.source}
              </p>
            </div>
            <div>
              <p className="text-gray-500 uppercase tracking-wider text-[10px] font-semibold">Analysis Confidence</p>
              <p className="text-sm text-blue-400 font-semibold mt-1">
                {(initialAiLog.confidence * 100).toFixed(0)}%
              </p>
            </div>
          </div>

          {keywordsList.length > 0 && (
            <div className="border-t border-white/5 pt-3.5 space-y-2">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold flex items-center gap-1.5 select-none">
                <Tags className="w-3.5 h-3.5" /> Clinical Keyword Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {keywordsList.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-white/5 border border-white/5 text-gray-400 text-[10px] font-medium rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-white/5 pt-3.5 space-y-1">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold flex items-center gap-1.5 select-none">
              <Compass className="w-3.5 h-3.5" /> AI Match Reasoning
            </p>
            <p className="text-xs text-gray-300 leading-relaxed font-light">
              {initialAiLog.reason}
            </p>
          </div>
        </GlassCard>
      ) : null}

      {/* 3. Assigned Doctor Card or Admin Routing Status */}
      {isDoctorAssigned && initialDoctor ? (
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">
            Assigned Physician
          </h2>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/25 rounded-full flex items-center justify-center text-blue-400 font-semibold text-sm select-none">
              Dr
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">{initialDoctor.user.fullName}</h3>
              <p className="text-xs text-gray-450 font-medium">{initialDoctor.specialization}</p>
            </div>
          </div>
          <div className="border-t border-white/5 pt-3.5 text-xs space-y-2">
            <p className="text-gray-500 font-medium">
              Hospital Center:{" "}
              <span className="text-gray-300 font-light">{initialDoctor.hospitalName}</span>
            </p>
            <p className="text-gray-500 font-medium">
              Qualification:{" "}
              <span className="text-gray-300 font-light">{initialDoctor.qualification}</span>
            </p>
            <p className="text-gray-500 font-medium">
              Clinical Experience:{" "}
              <span className="text-gray-300 font-light">
                {initialDoctor.experienceYears} years
              </span>
            </p>
          </div>
        </GlassCard>
      ) : status === "WAITING_FOR_ADMIN" ? (
        <GlassCard className="p-6 space-y-3.5 border-amber-500/15">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-500/10 border border-amber-500/25 rounded-lg text-amber-400 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Admin Queue Active</h2>
              <p className="text-xs text-gray-450 leading-relaxed mt-1 font-light">
                No physician in this specialty is currently available. The system has routed this case to hospital administration for manual assignment.
              </p>
            </div>
          </div>
        </GlassCard>
      ) : (
        status !== "AI_ANALYZING" &&
        status !== "PENDING" && (
          <GlassCard className="p-6 text-center text-gray-500 italic text-xs font-light">
            Physician assignment pending AI validation check.
          </GlassCard>
        )
      )}
    </div>
  );
}

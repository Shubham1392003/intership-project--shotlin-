"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassTextarea } from "@/components/glass/GlassInput";
import GlassBadge from "@/components/glass/GlassBadge";
import { Copy, Check, Download, Edit3, AlertCircle } from "lucide-react";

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

interface TranscriptViewerProps {
  reportId: string;
  initialTranscript: string;
  initialOcrStatus: OCRStatus;
  initialReportStatus: ReportStatus;
  hasAiAnalysis: boolean;
}

export default function TranscriptViewer({
  reportId,
  initialTranscript,
  initialOcrStatus,
  initialReportStatus,
  hasAiAnalysis,
}: TranscriptViewerProps) {
  const router = useRouter();

  const [ocrStatus, setOcrStatus] = useState<OCRStatus>(initialOcrStatus);
  const [reportStatus, setReportStatus] = useState<ReportStatus>(initialReportStatus);
  const [transcript, setTranscript] = useState(initialTranscript);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(initialTranscript);
  const [manualText, setManualText] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync props to state on parent re-renders
  const [prevInitialOcrStatus, setPrevInitialOcrStatus] = useState<OCRStatus>(initialOcrStatus);
  if (initialOcrStatus !== prevInitialOcrStatus) {
    setPrevInitialOcrStatus(initialOcrStatus);
    setOcrStatus(initialOcrStatus);
  }

  const [prevInitialReportStatus, setPrevInitialReportStatus] =
    useState<ReportStatus>(initialReportStatus);
  if (initialReportStatus !== prevInitialReportStatus) {
    setPrevInitialReportStatus(initialReportStatus);
    setReportStatus(initialReportStatus);
  }

  // Polling utility: check status automatically if UPLOADING, PROCESSING, or AI_ANALYZING
  useEffect(() => {
    const isProcessing =
      ocrStatus === "UPLOADING" ||
      ocrStatus === "OCR_PROCESSING" ||
      reportStatus === "AI_ANALYZING";

    if (!isProcessing) return;

    const intervalId = setInterval(async () => {
      try {
        const response = await fetch(`/api/reports/${reportId}`);
        if (!response.ok) return;

        const data = await response.json();
        if (data.report) {
          const newOcrStatus = data.report.ocrStatus;
          const newReportStatus = data.report.status;
          const text = data.report.reportTranscript;

          let hasChanges = false;

          if (newOcrStatus !== ocrStatus) {
            setOcrStatus(newOcrStatus);
            setTranscript(text);
            setEditText(text);
            hasChanges = true;
          }

          if (newReportStatus !== reportStatus) {
            setReportStatus(newReportStatus);
            hasChanges = true;
          }

          if (hasChanges) {
            const stillProcessing =
              newOcrStatus === "UPLOADING" ||
              newOcrStatus === "OCR_PROCESSING" ||
              newReportStatus === "AI_ANALYZING";

            if (!stillProcessing) {
              clearInterval(intervalId);
              router.refresh();
            }
          }
        }
      } catch (err) {
        console.error("Polled report details failed:", err);
      }
    }, 2500);

    return () => clearInterval(intervalId);
  }, [ocrStatus, reportStatus, reportId, router]);

  // Action: Copy transcript to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy transcript text:", err);
    }
  };

  // Action: Download transcript as txt file
  const handleDownload = () => {
    try {
      const element = document.createElement("a");
      const file = new Blob([transcript], { type: "text/plain;charset=utf-8" });
      element.href = URL.createObjectURL(file);
      element.download = `report-transcript-${reportId.slice(0, 8)}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (err) {
      console.error("Failed to download transcript:", err);
    }
  };

  // Action: Save edited or manual transcript
  const handleSaveTranscript = async (textToSave: string) => {
    if (textToSave.replace(/\s+/g, "").length < 20) {
      setError("Transcript must contain at least 20 characters.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/reports/${reportId}/transcript`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: textToSave }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update transcript.");
      }

      setTranscript(textToSave);
      setOcrStatus("MANUAL");
      setIsEditing(false);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  // State A: OCR Ingestion is Running
  if (ocrStatus === "UPLOADING" || ocrStatus === "OCR_PROCESSING") {
    return (
      <GlassCard className="p-8 text-center space-y-6">
        <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/25 rounded-full flex items-center justify-center mx-auto relative">
          <span className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <span className="absolute w-full h-full rounded-full border border-blue-500/15 animate-ping opacity-75" />
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-semibold text-white tracking-wide">
            {ocrStatus === "UPLOADING"
              ? "Uploading Attachment..."
              : "Extracting Medical Transcript..."}
          </h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed font-light">
            Our machine learning engine is parsing your clinical documents and structure. This will complete shortly.
          </p>
        </div>

        {/* Pulse Progress Bar */}
        <div className="max-w-md mx-auto">
          <div className="w-full bg-black/60 rounded-full h-1.5 overflow-hidden border border-white/5">
            <div
              className="bg-blue-500 h-full rounded-full animate-pulse transition-all duration-500"
              style={{ width: ocrStatus === "UPLOADING" ? "35%" : "70%" }}
            />
          </div>
          <div className="flex justify-between items-center text-[9px] text-gray-500 font-semibold uppercase tracking-wider mt-2.5 px-0.5">
            <span>Uploaded</span>
            <span className="text-blue-400">Processing OCR</span>
            <span>Complete</span>
          </div>
        </div>
      </GlassCard>
    );
  }

  // State B: OCR Failed - Render Manual Entry Form
  if (ocrStatus === "FAILED") {
    return (
      <GlassCard className="p-6 space-y-6">
        <div className="flex items-start gap-4 p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl">
          <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-white">Clinical Text Extraction Unresolved</h4>
            <p className="text-xs text-gray-450 leading-relaxed font-light">
              We couldn't extract enough clinical text from the uploaded document. This typically happens with hand-written prescriptions, blurred pages, or blank captures.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <GlassTextarea
            label="Please enter your report details or transcript manually:"
            placeholder="Type or paste the complete details of your clinical report here (diagnoses, symptoms, findings, prescription details, etc.). Minimum 20 characters..."
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            className="min-h-[160px] font-mono text-xs"
            error={error || undefined}
          />

          <GlassButton
            onClick={() => handleSaveTranscript(manualText)}
            disabled={saving}
            variant="primary"
            className="w-full h-11 text-xs uppercase tracking-wider font-semibold"
          >
            {saving ? "Saving Transcript..." : "Save Manual Transcript"}
          </GlassButton>
        </div>
      </GlassCard>
    );
  }

  // State C: OCR Success or Manual Entry Complete
  return (
    <GlassCard className="p-6 space-y-4">
      {/* Toolbar header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Clinical Transcript
          </span>
          <GlassBadge variant={ocrStatus === "OCR_COMPLETED" ? "success" : "info"}>
            {ocrStatus === "OCR_COMPLETED" ? "AI Extracted" : "Manual Entry"}
          </GlassBadge>
        </div>

        <div className="flex items-center gap-2">
          {/* Action buttons */}
          {!isEditing && (
            <>
              <GlassButton
                onClick={handleCopy}
                variant="secondary"
                className="h-8 px-3 text-xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                    Copy
                  </>
                )}
              </GlassButton>

              <GlassButton
                onClick={handleDownload}
                variant="secondary"
                className="h-8 px-3 text-xs"
              >
                <Download className="w-3.5 h-3.5 text-gray-400" />
                Download
              </GlassButton>

              {!hasAiAnalysis && (
                <GlassButton
                  onClick={() => {
                    setIsEditing(true);
                    setEditText(transcript);
                    setError(null);
                  }}
                  variant="secondary"
                  className="h-8 px-3 text-xs"
                >
                  <Edit3 className="w-3.5 h-3.5 text-gray-400" />
                  Edit
                </GlassButton>
              )}
            </>
          )}
        </div>
      </div>

      {/* Editor or Raw pre-text */}
      {isEditing ? (
        <div className="space-y-4 pt-2">
          <GlassTextarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="min-h-[200px] font-mono text-xs"
            error={error || undefined}
          />

          <div className="flex gap-3">
            <GlassButton
              onClick={() => setIsEditing(false)}
              disabled={saving}
              variant="secondary"
              className="flex-1 h-10 text-xs"
            >
              Cancel
            </GlassButton>
            <GlassButton
              onClick={() => handleSaveTranscript(editText)}
              disabled={saving}
              variant="primary"
              className="flex-1 h-10 text-xs"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </GlassButton>
          </div>
        </div>
      ) : (
        <div className="bg-black/60 border border-white/5 rounded-xl p-4 max-h-[420px] overflow-y-auto relative scrollbar-thin">
          <pre className="whitespace-pre-wrap font-mono text-xs text-gray-300 leading-relaxed">
            {transcript}
          </pre>
        </div>
      )}
    </GlassCard>
  );
}

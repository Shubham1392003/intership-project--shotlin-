"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassTextarea } from "@/components/glass/GlassInput";
import { CheckCircle2, AlertTriangle } from "lucide-react";

interface ReviewPanelProps {
  reportId: string;
  currentStatus: string;
}

export default function ReviewPanel({ reportId, currentStatus }: ReviewPanelProps) {
  const router = useRouter();
  const [outcome, setOutcome] = useState<"REVIEWED" | "NEEDS_FOLLOW_UP" | "ESCALATED" | "">("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isAlreadyReviewed = currentStatus === "COMPLETED" || currentStatus === "WAITING_FOR_ADMIN";

  const handleSubmit = async () => {
    if (!outcome) {
      setError("Please select a review outcome.");
      return;
    }
    if ((outcome === "NEEDS_FOLLOW_UP" || outcome === "ESCALATED") && !notes.trim()) {
      setError("Review notes are required for follow-up or escalation.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/doctor/reports/${reportId}/mark-reviewed`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outcome, notes }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit review.");
      }

      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  if (isAlreadyReviewed) {
    return (
      <GlassCard className="p-6 flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2 select-none">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          Review Submitted
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-light">
          This report has already been reviewed. Its current status is {currentStatus.replace(/_/g, " ")}.
        </p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-6 flex flex-col gap-6">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">
        Doctor Review Action
      </h2>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
          Select Outcome <span className="text-red-400 ml-0.5">*</span>
        </label>
        
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => setOutcome("REVIEWED")}
            className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all duration-350 cursor-pointer ${
              outcome === "REVIEWED"
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                : "bg-white/[0.02] border-white/5 text-gray-400 hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <span>Reviewed / Clear Case</span>
            <CheckCircle2 className={`w-4 h-4 ${outcome === "REVIEWED" ? "text-emerald-400" : "text-gray-500"}`} />
          </button>
          
          <button
            type="button"
            onClick={() => setOutcome("NEEDS_FOLLOW_UP")}
            className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all duration-350 cursor-pointer ${
              outcome === "NEEDS_FOLLOW_UP"
                ? "bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                : "bg-white/[0.02] border-white/5 text-gray-400 hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <span>Needs Follow-up Action</span>
            <AlertTriangle className={`w-4 h-4 ${outcome === "NEEDS_FOLLOW_UP" ? "text-amber-400" : "text-gray-500"}`} />
          </button>
          
          <button
            type="button"
            onClick={() => setOutcome("ESCALATED")}
            className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all duration-350 cursor-pointer ${
              outcome === "ESCALATED"
                ? "bg-red-500/10 border-red-500/40 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.15)]"
                : "bg-white/[0.02] border-white/5 text-gray-400 hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <span>Escalate to Administration</span>
            <AlertTriangle className={`w-4 h-4 ${outcome === "ESCALATED" ? "text-red-400 animate-pulse" : "text-gray-500"}`} />
          </button>
        </div>
      </div>

      <GlassTextarea
        label="Review Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add internal notes for administration or record keeping. (Not visible to patient)"
        error=""
        className="min-h-[110px]"
      />

      <GlassButton
        onClick={handleSubmit}
        disabled={!outcome || isSubmitting}
        variant="primary"
        className="h-11"
      >
        Submit Diagnostic Review
      </GlassButton>
    </GlassCard>
  );
}

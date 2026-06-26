"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";

// Local type definitions to avoid importing from prisma client in client components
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

type AvailabilityStatus = string;
type UrgencyLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

interface DoctorWithUser {
  id: string;
  specialization: string;
  category: DoctorCategory;
  qualification: string;
  hospitalName: string;
  availabilityStatus: AvailabilityStatus;
  user: {
    fullName: string;
  };
}

interface AdminActionPanelProps {
  reportId: string;
  currentTranscript: string;
  suggestedCategory: DoctorCategory | null;
  currentUrgency: UrgencyLevel | null;
  currentArchived: boolean;
  currentDoctorId: string | null;
  doctors: DoctorWithUser[];
}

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

export default function AdminActionPanel({
  reportId,
  currentTranscript,
  suggestedCategory,
  currentUrgency,
  currentArchived,
  currentDoctorId,
  doctors,
}: AdminActionPanelProps) {
  const router = useRouter();

  const [transcript, setTranscript] = useState(currentTranscript);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(currentTranscript);

  const [urgency, setUrgency] = useState<UrgencyLevel | null>(currentUrgency);
  const [archived, setArchived] = useState(currentArchived);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filter available doctors
  const availableDoctors = doctors.filter(
    (d) => d.availabilityStatus === "AVAILABLE",
  );

  // Group matching suggested category first
  const matchingDoctors = suggestedCategory
    ? availableDoctors.filter((d) => d.category === suggestedCategory)
    : [];
  const otherDoctors = suggestedCategory
    ? availableDoctors.filter((d) => d.category !== suggestedCategory)
    : availableDoctors;

  const handlePatchReport = async (fields: {
    transcript?: string;
    urgency?: UrgencyLevel;
    archived?: boolean;
  }) => {
    setLoading(true);
    setActionError(null);
    try {
      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update record details.");
      }

      if (fields.transcript !== undefined) {
        setTranscript(fields.transcript);
        setIsEditing(false);
      }
      if (fields.urgency !== undefined) {
        setUrgency(fields.urgency);
      }
      if (fields.archived !== undefined) {
        setArchived(fields.archived);
      }

      router.refresh();
    } catch (err: any) {
      setActionError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDoctor = async (doctorId: string) => {
    setLoading(true);
    setActionError(null);
    try {
      const response = await fetch(`/api/admin/reports/${reportId}/assign-doctor`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorId }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to override doctor assignment.");
      }

      setIsAssignModalOpen(false);
      router.refresh();
    } catch (err: any) {
      setActionError(err.message || "An unexpected assignment error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleReanalyze = async (deleteOldLogs = false) => {
    setLoading(true);
    setActionError(null);
    try {
      const response = await fetch(`/api/admin/reports/${reportId}/reanalyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deleteOldLogs }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to reanalyze transcript.");
      }

      router.refresh();
    } catch (err: any) {
      setActionError(err.message || "AI Analysis execution error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleReextract = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const response = await fetch(`/api/admin/reports/${reportId}/reextract`, {
        method: "POST",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to re-extract transcript text.");
      }

      router.refresh();
    } catch (err: any) {
      setActionError(err.message || "OCR extraction error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Errors */}
      {actionError && (
        <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl flex items-center justify-between text-xs text-red-400 font-bold">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Panel A: Transcript Editor */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Clinical Transcript Editor
          </span>
          {!isEditing && (
            <GlassButton
              onClick={() => {
                setIsEditing(true);
                setEditText(transcript);
              }}
              variant="secondary"
              className="h-7 px-3 text-[10px] uppercase font-bold"
            >
              Edit Transcript
            </GlassButton>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <textarea
              rows={8}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 focus:border-white/30 rounded-xl text-xs font-mono text-white resize-none outline-none transition-all leading-relaxed focus:bg-white/[0.04]"
            />
            <div className="flex gap-3">
              <GlassButton
                onClick={() => setIsEditing(false)}
                disabled={loading}
                variant="ghost"
                className="flex-1 h-10 text-xs font-semibold"
              >
                Cancel
              </GlassButton>
              <GlassButton
                onClick={() => handlePatchReport({ transcript: editText })}
                disabled={loading}
                variant="primary"
                className="flex-1 h-10 text-xs font-semibold"
              >
                Save Transcript
              </GlassButton>
            </div>
          </div>
        ) : (
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 max-h-[300px] overflow-y-auto font-mono text-[11px] leading-relaxed text-gray-300 whitespace-pre-wrap">
            {transcript || <span className="text-gray-500 italic">No transcript loaded.</span>}
          </div>
        )}
      </GlassCard>

      {/* Panel B: Administrative Console */}
      <GlassCard className="p-6 space-y-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-white/5 pb-2">
          Administrative Actions Console
        </h3>

        {/* Override Assignment triggers */}
        <div className="flex flex-col sm:flex-row gap-3">
          <GlassButton
            onClick={() => setIsAssignModalOpen(true)}
            disabled={loading}
            variant="primary"
            className="flex-1 h-10 text-xs font-semibold uppercase tracking-wider"
          >
            {currentDoctorId ? "Change Assigned Doctor" : "Assign Doctor Manually"}
          </GlassButton>
        </div>

        {/* System classification pipelines */}
        <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-4">
          <GlassButton
            onClick={() => handleReextract()}
            disabled={loading}
            variant="secondary"
            className="h-10 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            {loading ? "Processing..." : "Re-Run OCR"}
          </GlassButton>
          <GlassButton
            onClick={() => handleReanalyze(true)}
            disabled={loading}
            variant="secondary"
            className="h-10 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            {loading ? "Analyzing..." : "Re-Run AI Analyzer"}
          </GlassButton>
        </div>

        {/* Urgency and Archiving controls */}
        <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-4 text-xs font-bold">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 select-none">Urgency Rating</span>
            <select
              value={urgency || ""}
              disabled={loading}
              onChange={(e) => handlePatchReport({ urgency: e.target.value as UrgencyLevel })}
              className="w-full px-3 py-2 h-9 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 cursor-pointer text-xs"
            >
              <option value="" className="bg-black text-white">Pending</option>
              <option value="LOW" className="bg-black text-white">Low</option>
              <option value="MEDIUM" className="bg-black text-white">Medium</option>
              <option value="HIGH" className="bg-black text-white">High</option>
              <option value="CRITICAL" className="bg-black text-white">Critical</option>
            </select>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 select-none">Archive Record</span>
            <GlassButton
              onClick={() => handlePatchReport({ archived: !archived })}
              disabled={loading}
              variant={archived ? "danger" : "secondary"}
              className="h-9 text-[10px] font-bold uppercase tracking-wider"
            >
              {archived ? "Archived (Unarchive)" : "Active (Archive)"}
            </GlassButton>
          </div>
        </div>
      </GlassCard>

      {/* Manual Doctor Assignment Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <GlassCard className="max-w-md w-full p-6 shadow-2xl space-y-4 border border-white/10" strong>
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                Manual Doctor Routing Override
              </h4>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="max-h-[350px] overflow-y-auto space-y-3 pr-1 scrollbar-thin">
              {/* Section 1: Matching Suggested Category */}
              {suggestedCategory && matchingDoctors.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] text-blue-400 font-extrabold uppercase tracking-wider px-1">
                    Matching Category: {categoryLabels[suggestedCategory]}
                  </div>
                  {matchingDoctors.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => handleAssignDoctor(doc.id)}
                      className={`p-3 bg-white/[0.02] hover:bg-white/[0.05] rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        doc.id === currentDoctorId ? "border-blue-500/50" : "border-white/5"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{doc.user.fullName}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 font-light">
                          {doc.specialization} • {doc.qualification}
                        </div>
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        Match
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Section 2: Other Specialty Categories */}
              <div className="space-y-2 pt-2">
                <div className="text-[10px] text-gray-500 font-extrabold uppercase tracking-wider px-1">
                  Other Specialties (Manual Override)
                </div>
                {otherDoctors.length === 0 && matchingDoctors.length === 0 && (
                  <p className="text-xs text-gray-500 italic text-center py-4">
                    No available physicians found.
                  </p>
                )}
                {otherDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => handleAssignDoctor(doc.id)}
                    className={`p-3 bg-white/[0.02] hover:bg-white/[0.05] rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      doc.id === currentDoctorId ? "border-blue-500/50" : "border-white/5"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{doc.user.fullName}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5 font-light">
                        {categoryLabels[doc.category]} • {doc.specialization}
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-gray-400 bg-white/[0.05] px-2 py-0.5 rounded border border-white/10">
                      Override
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-white/5">
              <GlassButton
                onClick={() => setIsAssignModalOpen(false)}
                variant="secondary"
                className="h-9 px-4 text-xs font-semibold"
              >
                Cancel Override
              </GlassButton>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

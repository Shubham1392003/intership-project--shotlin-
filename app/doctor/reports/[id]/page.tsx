"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, User, FileText, Brain, Activity, Clock } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import GlassBadge from "@/components/glass/GlassBadge";
import ReviewPanel from "./ReviewPanel";
import { useParams } from "next/navigation";

export default function DoctorReportDetailsPage() {
  const { id } = useParams() as { id: string };
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/doctor/reports/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setReport(data.report);
        else setError(data.error);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
        <span className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        <span>Loading report details...</span>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto pt-20">
        <GlassCard className="p-8 text-center flex flex-col gap-6">
          <h2 className="text-xl font-semibold text-white">Error Loading Case</h2>
          <p className="text-sm text-red-400 font-light leading-relaxed">{error || "Report not found"}</p>
          <GlassButton href="/doctor/assigned-reports" variant="primary" className="w-full">
            Back to Reports
          </GlassButton>
        </GlassCard>
      </div>
    );
  }

  const aiLog = report.aiAnalysisLogs?.[0];

  const getUrgencyBadge = (level: string) => {
    switch (level) {
      case "LOW":
        return <GlassBadge variant="success">Low</GlassBadge>;
      case "MEDIUM":
        return <GlassBadge variant="warning">Medium</GlassBadge>;
      case "HIGH":
        return <GlassBadge variant="danger">High</GlassBadge>;
      case "CRITICAL":
        return <GlassBadge variant="danger" className="animate-pulse">Critical</GlassBadge>;
      default:
        return <GlassBadge variant="neutral">{level}</GlassBadge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center gap-4">
        <GlassButton href="/doctor/assigned-reports" variant="secondary" className="p-2 h-10 w-10 min-w-0 rounded-xl">
          <ArrowLeft className="w-4 h-4 text-gray-300" />
        </GlassButton>
        <div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            Case <span className="font-serif italic text-blue-400">Review</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5 font-light">ID: {report.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Patient, Symptoms, Transcript) */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" /> Patient Details
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Full Name</p>
                <p className="font-semibold text-white mt-1">{report.patient.user.fullName}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Age</p>
                <p className="font-semibold text-white mt-1">{report.patient.age} yrs</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Gender</p>
                <p className="font-semibold text-white mt-1">{report.patient.gender}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Phone</p>
                <p className="font-semibold text-white mt-1">{report.patient.phone}</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" /> Symptoms & Report
            </h2>
            
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider select-none">Patient's Description</h3>
              <div className="p-4 bg-black/40 border border-white/5 rounded-xl text-gray-300 text-sm leading-relaxed font-light">
                {report.symptoms}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider select-none">Extracted Transcript</h3>
                <a
                  href={`/api/files/${report.uploadedFile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-semibold underline underline-offset-4"
                >
                  <FileText className="w-3.5 h-3.5" /> View Original File
                </a>
              </div>
              <div className="p-4 bg-black/60 border border-white/5 rounded-xl text-gray-300 text-xs leading-relaxed font-mono whitespace-pre-wrap max-h-96 overflow-y-auto scrollbar-thin">
                {report.reportTranscript || "No transcript available. (OCR failed or pending)"}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Column (AI Insights, Timeline, Review Action) */}
        <div className="space-y-6">
          <ReviewPanel reportId={report.id} currentStatus={report.status} />

          {aiLog && (
            <GlassCard className="p-6 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-400" /> AI Insights
              </h2>
              
              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-xs">
                <span className="text-gray-400">Predicted Specialty</span>
                <span className="font-semibold text-white">
                  {aiLog.suggestedCategory.replace(/_/g, " ")}
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-xs">
                <span className="text-gray-400">Urgency Rating</span>
                {getUrgencyBadge(aiLog.urgency)}
              </div>

              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-xs">
                <span className="text-gray-400">Classifier Source</span>
                <span className="font-semibold text-white">
                  {aiLog.source === "GEMINI" ? "Gemini Flash" : "Rule Engine"}
                </span>
              </div>

              <div className="flex justify-between items-center py-2.5 border-b border-white/5 text-xs">
                <span className="text-gray-400">Analysis Confidence</span>
                <span className="font-semibold text-blue-400">
                  {(aiLog.confidence * 100).toFixed(0)}%
                </span>
              </div>

              <div className="space-y-1.5 pt-1">
                <h4 className="text-[10px] font-semibold text-gray-500 uppercase select-none">AI Match Reasoning</h4>
                <p className="text-xs text-gray-300 leading-relaxed font-light p-3 bg-black/40 border border-white/5 rounded-lg">
                  {aiLog.reason}
                </p>
              </div>
            </GlassCard>
          )}

          <GlassCard className="p-6 space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" /> Case Timeline
            </h2>
            <div className="space-y-4 relative border-l border-white/5 pl-4 ml-2">
              <TimelineItem title="Report Uploaded" date={new Date(report.uploadedAt).toLocaleString()} active />
              <TimelineItem title="OCR Extracted" date={report.ocrCompletedAt ? new Date(report.ocrCompletedAt).toLocaleString() : null} active={!!report.ocrCompletedAt} />
              <TimelineItem title="AI Analysis" date={aiLog ? new Date(aiLog.createdAt).toLocaleString() : null} active={!!aiLog} />
              <TimelineItem 
                title="Doctor Assigned" 
                date={report.assignments?.[0] ? new Date(report.assignments[0].assignedAt).toLocaleString() : null} 
                active={!!report.assignments?.[0]} 
              />
              <TimelineItem 
                title={report.status === "WAITING_FOR_ADMIN" ? "Escalated to Admin" : "Review Completed"} 
                date={report.assignments?.[0]?.reviewedAt ? new Date(report.assignments[0].reviewedAt).toLocaleString() : null} 
                active={!!report.assignments?.[0]?.reviewedAt} 
              />
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function TimelineItem({ title, date, active }: { title: string, date: string | null, active: boolean }) {
  if (!active) return null;
  return (
    <div className="relative space-y-0.5">
      <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
      <div className="font-semibold text-xs text-white">{title}</div>
      <div className="text-[10px] text-gray-500 font-light">{date}</div>
    </div>
  );
}

export const dynamic = "force-dynamic";

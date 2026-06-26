import React from "react";
import { notFound } from "next/navigation";
import { adminService } from "@/services/admin/admin.service";
import { doctorService } from "@/services/doctor/doctor.service";
import { formatDate } from "@/utils/helpers";
import AdminActionPanel from "./AdminActionPanel";
import Link from "next/link";
import { FileIcon, ArrowLeft } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import GlassBadge from "@/components/glass/GlassBadge";

interface AdminReportPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminReportPage({ params }: AdminReportPageProps) {
  const { id } = await params;
  const report = await adminService.getReportDetails(id);

  if (!report) {
    notFound();
  }

  // Load all doctors for manual assignment overlay
  const doctorsData = await doctorService.getDoctorsList();
  const doctors = doctorsData.map((doc) => ({
    id: doc.id,
    specialization: doc.specialization,
    category: doc.category,
    qualification: doc.qualification,
    hospitalName: doc.hospitalName,
    availabilityStatus: doc.availabilityStatus,
    user: {
      fullName: doc.user.fullName,
    },
  }));

  const latestAiLog = report.aiAnalysisLogs[0];
  
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <GlassButton href="/admin/reports" variant="secondary" className="p-2 h-10 w-10 min-w-0 rounded-xl">
            <ArrowLeft className="w-4 h-4 text-gray-300" />
          </GlassButton>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-light text-white tracking-tight">
                Report <span className="font-serif italic text-blue-400">#{report.id.substring(0, 8)}</span>
              </h1>
              {report.archived && (
                <GlassBadge variant="warning">
                  Archived
                </GlassBadge>
              )}
              <GlassBadge variant="neutral">
                {report.status.replace(/_/g, " ")}
              </GlassBadge>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-light">
              Uploaded by {report.patient.user.fullName} on {formatDate(report.uploadedAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details & Document Preview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Patient Details Card */}
          <GlassCard className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 pb-2 border-b border-white/5">
              Patient Profile
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Name</span>
                <span className="text-white font-semibold">{report.patient.user.fullName}</span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Email</span>
                <span className="text-white font-semibold">{report.patient.user.email}</span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Age</span>
                <span className="text-white font-semibold">{report.patient.age}</span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Gender</span>
                <span className="text-white font-semibold">{report.patient.gender}</span>
              </div>
            </div>
            {report.symptoms && (
              <div className="mt-4 pt-4 border-t border-white/5">
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1.5">
                  Reported Symptoms / Description
                </span>
                <p className="text-gray-300 text-sm leading-relaxed">{report.symptoms}</p>
              </div>
            )}
          </GlassCard>

          {/* AI Analysis Log (If available) */}
          <GlassCard className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 pb-2 border-b border-white/5">
              Clinical Classification Result
            </h2>
            {latestAiLog ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Category</span>
                    <span className="text-blue-400 font-bold">{latestAiLog.suggestedCategory.replace(/_/g, " ")}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Urgency</span>
                    <span className={`font-bold ${
                      latestAiLog.urgency === "CRITICAL" || latestAiLog.urgency === "HIGH" 
                        ? "text-red-400" 
                        : latestAiLog.urgency === "MEDIUM" 
                        ? "text-amber-400" 
                        : "text-green-400"
                    }`}>{latestAiLog.urgency}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Confidence</span>
                    <span className="text-white font-semibold">{latestAiLog.confidence}%</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">Source Pipeline</span>
                    <span className="text-gray-300 font-mono text-[11px] bg-white/[0.02] border border-white/10 px-2 py-0.5 rounded">
                      {latestAiLog.source}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5">
                  <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1.5">
                    Clinical Reasoning
                  </span>
                  <p className="text-gray-300 text-xs leading-relaxed bg-white/[0.02] border border-white/5 p-3 rounded-xl">
                    {latestAiLog.reason}
                  </p>
                </div>

                {latestAiLog.keywords && (
                  <div className="pt-3 border-t border-white/5">
                    <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-2">
                      Extracted Medical Keywords
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {JSON.parse(latestAiLog.keywords as string).map((kw: string, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-white/[0.03] text-gray-300 text-[10px] font-mono rounded border border-white/5"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No AI classification log available yet.</p>
            )}
          </GlassCard>
          
          {/* Original File preview link */}
          <GlassCard className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 pb-2 border-b border-white/5">
              Original Document
            </h2>
            <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                <FileIcon className="w-8 h-8 text-gray-400" />
                <div>
                  <div className="text-sm font-bold text-white max-w-[200px] md:max-w-xs truncate">{report.uploadedFile}</div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">{report.fileType.toUpperCase()} File</div>
                </div>
              </div>
              <GlassButton
                href={`/uploads/${report.uploadedFile}`}
                variant="secondary"
                className="h-9 px-4 text-xs font-semibold"
                target="_blank"
              >
                View Document
              </GlassButton>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Actions & Overrides */}
        <div className="space-y-6">
          <AdminActionPanel
            reportId={report.id}
            currentTranscript={report.reportTranscript || ""}
            suggestedCategory={latestAiLog?.suggestedCategory || null}
            currentUrgency={latestAiLog?.urgency || null}
            currentArchived={report.archived}
            currentDoctorId={report.assignedDoctorId}
            doctors={doctors}
          />
          
          {/* Current Assignment Status */}
          <GlassCard className="p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 pb-2 border-b border-white/5">
              Assigned Physician
            </h2>
            {report.assignedDoctor ? (
              <div className="space-y-2">
                <div className="text-sm font-bold text-white">{report.assignedDoctor.user.fullName}</div>
                <div className="text-[11px] text-gray-400">
                  {report.assignedDoctor.specialization} • {report.assignedDoctor.hospitalName}
                </div>
                <div className="mt-3 text-[10px] text-gray-500 uppercase tracking-widest font-bold flex items-center justify-between">
                  <span>Assigned By</span>
                  <span className="text-blue-400">
                    {report.assignments[0]?.assignedBy || "SYSTEM"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center">
                <div className="w-10 h-10 bg-white/[0.03] border border-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-gray-400 font-extrabold text-lg">?</span>
                </div>
                <p className="text-xs text-gray-400 font-light">No physician assigned yet.</p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { formatDate } from "@/utils/helpers";
import SpaceBackground from "@/components/SpaceBackground";
import PatientHeader from "@/components/portal/PatientHeader";
import TranscriptViewer from "./TranscriptViewer";
import AnalysisStatusPanel from "./AnalysisStatusPanel";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { ArrowLeft, FileText, AlertTriangle } from "lucide-react";

import {
  PatientReport,
  DoctorProfile,
  AIAnalysisLog,
  DoctorAssignment,
} from "@/app/generated/prisma/client";

type FullPatientReport = PatientReport & {
  assignedDoctor: (DoctorProfile & { user: { fullName: string } }) | null;
  aiAnalysisLogs: AIAnalysisLog[];
  assignments: DoctorAssignment[];
};

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PatientReportDetailsPage({ params }: PageProps) {
  // 1. Authenticate user session
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Resolve dynamic parameters asynchronously (Next.js 15 breaking change)
  const { id: reportId } = await params;

  // 3. Fetch report details (enforces ownership and returns 403 if unauthorized)
  let report: FullPatientReport;
  let profile;
  try {
    profile = await patientService.getPatientProfile(user.id);
    report = (await patientService.getReportDetails(
      user.id,
      reportId,
    )) as unknown as FullPatientReport;
  } catch (error: unknown) {
    console.error("Failed to load report details:", error);
    const errStatus = (error as { status?: number })?.status;
    if (errStatus === 403) {
      return (
        <div className="relative min-h-screen text-slate-100 flex items-center justify-center p-6 z-0 bg-black">
          <SpaceBackground />
          <div className="max-w-md w-full z-10">
            <GlassCard className="p-8 text-center flex flex-col items-center gap-6">
              <div className="w-16 h-16 bg-red-500/10 border border-red-500/25 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              <h1 className="text-2xl font-light text-white tracking-tight">403 Access Denied</h1>
              <p className="text-sm text-gray-400 font-light leading-relaxed">
                You are not authorized to access this patient medical report. Only the owner can view this record.
              </p>
              <GlassButton href="/patient/dashboard" variant="primary" className="w-full h-11">
                Back to Dashboard
              </GlassButton>
            </GlassCard>
          </div>
        </div>
      );
    }
    // For general 404 or other errors
    redirect("/patient/dashboard");
  }

  // 4. Determine Timeline Active Steps
  const isAiAnalyzed = report.aiAnalysisLogs && report.aiAnalysisLogs.length > 0;
  const isDoctorAssigned = !!report.assignedDoctorId;

  const aiLog = isAiAnalyzed ? report.aiAnalysisLogs[0] : null;
  const doctor = isDoctorAssigned ? report.assignedDoctor : null;

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col z-0">
      <SpaceBackground />
      <PatientHeader userName={user.fullName} relation={profile.relation} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Report File View & Symptoms (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-4">
            <GlassButton href="/patient/reports" variant="secondary" className="p-2 h-10 w-10 min-w-0 rounded-xl">
              <ArrowLeft className="w-4 h-4 text-gray-300" />
            </GlassButton>
            <div>
              <h1 className="text-2xl font-light text-white tracking-tight">
                Report <span className="font-serif italic text-blue-400">Details</span>
              </h1>
              <p className="text-gray-400 text-xs mt-0.5 font-light">
                Submitted on {formatDate(report.uploadedAt)}
              </p>
            </div>
          </div>

          {/* Symptoms Details */}
          <GlassCard className="p-6 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Symptoms Description
            </h2>
            <p className="text-sm text-gray-250 leading-relaxed font-light">{report.symptoms}</p>
          </GlassCard>

          {/* Uploaded File View Container */}
          <GlassCard className="p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Uploaded Document
            </h2>
            <div className="border border-white/5 rounded-xl p-4 bg-black/40 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center text-blue-400">
                  <FileText className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-300">View Attached Medical File</p>
                  <p className="text-xs text-gray-500 font-light">Type: {report.fileType}</p>
                </div>
              </div>
              <a
                href={`/api/files/${report.uploadedFile}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GlassButton variant="secondary" className="px-4 py-2 h-9 text-xs">
                  Open File
                </GlassButton>
              </a>
            </div>
          </GlassCard>

          {/* OCR Transcript & AI Extraction Component */}
          <TranscriptViewer
            reportId={report.id}
            initialTranscript={report.reportTranscript}
            initialOcrStatus={report.ocrStatus}
            initialReportStatus={report.status}
            hasAiAnalysis={isAiAnalyzed}
          />
        </div>

        {/* Right Column: Ingestion Timeline & AI/Doctor Stats */}
        <div className="space-y-6">
          <AnalysisStatusPanel
            reportId={report.id}
            initialStatus={report.status}
            initialOcrStatus={report.ocrStatus}
            initialAiLog={aiLog}
            initialDoctor={doctor}
          />
        </div>
      </main>
    </div>
  );
}
export const dynamic = "force-dynamic";

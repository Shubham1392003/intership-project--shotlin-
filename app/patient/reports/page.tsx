import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { formatDate, truncateText } from "@/utils/helpers";
import { ReportStatus } from "@/app/generated/prisma/client";
import SpaceBackground from "@/components/SpaceBackground";
import PatientHeader from "@/components/portal/PatientHeader";
import ReportsFilterControl from "./ReportsFilterControl";
import GlassCard from "@/components/glass/GlassCard";
import GlassTable, { GlassTableRow, GlassTableCell } from "@/components/glass/GlassTable";
import GlassBadge from "@/components/glass/GlassBadge";
import GlassButton from "@/components/glass/GlassButton";
import { Plus, FileText } from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function PatientReportsPage({ searchParams }: PageProps) {
  // 1. Authenticate user session
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Resolve parameters asynchronously (Next.js 15 breaking change)
  const resolvedParams = await searchParams;
  const search = resolvedParams.search || "";
  const statusParam = resolvedParams.status;
  const status =
    statusParam && Object.values(ReportStatus).includes(statusParam as ReportStatus)
      ? (statusParam as ReportStatus)
      : undefined;

  const page = resolvedParams.page ? parseInt(resolvedParams.page, 10) : 1;

  // 3. Fetch reports list & profile
  let reportsData;
  let profile;
  try {
    profile = await patientService.getPatientProfile(user.id);
    reportsData = await patientService.getPatientReports(user.id, {
      search,
      status,
      page,
      limit: 10,
    });
  } catch (error) {
    console.error("Failed to load reports:", error);
    redirect("/login");
  }

  const { reports, pagination } = reportsData;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "UPLOADED":
        return <GlassBadge variant="neutral">Uploaded</GlassBadge>;
      case "PENDING":
      case "OCR_COMPLETED":
        return <GlassBadge variant="warning">Processing</GlassBadge>;
      case "AI_ANALYZING":
        return <GlassBadge variant="info" className="animate-pulse">Analyzing</GlassBadge>;
      case "DOCTOR_ASSIGNED":
        return <GlassBadge variant="info">Assigned</GlassBadge>;
      case "WAITING_FOR_ADMIN":
        return <GlassBadge variant="danger">Review Required</GlassBadge>;
      case "WAITING_REVIEW":
        return <GlassBadge variant="warning">Pending Review</GlassBadge>;
      case "COMPLETED":
        return <GlassBadge variant="success">Completed</GlassBadge>;
      default:
        return <GlassBadge variant="neutral">{status}</GlassBadge>;
    }
  };

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col z-0">
      <SpaceBackground />
      <PatientHeader userName={user.fullName} relation={profile.relation} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
              Medical Records <span className="font-serif italic text-blue-400">Directory</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1.5 font-light">
              Search and filter your clinical records, uploads, and assignment statuses.
            </p>
          </div>
          <GlassButton href="/patient/upload-report" variant="primary" className="h-11">
            <Plus className="w-4 h-4" /> Upload Report
          </GlassButton>
        </div>

        {/* Filter Controls (Client component for input handling) */}
        <ReportsFilterControl
          key={`${search}-${status}`}
          currentSearch={search}
          currentStatus={status || ""}
        />

        {/* List Table */}
        <div className="space-y-6">
          {reports.length === 0 ? (
            <GlassCard className="flex flex-col items-center justify-center py-20 text-center border-dashed p-6">
              <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-gray-500 mb-4">
                <FileText className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-sm font-semibold text-gray-200">No matching reports found</h3>
              <p className="text-xs text-gray-500 mt-1.5 max-w-xs font-light">
                Refine your keyword search or status filter parameters.
              </p>
            </GlassCard>
          ) : (
            <div className="space-y-6">
              <GlassTable headers={["Symptoms Description", "Upload Date", "Status", "Assigned Doctor", ""]}>
                {reports.map((report, idx) => {
                  const doctorName = report.assignedDoctor?.user?.fullName || "Awaiting Assignment";
                  return (
                    <GlassTableRow key={report.id} delay={idx * 0.04}>
                      <GlassTableCell className="font-medium text-white">
                        {truncateText(report.symptoms, 50)}
                      </GlassTableCell>
                      <GlassTableCell className="text-gray-400">
                        {formatDate(report.uploadedAt)}
                      </GlassTableCell>
                      <GlassTableCell>
                        {getStatusBadge(report.status)}
                      </GlassTableCell>
                      <GlassTableCell className="text-gray-300 font-light">
                        {doctorName}
                      </GlassTableCell>
                      <GlassTableCell className="text-right">
                        <GlassButton href={`/patient/reports/${report.id}`} variant="secondary" className="h-8 px-3 text-xs inline-flex">
                          View
                        </GlassButton>
                      </GlassTableCell>
                    </GlassTableRow>
                  );
                })}
              </GlassTable>

              {/* Pagination Controls */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-2 pt-2">
                  <span className="text-xs text-gray-500 font-light">
                    Showing Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} records)
                  </span>
                  <div className="flex gap-2">
                    <GlassButton
                      href={`/patient/reports?search=${search}&status=${statusParam || ""}&page=${pagination.page - 1}`}
                      variant="secondary"
                      className="h-8 px-3 text-xs"
                    >
                      Previous
                    </GlassButton>
                    <GlassButton
                      href={`/patient/reports?search=${search}&status=${statusParam || ""}&page=${pagination.page + 1}`}
                      variant="secondary"
                      className="h-8 px-3 text-xs"
                    >
                      Next
                    </GlassButton>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
export const dynamic = "force-dynamic";

import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { patientService } from "@/services/patient/patient.service";
import { formatDate, truncateText } from "@/utils/helpers";
import SpaceBackground from "@/components/SpaceBackground";
import PatientHeader from "@/components/portal/PatientHeader";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import GlassTable, { GlassTableRow, GlassTableCell } from "@/components/glass/GlassTable";
import GlassBadge from "@/components/glass/GlassBadge";
import { Plus, Activity, Clock, ShieldAlert, CheckCircle2, User } from "lucide-react";

export default async function PatientDashboardPage() {
  // 1. Resolve server session
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Fetch stats and recent report submissions
  let dashboardData;
  try {
    dashboardData = await patientService.getDashboardContext(user.id);
  } catch (error) {
    console.error("Dashboard Ingestion Error:", error);
    redirect("/login");
  }

  const { stats, recentReports, profile } = dashboardData;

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
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-10">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
              Hello, <span className="font-serif italic text-blue-400">{user.fullName}</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1.5 font-light">
              Welcome back to your healthcare intelligence dashboard.
            </p>
          </div>
          <GlassButton href="/patient/upload-report" variant="primary" className="h-11">
            <Plus className="w-4 h-4" /> Upload New Report
          </GlassButton>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Total */}
          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Uploaded</span>
              <Activity className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-4xl font-light text-white">{stats.total}</p>
          </GlassCard>

          {/* Card 2: Pending */}
          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pending Processing</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-4xl font-light text-amber-400">{stats.pending}</p>
          </GlassCard>

          {/* Card 3: Assigned */}
          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Assigned Doctors</span>
              <User className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-4xl font-light text-blue-400">{stats.assigned}</p>
          </GlassCard>

          {/* Card 4: Reviewed */}
          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Completed Reviews</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-4xl font-light text-emerald-400">{stats.reviewed}</p>
          </GlassCard>
        </div>

        {/* Recent Reports Table Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-semibold text-white tracking-tight">
              Recent Report Submissions
            </h2>
            <Link
              href="/patient/reports"
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4"
            >
              View All Reports
            </Link>
          </div>

          {recentReports.length === 0 ? (
            /* Empty State Container */
            <GlassCard className="flex flex-col items-center justify-center py-16 text-center border-dashed p-6">
              <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-gray-500 mb-4">
                <ShieldAlert className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="text-sm font-semibold text-gray-200">No medical records uploaded</h3>
              <p className="text-xs text-gray-500 mt-1.5 max-w-xs font-light">
                Upload your first clinical prescription or lab result to begin AI analysis and doctor assignment.
              </p>
              <GlassButton href="/patient/upload-report" variant="secondary" className="mt-5 text-xs h-9 px-4">
                Upload First Report
              </GlassButton>
            </GlassCard>
          ) : (
            /* Custom Table */
            <GlassTable headers={["Symptoms / Description", "Upload Date", "Status", "Assigned Doctor", ""]}>
              {recentReports.map((report, idx) => {
                const doctorName = report.assignedDoctor?.user?.fullName || "Awaiting AI Assignment";
                return (
                  <GlassTableRow key={report.id} delay={idx * 0.05}>
                    <GlassTableCell className="font-medium text-white">
                      {truncateText(report.symptoms, 45)}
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
                        View Details
                      </GlassButton>
                    </GlassTableCell>
                  </GlassTableRow>
                );
              })}
            </GlassTable>
          )}
        </div>
      </main>
    </div>
  );
}
export const dynamic = "force-dynamic";
export const revalidate = 0;

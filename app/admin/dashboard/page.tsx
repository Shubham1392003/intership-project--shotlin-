import React from "react";
import { adminService } from "@/services/admin/admin.service";
import { formatDate } from "@/utils/helpers";
import GlassCard from "@/components/glass/GlassCard";
import GlassBadge from "@/components/glass/GlassBadge";
import GlassTable, { GlassTableRow, GlassTableCell } from "@/components/glass/GlassTable";
import { Activity, Clock, Award, Users } from "lucide-react";

const categoryLabels: Record<string, string> = {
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

export default async function AdminDashboardPage() {
  const stats = await adminService.getDashboardStats();

  const { cards, charts, recentActivity } = stats;

  // Helpers for chart calculations
  const maxCategoryCount = Math.max(...charts.reportsByCategory.map((c: { category: string; count: number }) => c.count), 1);
  const totalAssignments = (charts.assignmentRatio.ai + charts.assignmentRatio.manual) || 1;
  const aiPercentage = Math.round((charts.assignmentRatio.ai / totalAssignments) * 100);
  const manualPercentage = 100 - aiPercentage;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Dashboard Welcome Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
          Administrative <span className="font-serif italic text-blue-400">Overview</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1.5 font-light">
          Monitor patient activity, routing algorithm accuracy, and physician workload parameters.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none">Total Patients</span>
            <Users className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-4xl font-light text-white">{cards.totalPatients}</p>
        </GlassCard>

        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none">Total Doctors</span>
            <Award className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-4xl font-light text-blue-400">{cards.totalDoctors}</p>
        </GlassCard>

        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none">Pending Reports</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-4xl font-light text-amber-400">{cards.pendingReports}</p>
        </GlassCard>

        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none">Waiting Review</span>
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-4xl font-light text-purple-400">{cards.reportsWaitingReview}</p>
        </GlassCard>
      </div>

      {/* Mini Cards stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4 text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider select-none">AI Assigned</p>
          <p className="text-xl font-light text-gray-200 mt-1">{cards.aiAssignedReports}</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider select-none">Manually Overridden</p>
          <p className="text-xl font-light text-gray-200 mt-1">{cards.manuallyAssignedReports}</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider select-none">Reviewed & Completed</p>
          <p className="text-xl font-light text-gray-200 mt-1">{cards.reviewedReports}</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider select-none">Total Reports</p>
          <p className="text-xl font-light text-gray-200 mt-1">{cards.totalReports}</p>
        </GlassCard>
      </div>

      {/* Analytics Charts & Workload Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Category distribution bar graphs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Category Distribution Chart */}
          <GlassCard className="p-6 space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Reports by Category</h2>
            <div className="space-y-4 pt-2">
              {charts.reportsByCategory.length === 0 ? (
                <p className="text-xs text-gray-500 italic text-center py-6">
                  No classified reports data available.
                </p>
              ) : (
                charts.reportsByCategory.map((item: { category: string; count: number }, idx: number) => {
                  const label = categoryLabels[item.category] || item.category;
                  const pct = Math.round((item.count / maxCategoryCount) * 100);
                  return (
                    <div key={idx} className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-300 font-medium">{label}</span>
                        <span className="text-gray-550 font-light">{item.count} reports</span>
                      </div>
                      <div className="h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="bg-blue-505 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(59,130,246,0.3)] bg-blue-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>

          {/* AI vs Manual Assignment Split */}
          <GlassCard className="p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">
              AI vs Manual Override Ratio
            </h2>
            <div className="space-y-3 pt-1 text-xs">
              <div className="flex justify-between mb-1 text-[11px]">
                <span className="text-gray-400 flex items-center gap-1.5 font-light select-none">
                  <span className="w-2 h-2 bg-blue-500 rounded-full" />
                  AI Auto Assigned ({aiPercentage}%)
                </span>
                <span className="text-gray-400 flex items-center gap-1.5 font-light select-none">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Manually Assigned ({manualPercentage}%)
                </span>
              </div>
              <div className="h-3.5 bg-black/60 rounded-full overflow-hidden flex border border-white/5 p-0.5">
                <div
                  className="bg-blue-500 h-full rounded-l-full shadow-[0_0_6px_rgba(59,130,246,0.2)]"
                  style={{ width: `${aiPercentage}%` }}
                />
                <div
                  className="bg-emerald-500 h-full rounded-r-full shadow-[0_0_6px_rgba(16,185,129,0.2)]"
                  style={{ width: `${manualPercentage}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 font-semibold uppercase tracking-wider mt-1 px-1 select-none">
                <span>{charts.assignmentRatio.ai} cases</span>
                <span>{charts.assignmentRatio.manual} cases</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right column: Doctor Workload Index */}
        <div className="space-y-6">
          <GlassCard className="p-6 space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Doctor Workload Index</h2>
            <div className="space-y-4.5 pt-1">
              {charts.doctorWorkload.length === 0 ? (
                <p className="text-xs text-gray-500 italic text-center py-6">No physicians registered.</p>
              ) : (
                charts.doctorWorkload.map((doc: { name: string; specialty: string; activeReports: number }, idx: number) => {
                  let loadColor = "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]";
                  if (doc.activeReports >= 5) loadColor = "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]";
                  if (doc.activeReports >= 10) loadColor = "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]";

                  return (
                    <div key={idx} className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-gray-200 font-semibold">{doc.name}</span>
                          <span className="text-[10px] text-gray-505 font-light text-gray-550">{doc.specialty}</span>
                        </div>
                        <span className="text-gray-400 font-medium mt-1">{doc.activeReports} active</span>
                      </div>
                      <div className="h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5">
                        <div
                          className={`h-full rounded-full ${loadColor}`}
                          style={{ width: `${Math.min((doc.activeReports / 12) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Bottom Section: Audit Log Feed */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white tracking-tight px-2">
          Recent Administrative Operations Feed
        </h2>
        
        <GlassTable headers={["Admin", "Action Type", "Target Details", "Time"]}>
          {recentActivity.length === 0 ? (
            <GlassTableRow>
              <GlassTableCell colSpan={4} className="text-center text-gray-500 italic">
                No admin activity logged.
              </GlassTableCell>
            </GlassTableRow>
          ) : (
            recentActivity.map((log: any, idx: number) => {
              let badgeVariant: "neutral" | "info" | "success" | "warning" | "danger" = "neutral";
              if (log.action === "ASSIGN_DOCTOR") badgeVariant = "info";
              if (log.action === "RE_ANALYZE") badgeVariant = "warning";
              if (log.action === "RE_EXTRACT") badgeVariant = "warning";
              if (log.action === "CREATE_DOCTOR") badgeVariant = "success";
              if (log.action === "DELETE_DOCTOR") badgeVariant = "danger";

              return (
                <GlassTableRow key={log.id} delay={idx * 0.04}>
                  <GlassTableCell className="font-semibold text-white">
                    {log.adminName}
                  </GlassTableCell>
                  <GlassTableCell>
                    <GlassBadge variant={badgeVariant}>
                      {log.action}
                    </GlassBadge>
                  </GlassTableCell>
                  <GlassTableCell className="font-mono text-[11px] text-gray-400 max-w-md truncate font-light">
                    {log.newValue ? log.newValue : log.oldValue ? `Diff: ${log.oldValue}` : "N/A"}
                  </GlassTableCell>
                  <GlassTableCell className="text-right text-gray-500 font-light">
                    {formatDate(log.timestamp)}
                  </GlassTableCell>
                </GlassTableRow>
              );
            })
          )}
        </GlassTable>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

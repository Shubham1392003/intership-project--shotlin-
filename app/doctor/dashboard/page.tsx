"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, ClipboardList, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import GlassTable, { GlassTableRow, GlassTableCell } from "@/components/glass/GlassTable";
import GlassBadge from "@/components/glass/GlassBadge";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function DoctorDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/doctor/dashboard")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData(resData.stats);
        } else {
          setError(resData.error || "Failed to load dashboard.");
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <div className="h-9 w-64 bg-white/5 rounded-xl animate-pulse" />
          <div className="h-4 w-96 bg-white/5 rounded-xl animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <GlassCard key={i} className="h-28 animate-pulse p-6" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <GlassCard className="p-6 border-red-500/10">
        <p className="font-semibold text-white">Error loading dashboard</p>
        <p className="text-sm text-red-400 mt-1">{error}</p>
      </GlassCard>
    );
  }

  const { cards, charts, recentAssigned } = data;

  const chartData = [
    { name: "Pending", value: charts.statusRatio.pending || 0, color: "#3b82f6" },
    { name: "Reviewed", value: charts.statusRatio.reviewed || 0, color: "#10b981" },
  ];

  const totalReviews = (charts.statusRatio.pending || 0) + (charts.statusRatio.reviewed || 0);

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
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
          Welcome back, <span className="font-serif italic text-blue-400">Doctor</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1.5 font-light">Here is the overview of your assigned reports.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          title="Assigned Reports"
          value={cards.assignedReports}
          icon={FileText}
          color="text-blue-400"
          glowColor="rgba(59, 130, 246, 0.03)"
        />
        <MetricCard
          title="Pending Reviews"
          value={cards.pendingReviews}
          icon={ClipboardList}
          color="text-amber-400"
          glowColor="rgba(245, 158, 11, 0.03)"
        />
        <MetricCard
          title="Reviewed Reports"
          value={cards.reviewedReports}
          icon={CheckCircle}
          color="text-emerald-400"
          glowColor="rgba(16, 185, 129, 0.03)"
        />
        <MetricCard
          title="High Urgency"
          value={cards.highUrgency}
          icon={AlertTriangle}
          color="text-red-400"
          glowColor="rgba(239, 68, 68, 0.03)"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-lg font-semibold text-white tracking-tight">Recent Assigned Reports</h2>
              <Link href="/doctor/assigned-reports" className="text-xs text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4 flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentAssigned.length === 0 ? (
              <GlassCard className="text-center py-12 text-gray-500 font-light border-dashed">
                No assigned reports yet.
              </GlassCard>
            ) : (
              <GlassTable headers={["Patient", "Urgency", "Status", ""]}>
                {recentAssigned.map((report: any, idx: number) => {
                  const aiLog = report.aiAnalysisLogs?.[0];
                  const urgency = aiLog?.urgency || "LOW";
                  return (
                    <GlassTableRow key={report.id} delay={idx * 0.04}>
                      <GlassTableCell className="font-medium text-white">
                        {report.patient?.user?.fullName || "Unknown"}
                      </GlassTableCell>
                      <GlassTableCell>
                        {getUrgencyBadge(urgency)}
                      </GlassTableCell>
                      <GlassTableCell className="text-gray-400">
                        {report.status.replace(/_/g, " ")}
                      </GlassTableCell>
                      <GlassTableCell className="text-right">
                        <GlassButton href={`/doctor/reports/${report.id}`} variant="secondary" className="h-8 px-3 text-xs inline-flex">
                          Review
                        </GlassButton>
                      </GlassTableCell>
                    </GlassTableRow>
                  );
                })}
              </GlassTable>
            )}
          </div>
        </div>

        {/* Sidebar Analytics Area */}
        <div className="space-y-6">
          <GlassCard className="p-6 flex flex-col gap-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Pending vs Reviewed</h2>
            
            {totalReviews === 0 ? (
              <div className="text-center py-8 text-gray-500 font-light">No records to analyze</div>
            ) : (
              <div className="flex flex-col gap-4 items-center">
                <div className="w-full h-48 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(0,0,0,0.85)",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: "12px",
                          fontSize: "12px",
                          color: "#fff"
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  {/* Inside Center Text */}
                  <div className="absolute flex flex-col items-center justify-center select-none pointer-events-none">
                    <span className="text-2xl font-light text-white">{totalReviews}</span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Total</span>
                  </div>
                </div>

                <div className="w-full space-y-2.5">
                  <div className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Pending
                    </span>
                    <span className="font-semibold text-white">{charts.statusRatio.pending}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs py-1.5">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Reviewed
                    </span>
                    <span className="font-semibold text-white">{charts.statusRatio.reviewed}</span>
                  </div>
                </div>
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-all duration-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none mb-4">Weekly Inflow</h2>
            <div className="text-center py-6">
              <span className="text-5xl font-light text-blue-400">{charts.weeklyAssigned}</span>
              <p className="text-xs text-gray-500 mt-3 font-light leading-relaxed">
                New clinical reports assigned in the last 7 days.
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, color, glowColor }: any) {
  return (
    <GlassCard className="p-6 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-xl group-hover:scale-125 transition-all duration-500`} style={{ backgroundColor: glowColor }} />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider select-none">{title}</p>
          <p className={`text-4xl font-light mt-3 text-white`}>{value}</p>
        </div>
        <div className={`p-3 rounded-xl bg-white/5 border border-white/10 ${color}`}>
          <Icon className={`w-5 h-5`} />
        </div>
      </div>
    </GlassCard>
  );
}

export const dynamic = "force-dynamic";

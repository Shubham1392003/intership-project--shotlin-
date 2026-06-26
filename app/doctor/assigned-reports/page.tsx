"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput, GlassSelect } from "@/components/glass/GlassInput";
import GlassTable, { GlassTableRow, GlassTableCell } from "@/components/glass/GlassTable";
import GlassBadge from "@/components/glass/GlassBadge";

export default function AssignedReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [urgency, setUrgency] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        ...(search && { search }),
        ...(status && { status }),
        ...(urgency && { urgency }),
      });
      const res = await fetch(`/api/doctor/reports?${query}`);
      const data = await res.json();
      if (data.success) {
        setReports(data.reports);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [page, status, urgency]); // Refetch on filter/page change

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchReports();
  };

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "DOCTOR_ASSIGNED":
      case "WAITING_REVIEW":
        return <GlassBadge variant="info">Pending Review</GlassBadge>;
      case "COMPLETED":
        return <GlassBadge variant="success">Reviewed</GlassBadge>;
      case "WAITING_FOR_ADMIN":
        return <GlassBadge variant="danger">Escalated</GlassBadge>;
      default:
        return <GlassBadge variant="neutral">{status.replace(/_/g, " ")}</GlassBadge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
          Assigned <span className="font-serif italic text-blue-400">Reports</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1.5 font-light">Review and manage your assigned patient cases.</p>
      </div>

      <div className="space-y-6">
        {/* Search and Filters */}
        <form
          onSubmit={handleSearch}
          className="liquid-glass rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center"
        >
          <div className="flex-1 relative flex items-center">
            <Search className="absolute left-4 w-4 h-4 text-gray-500 pointer-events-none" />
            <GlassInput
              type="text"
              placeholder="Search patient or symptoms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11"
            />
          </div>

          <div className="w-full md:w-48">
            <GlassSelect
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              options={[
                { value: "", label: "All Statuses" },
                { value: "DOCTOR_ASSIGNED", label: "Pending Review" },
                { value: "COMPLETED", label: "Reviewed / Completed" },
                { value: "WAITING_FOR_ADMIN", label: "Escalated" },
              ]}
            />
          </div>

          <div className="w-full md:w-48">
            <GlassSelect
              value={urgency}
              onChange={(e) => { setUrgency(e.target.value); setPage(1); }}
              options={[
                { value: "", label: "All Urgencies" },
                { value: "LOW", label: "Low" },
                { value: "MEDIUM", label: "Medium" },
                { value: "HIGH", label: "High" },
                { value: "CRITICAL", label: "Critical" },
              ]}
            />
          </div>

          <GlassButton type="submit" variant="primary" className="h-11 px-6">
            Apply Search
          </GlassButton>
        </form>

        {/* Data Table */}
        <div className="space-y-6">
          {loading ? (
            <GlassCard className="text-center py-20 text-gray-500 font-light border-dashed">
              <div className="flex flex-col items-center justify-center gap-4">
                <span className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                <span>Loading reports...</span>
              </div>
            </GlassCard>
          ) : reports.length === 0 ? (
            <GlassCard className="text-center py-20 text-gray-500 font-light border-dashed">
              No assigned reports found matching criteria.
            </GlassCard>
          ) : (
            <div className="space-y-6">
              <GlassTable headers={["Patient", "Age/Gender", "Suggested Specialty", "Urgency", "Status", ""]}>
                {reports.map((report, idx) => {
                  const aiLog = report.aiAnalysisLogs?.[0];
                  const urgencyLevel = aiLog?.urgency || "LOW";
                  const category = aiLog?.suggestedCategory || "GENERAL_PHYSICIAN";
                  return (
                    <GlassTableRow key={report.id} delay={idx * 0.04}>
                      <GlassTableCell>
                        <p className="font-semibold text-white">{report.patient?.user?.fullName}</p>
                        <p className="text-xs text-gray-500 mt-1 truncate max-w-[200px] font-light">
                          {report.symptoms}
                        </p>
                      </GlassTableCell>
                      <GlassTableCell className="text-gray-300 font-light">
                        {report.patient?.age} yrs / {report.patient?.gender}
                      </GlassTableCell>
                      <GlassTableCell className="text-gray-400 font-light">
                        {category.replace(/_/g, " ")}
                      </GlassTableCell>
                      <GlassTableCell>
                        {getUrgencyBadge(urgencyLevel)}
                      </GlassTableCell>
                      <GlassTableCell>
                        {getStatusBadge(report.status)}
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-2 pt-2">
                  <span className="text-xs text-gray-500 font-light font-sans">
                    Showing Page {page} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <GlassButton
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      variant="secondary"
                      className="h-8 px-3 text-xs"
                    >
                      Previous
                    </GlassButton>
                    <GlassButton
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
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
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

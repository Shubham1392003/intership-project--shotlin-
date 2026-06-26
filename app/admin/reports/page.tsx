import React from "react";
import { adminService } from "@/services/admin/admin.service";
import { doctorService } from "@/services/doctor/doctor.service";
import Link from "next/link";
import { formatDate } from "@/utils/helpers";
import ExportCsvButton from "./ExportCsvButton";
import { ReportStatus, DoctorCategory, UrgencyLevel } from "@/app/generated/prisma/client";
import GlassButton from "@/components/glass/GlassButton";
import GlassBadge from "@/components/glass/GlassBadge";

const statusLabels: Record<ReportStatus, string> = {
  UPLOADED: "Uploaded",
  PENDING: "Pending OCR",
  OCR_COMPLETED: "Transcript Ready",
  AI_ANALYZING: "AI Analyzing",
  DOCTOR_ASSIGNED: "Physician Assigned",
  WAITING_FOR_ADMIN: "Admin Queue",
  WAITING_REVIEW: "Under Review",
  COMPLETED: "Completed",
};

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

const urgencyLabels: Record<UrgencyLevel, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

interface PageProps {
  searchParams: Promise<{
    status?: string;
    category?: string;
    doctorId?: string;
    urgency?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function AdminReportsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const status = (resolvedParams.status as ReportStatus) || undefined;
  const category = (resolvedParams.category as DoctorCategory) || undefined;
  const doctorId = resolvedParams.doctorId || undefined;
  const urgency = (resolvedParams.urgency as UrgencyLevel) || undefined;
  const startDate = resolvedParams.startDate || undefined;
  const endDate = resolvedParams.endDate || undefined;
  const search = resolvedParams.search || "";
  const page = parseInt(resolvedParams.page || "1") || 1;

  // Query reports and doctors list for filter dropdown
  const [reportsData, doctorsData] = await Promise.all([
    adminService.getReports({
      status,
      category,
      doctorId,
      urgency,
      startDate,
      endDate,
      search,
      page,
      limit: 10,
    }),
    doctorService.getDoctorsList(),
  ]);

  const { reports, pagination } = reportsData;
  const doctors = doctorsData;

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case "UPLOADED":
        return <GlassBadge variant="neutral">Uploaded</GlassBadge>;
      case "PENDING":
      case "OCR_COMPLETED":
        return <GlassBadge variant="warning">Pending OCR</GlassBadge>;
      case "AI_ANALYZING":
        return <GlassBadge variant="info" className="animate-pulse">AI Analyzing</GlassBadge>;
      case "DOCTOR_ASSIGNED":
        return <GlassBadge variant="info">Physician Assigned</GlassBadge>;
      case "WAITING_FOR_ADMIN":
        return <GlassBadge variant="danger" className="animate-pulse">Admin Queue</GlassBadge>;
      case "WAITING_REVIEW":
        return <GlassBadge variant="warning">Under Review</GlassBadge>;
      case "COMPLETED":
        return <GlassBadge variant="success">Completed</GlassBadge>;
      default:
        return <GlassBadge variant="neutral">{status}</GlassBadge>;
    }
  };

  const getUrgencyBadge = (urgency: UrgencyLevel | null) => {
    if (!urgency) return <span className="text-gray-500 italic text-xs font-light">Pending</span>;
    switch (urgency) {
      case "LOW":
        return <GlassBadge variant="success">Low</GlassBadge>;
      case "MEDIUM":
        return <GlassBadge variant="warning">Medium</GlassBadge>;
      case "HIGH":
        return <GlassBadge variant="danger">High</GlassBadge>;
      case "CRITICAL":
        return <GlassBadge variant="danger" className="animate-pulse">Critical</GlassBadge>;
      default:
        return <GlassBadge variant="neutral">{urgency}</GlassBadge>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
            Clinical Medical <span className="font-serif italic text-blue-400">Records</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1.5 font-light">
            Filter, audit, reanalyze, and override doctor assignments.
          </p>
        </div>
        <div className="flex gap-3">
          <ExportCsvButton reports={reports} />
        </div>
      </div>

      {/* Advanced Filter Console */}
      <div className="liquid-glass rounded-2xl p-6 shadow-xl">
        <form className="grid grid-cols-1 md:grid-cols-4 gap-6" action="/admin/reports" method="GET">
          {/* Search bar */}
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              Search Keywords
            </label>
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search patient, symptoms, or transcript..."
              className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 text-sm"
            />
          </div>

          {/* Status filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              Report Status
            </label>
            <select
              name="status"
              defaultValue={status || ""}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 cursor-pointer text-sm"
            >
              <option value="" className="bg-black text-white">All Statuses</option>
              {Object.entries(statusLabels).map(([key, label]) => (
                <option key={key} value={key} className="bg-black text-white">
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Category filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              Specialty Category
            </label>
            <select
              name="category"
              defaultValue={category || ""}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 cursor-pointer text-sm"
            >
              <option value="" className="bg-black text-white">All Categories</option>
              {Object.entries(categoryLabels).map(([key, label]) => (
                <option key={key} value={key} className="bg-black text-white">
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Doctor filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              Assigned Physician
            </label>
            <select
              name="doctorId"
              defaultValue={doctorId || ""}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 cursor-pointer text-sm"
            >
              <option value="" className="bg-black text-white">All Doctors</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id} className="bg-black text-white">
                  {doc.user.fullName} ({categoryLabels[doc.category]})
                </option>
              ))}
            </select>
          </div>

          {/* Urgency filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              Urgency Level
            </label>
            <select
              name="urgency"
              defaultValue={urgency || ""}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 cursor-pointer text-sm"
            >
              <option value="" className="bg-black text-white">All Levels</option>
              {Object.entries(urgencyLabels).map(([key, label]) => (
                <option key={key} value={key} className="bg-black text-white">
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              From Date
            </label>
            <input
              type="date"
              name="startDate"
              defaultValue={startDate || ""}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 font-mono text-sm"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
              To Date
            </label>
            <input
              type="date"
              name="endDate"
              defaultValue={endDate || ""}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 font-mono text-sm"
            />
          </div>

          {/* Action button bar */}
          <div className="md:col-span-4 flex justify-end gap-3 pt-2">
            <GlassButton
              href="/admin/reports"
              variant="secondary"
              className="px-5 py-2.5 h-10 text-xs font-semibold"
            >
              Clear Filters
            </GlassButton>
            <GlassButton
              type="submit"
              variant="primary"
              className="px-6 py-2.5 h-10 text-xs font-semibold"
            >
              Apply Filter
            </GlassButton>
          </div>
        </form>
      </div>

      {/* Reports Table Grid */}
      <div className="w-full overflow-x-auto rounded-2xl liquid-glass shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.01]">
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Patient</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Uploaded Date</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">AI Category</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Urgency</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Current Status</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">Assigned Doctor</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-500 italic text-sm">
                  No medical records matching active filters.
                </td>
              </tr>
            ) : (
              reports.map((report) => {
                return (
                  <tr key={report.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="px-6 py-4.5 text-sm">
                      <div className="font-semibold text-white">{report.patientName}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{report.patientEmail}</div>
                    </td>
                    <td className="px-6 py-4.5 text-sm text-gray-400">{formatDate(report.uploadedAt)}</td>
                    <td className="px-6 py-4.5 text-sm text-gray-300">
                      {report.suggestedCategory
                        ? categoryLabels[report.suggestedCategory as DoctorCategory]
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4.5 text-sm">
                      {getUrgencyBadge(report.urgency as UrgencyLevel)}
                    </td>
                    <td className="px-6 py-4.5 text-sm">
                      {getStatusBadge(report.status as ReportStatus)}
                    </td>
                    <td className="px-6 py-4.5 text-sm text-gray-300 font-medium">
                      {report.assignedDoctorName || (
                        <span className="text-gray-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4.5 text-sm text-right">
                      <GlassButton
                        href={`/admin/reports/${report.id}`}
                        variant="secondary"
                        className="px-3.5 py-1.5 h-8 text-xs font-semibold"
                      >
                        Manage Record
                      </GlassButton>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Pagination bar */}
        {pagination.totalPages > 1 && (
          <div className="border-t border-white/5 px-6 py-4 bg-white/[0.01] flex items-center justify-between text-xs text-gray-400 font-semibold uppercase tracking-wider">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} reports total)
            </span>
            <div className="flex gap-2">
              <GlassButton
                href={`/admin/reports?status=${status || ""}&category=${category || ""}&doctorId=${doctorId || ""}&urgency=${urgency || ""}&startDate=${startDate || ""}&endDate=${endDate || ""}&search=${encodeURIComponent(search)}&page=${Math.max(1, page - 1)}`}
                variant="secondary"
                className={`px-4 py-1.5 h-8 text-xs font-semibold ${page <= 1 ? "opacity-55 pointer-events-none" : ""}`}
              >
                Previous
              </GlassButton>
              <GlassButton
                href={`/admin/reports?status=${status || ""}&category=${category || ""}&doctorId=${doctorId || ""}&urgency=${urgency || ""}&startDate=${startDate || ""}&endDate=${endDate || ""}&search=${encodeURIComponent(search)}&page=${Math.min(pagination.totalPages, page + 1)}`}
                variant="secondary"
                className={`px-4 py-1.5 h-8 text-xs font-semibold ${page >= pagination.totalPages ? "opacity-55 pointer-events-none" : ""}`}
              >
                Next
              </GlassButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

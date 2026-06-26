import React from "react";
import { adminService } from "@/services/admin/admin.service";
import { formatDate } from "@/utils/helpers";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput } from "@/components/glass/GlassInput";
import GlassTable, { GlassTableRow, GlassTableCell } from "@/components/glass/GlassTable";
import GlassBadge from "@/components/glass/GlassBadge";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
}

export default async function AdminPatientsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const search = resolvedParams.search || "";
  const page = parseInt(resolvedParams.page || "1") || 1;

  const data = await adminService.getPatients({ search, page, limit: 10 });
  const { patients, pagination } = data;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
          Patient <span className="font-serif italic text-blue-400">Accounts</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1.5 font-light">
          Manage patients database, view report history and stats.
        </p>
      </div>

      {/* Search Input Controller */}
      <GlassCard className="p-4">
        <form className="w-full flex gap-3" action="/admin/patients" method="GET">
          <GlassInput
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Search patients by name or email address..."
            className="flex-1"
          />
          <GlassButton
            type="submit"
            variant="primary"
            className="h-11 px-6 text-xs font-semibold"
          >
            Search
          </GlassButton>
          {search && (
            <GlassButton href="/admin/patients" variant="secondary" className="h-11 px-4 text-xs font-semibold">
              Clear
            </GlassButton>
          )}
        </form>
      </GlassCard>

      {/* Data Table */}
      <div className="space-y-6">
        {patients.length === 0 ? (
          <GlassCard className="text-center py-16 text-gray-500 font-light border-dashed">
            No patient records found.
          </GlassCard>
        ) : (
          <div className="space-y-6">
            <GlassTable headers={["Name / Email", "Age / Gender", "Phone", "Total Reports", "Last Upload Date", ""]}>
              {patients.map((patient: any, idx: number) => (
                <GlassTableRow key={patient.id} delay={idx * 0.04}>
                  <GlassTableCell>
                    <div className="font-semibold text-white text-sm">{patient.name}</div>
                    <div className="text-[10px] text-gray-500 font-light mt-0.5">{patient.email}</div>
                  </GlassTableCell>
                  <GlassTableCell className="text-gray-300 font-light">
                    {patient.age} yrs / {patient.gender}
                  </GlassTableCell>
                  <GlassTableCell className="text-gray-400 font-mono font-light">{patient.phone}</GlassTableCell>
                  <GlassTableCell>
                    <GlassBadge variant="neutral">
                      {`${patient.totalReports} reports`}
                    </GlassBadge>
                  </GlassTableCell>
                  <GlassTableCell className="text-gray-500 font-light">
                    {patient.lastUpload ? formatDate(patient.lastUpload) : "Never uploaded"}
                  </GlassTableCell>
                  <GlassTableCell className="text-right">
                    <GlassButton
                      href={`/admin/reports?search=${encodeURIComponent(patient.name)}`}
                      variant="secondary"
                      className="h-8 px-3 text-[10px]"
                    >
                      View Reports
                    </GlassButton>
                  </GlassTableCell>
                </GlassTableRow>
              ))}
            </GlassTable>

            {/* Pagination Footer */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-2 pt-2">
                <span className="text-xs text-gray-500 font-light font-sans">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} patients total)
                </span>
                <div className="flex gap-2">
                  <GlassButton
                    href={page > 1 ? `/admin/patients?search=${encodeURIComponent(search)}&page=${Math.max(1, page - 1)}` : undefined}
                    variant="secondary"
                    disabled={page <= 1}
                    className="h-8 px-3 text-xs"
                  >
                    Previous
                  </GlassButton>
                  <GlassButton
                    href={page < pagination.totalPages ? `/admin/patients?search=${encodeURIComponent(search)}&page=${Math.min(pagination.totalPages, page + 1)}` : undefined}
                    variant="secondary"
                    disabled={page >= pagination.totalPages}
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
  );
}

export const dynamic = "force-dynamic";

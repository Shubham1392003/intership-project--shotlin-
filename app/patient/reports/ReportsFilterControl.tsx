"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GlassInput, GlassSelect } from "@/components/glass/GlassInput";
import GlassButton from "@/components/glass/GlassButton";
import { Search } from "lucide-react";

const REPORT_STATUSES = [
  "UPLOADED",
  "PENDING",
  "OCR_COMPLETED",
  "AI_ANALYZING",
  "DOCTOR_ASSIGNED",
  "WAITING_FOR_ADMIN",
  "WAITING_REVIEW",
  "COMPLETED",
] as const;

const STATUS_LABELS: Record<(typeof REPORT_STATUSES)[number], string> = {
  UPLOADED: "Uploaded",
  PENDING: "Pending OCR",
  OCR_COMPLETED: "Transcript Ready",
  AI_ANALYZING: "AI Analyzing",
  DOCTOR_ASSIGNED: "Physician Assigned",
  WAITING_FOR_ADMIN: "Admin Queue",
  WAITING_REVIEW: "Under Review",
  COMPLETED: "Completed",
};

interface ReportsFilterControlProps {
  currentSearch: string;
  currentStatus: string;
}

export default function ReportsFilterControl({
  currentSearch,
  currentStatus,
}: ReportsFilterControlProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(currentSearch);
  const [status, setStatus] = useState(currentStatus);

  const handleFilterChange = (newSearch: string, newStatus: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (newSearch) {
      params.set("search", newSearch);
    } else {
      params.delete("search");
    }

    if (newStatus) {
      params.set("status", newStatus);
    } else {
      params.delete("status");
    }

    // Reset page to 1 when changing search filters
    params.set("page", "1");

    router.push(`/patient/reports?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange(search, status);
  };

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="liquid-glass rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center"
    >
      {/* Symptoms Search Input */}
      <div className="flex-1 relative flex items-center">
        <Search className="absolute left-4 w-4 h-4 text-gray-500 pointer-events-none" />
        <GlassInput
          type="text"
          placeholder="Search symptoms or transcripts keywords..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11"
        />
      </div>

      {/* Status Dropdown Filter */}
      <div className="w-full md:w-56">
        <GlassSelect
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            handleFilterChange(search, e.target.value);
          }}
          options={[
            { value: "", label: "All Statuses" },
            ...REPORT_STATUSES.map((state) => ({
              value: state,
              label: STATUS_LABELS[state] || state,
            })),
          ]}
        />
      </div>

      {/* Trigger Button */}
      <GlassButton
        type="submit"
        variant="secondary"
        className="h-11 px-5"
      >
        Apply Search
      </GlassButton>
    </form>
  );
}

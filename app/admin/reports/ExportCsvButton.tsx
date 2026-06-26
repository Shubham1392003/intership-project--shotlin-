"use client";

import React from "react";

interface ExportCsvButtonProps {
  reports: Array<{
    patientName: string;
    patientEmail: string;
    uploadedAt: any;
    status: string;
    assignedDoctorName: string | null;
    suggestedCategory: string | null;
    urgency: string | null;
    symptoms: string;
  }>;
}

export default function ExportCsvButton({ reports }: ExportCsvButtonProps) {
  const handleExport = () => {
    if (reports.length === 0) return;

    const headers = [
      "Patient Name",
      "Patient Email",
      "Upload Date",
      "Status",
      "Assigned Doctor",
      "Suggested Category",
      "Urgency Level",
      "Symptoms Description",
    ];

    const rows = reports.map((r) => [
      r.patientName,
      r.patientEmail,
      new Date(r.uploadedAt).toLocaleString(),
      r.status,
      r.assignedDoctorName || "Awaiting Assignment",
      r.suggestedCategory || "N/A",
      r.urgency || "N/A",
      r.symptoms.replace(/"/g, '""'), // Escape double quotes for CSV
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.map((val) => `"${val}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `clinical-reports-export-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={handleExport}
      disabled={reports.length === 0}
      className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-xs font-bold rounded-lg border border-slate-800 hover:border-slate-700 transition-all text-slate-300 cursor-pointer active:scale-95 disabled:opacity-50"
    >
      Export CSV
    </button>
  );
}

import React from "react";
import { doctorService } from "@/services/doctor/doctor.service";
import AddDoctorWizard from "./AddDoctorWizard";
import GlassCard from "@/components/glass/GlassCard";
import GlassBadge from "@/components/glass/GlassBadge";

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

export default async function AdminDoctorsPage() {
  const doctors = await doctorService.getDoctorsList();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
            Physicians <span className="font-serif italic text-blue-400">Directory</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1.5 font-light">
            Manage hospital doctors, categories, and active statuses.
          </p>
        </div>
        <div className="flex justify-start sm:justify-end">
          <AddDoctorWizard />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.length === 0 ? (
          <GlassCard className="col-span-full py-16 text-center text-gray-500 font-light border-dashed">
            No doctors are registered yet.
          </GlassCard>
        ) : (
          doctors.map((doc, idx) => (
            <GlassCard key={doc.id} className="p-6 flex flex-col justify-between gap-6" delay={idx * 0.04}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-gray-300 select-none">
                    {doc.user.fullName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{doc.user.fullName}</h3>
                    <p className="text-xs text-gray-500 font-light mt-0.5">{doc.user.email}</p>
                  </div>
                </div>
                
                {doc.availabilityStatus === "AVAILABLE" ? (
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                ) : doc.availabilityStatus === "BUSY" ? (
                  <span className="w-2.5 h-2.5 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                ) : (
                  <span className="w-2.5 h-2.5 bg-gray-600 rounded-full" />
                )}
              </div>

              <div className="space-y-2.5 text-xs border-t border-white/5 pt-4">
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-wider font-semibold text-[10px] select-none">Category</span>
                  <span className="text-gray-300 font-light">{categoryLabels[doc.category] || doc.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-wider font-semibold text-[10px] select-none">Specialization</span>
                  <span className="text-gray-300 font-light">{doc.specialization}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-wider font-semibold text-[10px] select-none">Hospital</span>
                  <span className="text-gray-300 font-light">{doc.hospitalName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-wider font-semibold text-[10px] select-none">Experience</span>
                  <span className="text-gray-350 font-light">{doc.experienceYears} Years</span>
                </div>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
export const dynamic = "force-dynamic";

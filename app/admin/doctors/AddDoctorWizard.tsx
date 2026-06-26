"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "@/components/glass/GlassInput";
import { Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type DoctorCategory =
  | "GENERAL_PHYSICIAN"
  | "CARDIOLOGIST"
  | "NEUROLOGIST"
  | "PEDIATRICIAN"
  | "DERMATOLOGIST"
  | "ORTHOPEDIC"
  | "GYNECOLOGIST"
  | "ENT_SPECIALIST"
  | "DIABETOLOGIST"
  | "OTHER";

const DOCTOR_CATEGORIES: DoctorCategory[] = [
  "GENERAL_PHYSICIAN",
  "CARDIOLOGIST",
  "NEUROLOGIST",
  "PEDIATRICIAN",
  "DERMATOLOGIST",
  "ORTHOPEDIC",
  "GYNECOLOGIST",
  "ENT_SPECIALIST",
  "DIABETOLOGIST",
  "OTHER",
];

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

export default function AddDoctorWizard() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    category: "GENERAL_PHYSICIAN" as DoctorCategory,
    specialization: "",
    qualification: "",
    hospitalName: "",
    experienceYears: 1,
    bio: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create doctor.");
      }

      setIsOpen(false);
      setFormData({
        fullName: "",
        email: "",
        password: "",
        category: "GENERAL_PHYSICIAN",
        specialization: "",
        qualification: "",
        hospitalName: "",
        experienceYears: 1,
        bio: "",
      });
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <GlassButton
        onClick={() => setIsOpen(true)}
        variant="primary"
        className="h-10 text-xs font-semibold uppercase tracking-wider"
      >
        <Plus className="w-3.5 h-3.5" /> Register New Doctor
      </GlassButton>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl w-full"
            >
              <GlassCard className="p-6 md:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto" strong>
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h4 className="text-lg font-semibold text-white tracking-tight">Add New Physician</h4>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer p-1 rounded-lg hover:bg-white/5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <GlassInput
                      required
                      label="Full Name"
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    />
                    <GlassInput
                      required
                      label="Email Address"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    <GlassInput
                      required
                      label="Password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                    <GlassSelect
                      required
                      label="AI Category Mapping"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as DoctorCategory })}
                      options={DOCTOR_CATEGORIES.map((c) => ({
                        value: c,
                        label: categoryLabels[c] || c,
                      }))}
                    />
                    <GlassInput
                      required
                      label="Specialization"
                      type="text"
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      placeholder="e.g. Heart Surgeon"
                    />
                    <GlassInput
                      required
                      label="Qualification"
                      type="text"
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                      placeholder="e.g. MBBS, MD"
                    />
                    <GlassInput
                      required
                      label="Hospital Name"
                      type="text"
                      value={formData.hospitalName}
                      onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                    />
                    <GlassInput
                      required
                      label="Years of Experience"
                      type="number"
                      min="0"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  
                  <GlassTextarea
                    label="Bio"
                    rows={3}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="min-h-[100px]"
                  />

                  <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                    <GlassButton
                      type="button"
                      onClick={() => setIsOpen(false)}
                      disabled={loading}
                      variant="secondary"
                      className="px-5 h-10 text-xs"
                    >
                      Cancel
                    </GlassButton>
                    <GlassButton
                      type="submit"
                      disabled={loading}
                      variant="primary"
                      className="px-6 h-10 text-xs font-semibold"
                    >
                      {loading ? "Registering..." : "Register Doctor"}
                    </GlassButton>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

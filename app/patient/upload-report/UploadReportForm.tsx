"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UploadReportSchema, UploadReportInput } from "@/lib/validations/patient";
import SpaceBackground from "@/components/SpaceBackground";
import PatientHeader from "@/components/portal/PatientHeader";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput, GlassTextarea } from "@/components/glass/GlassInput";
import { UploadCloud, FileText, X } from "lucide-react";
import { motion } from "framer-motion";

interface UploadReportFormProps {
  user: {
    fullName: string;
  };
  profile: {
    age: number;
    gender: string;
    phone: string;
  };
}

export default function UploadReportForm({ user, profile }: UploadReportFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UploadReportInput>({
    resolver: zodResolver(UploadReportSchema),
  });

  const fileVal = watch("file");

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setValue("file", e.target.files[0], { shouldValidate: true });
    }
  };

  const onSubmit = async (data: UploadReportInput) => {
    setLoading(true);
    setServerError(null);

    const formData = new FormData();
    formData.append("symptoms", data.symptoms);
    formData.append("file", data.file);

    try {
      const response = await fetch("/api/reports/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to upload report");
      }

      router.push("/patient/reports");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload processing failed.";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col z-0 bg-black">
      <SpaceBackground />
      <PatientHeader userName={user.fullName} relation="Self" />

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
            Upload Medical <span className="font-serif italic text-blue-400">Record</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1.5 font-light">
            Provide a brief description of symptoms and upload clinical images or PDF documentation.
          </p>
        </div>

        {serverError && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-300">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Section 1: Read-Only Patient Demographics */}
          <GlassCard className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4 select-none">
              Patient Information (Auto-Filled)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Patient Name</label>
                <GlassInput
                  type="text"
                  value={user.fullName}
                  disabled
                  className="mt-1 opacity-60 cursor-not-allowed bg-white/5 border-white/5 text-gray-400 focus:bg-white/5 focus:border-white/5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Age</label>
                <GlassInput
                  type="text"
                  value={`${profile.age} years`}
                  disabled
                  className="mt-1 opacity-60 cursor-not-allowed bg-white/5 border-white/5 text-gray-400 focus:bg-white/5 focus:border-white/5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Gender</label>
                <GlassInput
                  type="text"
                  value={profile.gender}
                  disabled
                  className="mt-1 opacity-60 cursor-not-allowed bg-white/5 border-white/5 text-gray-400 focus:bg-white/5 focus:border-white/5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Phone Contact</label>
                <GlassInput
                  type="text"
                  value={profile.phone}
                  disabled
                  className="mt-1 opacity-60 cursor-not-allowed bg-white/5 border-white/5 text-gray-400 focus:bg-white/5 focus:border-white/5"
                />
              </div>
            </div>
          </GlassCard>

          {/* Section 2: Upload Inputs */}
          <GlassCard className="p-6 flex flex-col gap-6">
            {/* Symptoms Field */}
            <GlassTextarea
              id="symptoms"
              label="Symptoms & Clinical Description"
              placeholder="Describe symptoms, duration, intensity, or any details to help the AI and assigning physician (e.g. Sharp pain in lower right quadrant of abdomen for 12 hours accompanied by mild nausea)..."
              error={errors.symptoms?.message}
              {...register("symptoms")}
              className="min-h-[120px]"
            />

            {/* Document File Select */}
            <div className="flex flex-col gap-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none">
                Upload Clinical Attachment
              </label>
              
              <div className="relative border border-dashed border-white/10 hover:border-white/20 bg-white/[0.01] hover:bg-white/[0.02] rounded-xl p-8 flex flex-col items-center justify-center text-center group cursor-pointer transition-all duration-300">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={onFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                
                <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-gray-400 mb-4 group-hover:scale-105 transition-all duration-300">
                  <UploadCloud className="w-5 h-5 text-gray-300" />
                </div>
                
                {fileVal ? (
                  <div className="relative z-20">
                    <p className="text-sm font-semibold text-blue-400 flex items-center justify-center gap-1.5">
                      <FileText className="w-4 h-4" /> {fileVal.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(fileVal.size / (1024 * 1024)).toFixed(2)} MB • {fileVal.type}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-semibold text-gray-300">
                      Click to choose or drag-and-drop report
                    </p>
                    <p className="text-xs text-gray-500 mt-1.5 font-light">
                      Supported extensions: PDF, PNG, JPG, JPEG (Max Size 10MB)
                    </p>
                  </div>
                )}
              </div>

              {errors.file && (
                <span className="text-xs text-red-400 mt-1">
                  {errors.file.message?.toString()}
                </span>
              )}
            </div>
          </GlassCard>

          {/* Submit Action Container */}
          <div className="flex gap-4">
            <GlassButton href="/patient/dashboard" variant="secondary" className="flex-1 h-12">
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              variant="primary"
              loading={loading}
              className="flex-1 h-12 text-sm"
            >
              {loading ? "Uploading & Analyzing Document..." : "Submit and Process"}
            </GlassButton>
          </div>
        </form>
      </main>
    </div>
  );
}
export const dynamic = "force-dynamic";

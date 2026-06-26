"use client";

import React, { useEffect, useState } from "react";
import { User, Phone, CheckCircle2, UserCircle2, BriefcaseMedical } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "@/components/glass/GlassInput";

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    availabilityStatus: "",
    bio: "",
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user && data.user.doctorProfile) {
          setProfile(data.user.doctorProfile);
          setFormData({
            fullName: data.user.fullName || "",
            phone: data.user.doctorProfile.phone || "",
            availabilityStatus: data.user.doctorProfile.availabilityStatus || "AVAILABLE",
            bio: data.user.doctorProfile.bio || "",
          });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/doctor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setMessage({ type: "success", text: "Profile updated successfully!" });
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update profile." });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
        <span className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        <span>Loading profile...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-md mx-auto pt-20">
        <GlassCard className="p-8 text-center flex flex-col gap-6">
          <p className="text-sm text-gray-400 font-light">Profile data not found.</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white">
          Doctor <span className="font-serif italic text-blue-400">Profile</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1.5 font-light">Manage your personal and professional information.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Info Column */}
        <div className="md:col-span-1 space-y-6">
          <GlassCard className="p-6 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mb-4 select-none">
              <UserCircle2 className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-white">{formData.fullName}</h3>
            <p className="text-blue-400 text-xs font-semibold uppercase tracking-wider mt-1.5 select-none">
              {profile.category.replace(/_/g, " ")}
            </p>
            
            <div className="mt-8 space-y-4 text-left w-full border-t border-white/5 pt-6 text-xs">
              <div className="flex items-center gap-3 text-gray-300">
                <BriefcaseMedical className="w-4 h-4 text-gray-500" />
                <span className="font-light">{profile.specialization}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <span className="w-4 h-4 text-gray-500 font-bold flex items-center justify-center">Exp</span>
                <span className="font-light">{profile.experienceYears} Years</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <span className="w-4 h-4 text-gray-500 font-bold flex items-center justify-center">HQ</span>
                <span className="font-light">{profile.hospitalName}</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Edit Column */}
        <div className="md:col-span-2">
          <GlassCard className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 select-none mb-6">
              Update Information
            </h2>
            
            {message.text && (
              <div className={`p-4 rounded-xl mb-6 text-xs flex items-center gap-2 ${
                message.type === "success" 
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300" 
                  : "bg-red-500/10 border border-red-500/20 text-red-300"
              }`}>
                {message.type === "success" && <CheckCircle2 className="w-4 h-4" />}
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="relative">
                  <User className="absolute left-4 top-9.5 w-4 h-4 text-gray-500 pointer-events-none" />
                  <GlassInput
                    label="Full Name"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="pl-11"
                  />
                </div>

                <div className="relative">
                  <Phone className="absolute left-4 top-9.5 w-4 h-4 text-gray-500 pointer-events-none" />
                  <GlassInput
                    label="Phone Number"
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 234 567 890"
                    className="pl-11"
                  />
                </div>
              </div>

              <GlassSelect
                label="Availability Status"
                name="availabilityStatus"
                value={formData.availabilityStatus}
                onChange={handleChange}
                options={[
                  { value: "AVAILABLE", label: "Available (Taking new cases)" },
                  { value: "BUSY", label: "Busy (High workload)" },
                  { value: "ON_LEAVE", label: "On Leave" },
                  { value: "OFFLINE", label: "Offline" },
                ]}
              />

              <GlassTextarea
                label="Professional Bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={4}
                placeholder="Briefly describe your experience and background..."
                className="min-h-[120px]"
              />

              <div className="pt-2 flex justify-end">
                <GlassButton
                  type="submit"
                  disabled={saving}
                  variant="primary"
                  className="px-6 h-10 text-xs font-semibold"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </GlassButton>
              </div>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

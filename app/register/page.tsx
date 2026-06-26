"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RegisterSchema, RegisterInput } from "@/lib/validations/auth";
import SpaceBackground from "@/components/SpaceBackground";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "@/components/glass/GlassInput";
import { Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      relation: "Self",
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setLoading(true);
    setServerError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      router.push("/patient/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed.";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 z-0 bg-black">
      <SpaceBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl"
      >
        <GlassCard className="p-8 md:p-10 flex flex-col gap-8">
          <div className="text-center flex flex-col items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2 mb-2 select-none group">
              <Activity className="w-6 h-6 text-blue-400 group-hover:animate-pulse" />
              <span className="text-lg font-bold tracking-tight text-white">
                Aura<span className="text-blue-400 font-light">Health</span>
              </span>
            </Link>
            <h1 className="text-3xl font-light tracking-tight text-white">
              Create <span className="font-serif italic text-blue-400">Account</span>
            </h1>
            <p className="text-xs text-gray-400 uppercase tracking-wider">
              Register as a patient to route your medical files
            </p>
          </div>

          {serverError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-300">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassInput
                id="fullName"
                type="text"
                label="Full Name"
                placeholder="John Doe"
                error={errors.fullName?.message}
                {...register("fullName")}
              />

              <GlassInput
                id="email"
                type="email"
                label="Email Address"
                placeholder="john@example.com"
                error={errors.email?.message}
                {...register("email")}
              />

              <GlassInput
                id="password"
                type="password"
                label="Password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register("password")}
              />

              <GlassInput
                id="confirmPassword"
                type="password"
                label="Confirm Password"
                placeholder="••••••••"
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />

              <GlassInput
                id="age"
                type="number"
                label="Age"
                placeholder="30"
                error={errors.age?.message}
                {...register("age", { valueAsNumber: true })}
              />

              <GlassSelect
                id="gender"
                label="Gender"
                error={errors.gender?.message}
                options={[
                  { value: "", label: "Select Gender" },
                  { value: "Male", label: "Male" },
                  { value: "Female", label: "Female" },
                  { value: "Other", label: "Other" },
                ]}
                {...register("gender")}
              />

              <GlassInput
                id="phone"
                type="text"
                label="Phone Number"
                placeholder="+1 (555) 000-0000"
                error={errors.phone?.message}
                {...register("phone")}
              />

              <GlassSelect
                id="relation"
                label="Relation to Account"
                error={errors.relation?.message}
                options={[
                  { value: "Self", label: "Self (Account Owner)" },
                  { value: "Spouse", label: "Spouse" },
                  { value: "Child", label: "Child" },
                  { value: "Parent", label: "Parent" },
                  { value: "Dependent", label: "Other Dependent" },
                ]}
                {...register("relation")}
              />
            </div>

            <GlassTextarea
              id="address"
              label="Residential Address"
              placeholder="123 Health Ave, Medical City, MC 90210"
              error={errors.address?.message}
              {...register("address")}
            />

            <GlassButton type="submit" variant="primary" loading={loading} className="w-full mt-2 h-11">
              Complete Registration
            </GlassButton>
          </form>

          <div className="text-center border-t border-white/5 pt-6">
            <p className="text-xs text-gray-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4"
              >
                Sign In
              </Link>
            </p>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
export const dynamic = "force-dynamic";

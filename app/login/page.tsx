"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LoginSchema, LoginInput } from "@/lib/validations/auth";
import SpaceBackground from "@/components/SpaceBackground";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { GlassInput } from "@/components/glass/GlassInput";
import { Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setServerError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Login failed");
      }

      // Redirect based on user role
      const role = result.user.role;
      if (role === "PATIENT") {
        router.push("/patient/dashboard");
      } else if (role === "DOCTOR") {
        router.push("/doctor/dashboard");
      } else if (role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid credentials.";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 z-0 bg-black">
      <SpaceBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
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
              Welcome <span className="font-serif italic text-blue-400">Back</span>
            </h1>
            <p className="text-xs text-gray-400 uppercase tracking-wider">
              Enter your clinical credentials
            </p>
          </div>

          {serverError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-300">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
            <GlassInput
              id="email"
              type="email"
              label="Email Address"
              placeholder="name@hospital.com"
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

            <GlassButton type="submit" variant="primary" loading={loading} className="w-full mt-2 h-11">
              Sign In
            </GlassButton>
          </form>

          <div className="text-center border-t border-white/5 pt-6">
            <p className="text-xs text-gray-400">
              {"Don't have an account?"}{" "}
              <Link
                href="/register"
                className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4"
              >
                Register as Patient
              </Link>
            </p>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
export const dynamic = "force-dynamic";

"use client";

interface GlassBadgeProps {
  children: string;
  variant?: "info" | "success" | "warning" | "danger" | "neutral";
  className?: string;
}

export default function GlassBadge({ children, variant = "neutral", className = "" }: GlassBadgeProps) {
  const styles = {
    neutral: "bg-white/5 text-gray-300 border-white/10",
    info: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    success: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    danger: "bg-red-500/10 text-red-300 border-red-500/20",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium border select-none ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

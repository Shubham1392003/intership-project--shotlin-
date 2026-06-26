"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ButtonHTMLAttributes, ReactNode } from "react";

interface GlassButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  loading?: boolean;
  /** When provided, renders as a Next.js <Link> (anchor) instead of a <button> */
  href?: string;
  target?: string;
}

const baseStyles = "px-6 py-2.5 rounded-full font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none";

const variantStyles: Record<string, string> = {
  primary: "bg-white text-black hover:bg-gray-200 shadow-lg shadow-white/5",
  secondary: "liquid-glass-strong text-white border border-white/10 hover:border-white/20 hover:bg-white/5",
  danger: "bg-red-500/20 text-red-200 border border-red-500/30 hover:bg-red-500/30",
  ghost: "text-gray-400 hover:text-white hover:bg-white/5",
};

export default function GlassButton({
  children,
  variant = "secondary",
  className = "",
  loading = false,
  disabled,
  href,
  target,
  ...props
}: GlassButtonProps) {
  const classes = `${baseStyles} ${variantStyles[variant]} ${className}`;

  if (href) {
    return (
      <motion.div whileTap={{ scale: 0.98 }} whileHover={{ scale: 1.01 }} className="inline-flex">
        <Link href={href} className={classes} target={target}>
          {loading ? (
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : null}
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      whileHover={{ scale: 1.01 }}
      disabled={disabled || loading}
      className={classes}
      {...(props as any)}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </motion.button>
  );
}

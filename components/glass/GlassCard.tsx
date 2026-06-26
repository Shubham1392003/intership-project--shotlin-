"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlassCardProps {
  children?: ReactNode;
  className?: string;
  strong?: boolean;
  hoverEffect?: boolean;
  onClick?: () => void;
  delay?: number;
}

export default function GlassCard({
  children,
  className = "",
  strong = false,
  hoverEffect = false,
  onClick,
  delay = 0,
}: GlassCardProps) {
  const Tag = onClick ? motion.button : motion.div;

  return (
    <Tag
      onClick={onClick}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={hoverEffect ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`rounded-2xl text-left outline-none w-full ${
        strong ? "liquid-glass-strong" : "liquid-glass"
      } ${hoverEffect ? "glow-on-hover cursor-pointer" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
}

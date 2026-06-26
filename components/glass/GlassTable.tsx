"use client";

import { motion } from "framer-motion";
import { ReactNode, TdHTMLAttributes } from "react";

interface GlassTableProps {
  headers: string[];
  children: ReactNode;
  className?: string;
}

export default function GlassTable({ headers, children, className = "" }: GlassTableProps) {
  return (
    <div className={`w-full overflow-x-auto rounded-2xl liquid-glass ${className}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/5 bg-white/[0.01]">
            {headers.map((header, index) => (
              <th
                key={index}
                className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-400 select-none"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">{children}</tbody>
      </table>
    </div>
  );
}

interface GlassTableRowProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  delay?: number;
}

export function GlassTableRow({ children, onClick, className = "", delay = 0 }: GlassTableRowProps) {
  const rowProps = onClick
    ? {
        whileHover: { backgroundColor: "rgba(255, 255, 255, 0.02)", cursor: "pointer" as const },
        onClick,
      }
    : {};

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`transition-colors duration-200 ${className}`}
      {...rowProps}
    >
      {children}
    </motion.tr>
  );
}

interface GlassTableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  children: ReactNode;
  className?: string;
}

export function GlassTableCell({ children, className = "", ...props }: GlassTableCellProps) {
  return (
    <td className={`px-6 py-4.5 text-sm text-gray-300 font-normal ${className}`} {...props}>
      {children}
    </td>
  );
}

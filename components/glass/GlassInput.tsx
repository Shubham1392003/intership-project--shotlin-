"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, forwardRef } from "react";

// Input
interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ label, error, className = "", containerClassName = "", id, ...props }, ref) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] backdrop-blur-md border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 ${
            error ? "border-red-500/50 focus:border-red-500" : ""
          } ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-red-400 mt-0.5">{error}</span>}
      </div>
    );
  }
);
GlassInput.displayName = "GlassInput";

// Textarea
interface GlassTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export const GlassTextarea = forwardRef<HTMLTextAreaElement, GlassTextareaProps>(
  ({ label, error, className = "", containerClassName = "", id, ...props }, ref) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
            {label}
          </label>
        )}
        <textarea
          id={id}
          ref={ref}
          className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] backdrop-blur-md border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 min-h-[100px] resize-y ${
            error ? "border-red-500/50 focus:border-red-500" : ""
          } ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-red-400 mt-0.5">{error}</span>}
      </div>
    );
  }
);
GlassTextarea.displayName = "GlassTextarea";

// Select
interface GlassSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
  options: { value: string; label: string }[];
}

export const GlassSelect = forwardRef<HTMLSelectElement, GlassSelectProps>(
  ({ label, error, options, className = "", containerClassName = "", id, ...props }, ref) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-gray-400 tracking-wider uppercase select-none">
            {label}
          </label>
        )}
        <select
          id={id}
          ref={ref}
          className={`w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all duration-300 cursor-pointer ${
            error ? "border-red-500/50 focus:border-red-500" : ""
          } ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-black text-white">
              {opt.label}
            </option>
          ))}
        </select>
        {error && <span className="text-xs text-red-400 mt-0.5">{error}</span>}
      </div>
    );
  }
);
GlassSelect.displayName = "GlassSelect";

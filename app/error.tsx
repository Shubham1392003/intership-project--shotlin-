"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service if available
    console.error("Route Segment Error Captured:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-radial from-slate-900 via-slate-950 to-black text-white p-6">
      <div className="relative max-w-md w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 backdrop-blur-md shadow-2xl text-center">
        {/* Glow effect */}
        <div className="absolute -top-6 -left-6 w-32 h-32 bg-red-500/10 rounded-full blur-2xl animate-pulse" />

        {/* Warning Icon Container */}
        <div className="mx-auto w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mb-6">
          <svg
            className="w-8 h-8 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        {/* Error Info */}
        <h2 className="text-2xl font-bold tracking-tight text-slate-100 mb-2">
          Clinical Module Error
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          An error occurred while loading this healthcare workspace segment. Our systems have logged
          this event.
        </p>

        {/* Safe Error Details box */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 text-left font-mono text-xs text-red-400/90 mb-8 max-h-24 overflow-y-auto break-all">
          {error.message || "Unknown Application Error"}
          {error.digest && (
            <span className="block mt-1 text-slate-500">Digest: {error.digest}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 active:scale-95 transition-all text-sm font-semibold rounded-lg text-slate-950 shadow-md cursor-pointer"
          >
            Try Refreshing Module
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700/50 active:scale-95 transition-all text-sm font-semibold rounded-lg text-slate-200 cursor-pointer"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

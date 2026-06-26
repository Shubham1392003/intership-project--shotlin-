"use client";

import React, { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Critical Global Application Error:", error);
  }, [error]);

  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col items-center justify-center bg-slate-950 text-white font-sans p-6">
        <div className="relative max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center">
          {/* Warning Icon Container */}
          <div className="mx-auto w-16 h-16 bg-red-900/25 border border-red-500/30 rounded-full flex items-center justify-center mb-6">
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

          {/* Info */}
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mb-2">
            System Ingestion Failure
          </h1>
          <p className="text-sm text-slate-400 mb-6">
            A fatal error occurred at the system root level. The clinical application was unable to
            boot.
          </p>

          {/* Safe Error Details box */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-left font-mono text-xs text-red-400/90 mb-8 max-h-24 overflow-y-auto break-all">
            {error.message || "Root Application Initialization Failed"}
            {error.digest && (
              <span className="block mt-1 text-slate-500">Digest: {error.digest}</span>
            )}
          </div>

          {/* Retry Button */}
          <button
            onClick={() => reset()}
            className="w-full px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 active:scale-95 transition-all text-sm font-semibold rounded-lg text-slate-950 shadow-md cursor-pointer"
          >
            Re-Initialize Application
          </button>
        </div>
      </body>
    </html>
  );
}

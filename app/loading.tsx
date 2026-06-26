"use client";

import React from "react";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-radial from-slate-900 via-slate-950 to-black text-white p-6">
      <div className="relative flex flex-col items-center max-w-md w-full text-center">
        {/* Glowing Decorative Background */}
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-75" />

        {/* Pulse Heartbeat / EKG SVG Animation */}
        <div className="relative z-10 mb-8 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-2xl flex items-center justify-center">
          <svg
            className="w-24 h-16 text-teal-400"
            viewBox="0 0 100 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Horizontal Line */}
            <path
              d="M0 20 h20 l5 -15 l5 30 l5 -20 l5 5 h20 l5 -12 l4 24 l4 -12 h32"
              strokeDasharray="200"
              strokeDashoffset="200"
              className="animate-[dash_2.5s_linear_infinite]"
            />
          </svg>
        </div>

        {/* Animated Loading Text */}
        <h2 className="relative z-10 text-2xl font-bold tracking-tight text-slate-100 mb-2">
          AI Doctor Assignment System
        </h2>
        <p className="relative z-10 text-sm text-slate-400 font-medium animate-pulse">
          Analyzing records & optimizing clinical assignment...
        </p>

        {/* CSS Style Injector for SVG Dash Array Animation */}
        <style jsx global>{`
          @keyframes dash {
            to {
              stroke-dashoffset: 0;
            }
          }
        `}</style>
      </div>
    </div>
  );
}

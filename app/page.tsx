"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Activity, Menu, X, ArrowRight } from "lucide-react";

// ─── Medical background images ────────────────────────────────────────────────
// Base: clinical dark/abstract medical visualization
const BG_IMAGE_1 =
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920&q=90&auto=format&fit=crop";
// Reveal: bright clinical / doctor / health imagery
const BG_IMAGE_2 =
  "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=1920&q=90&auto=format&fit=crop";

const SPOTLIGHT_R = 280;

const NAV_LINKS = ["Overview", "For Patients", "For Doctors", "Admin", "Pricing"] as const;

// ─── Spotlight Reveal Component ───────────────────────────────────────────────
function RevealLayer({
  image,
  cursorX,
  cursorY,
}: {
  image: string;
  cursorX: number;
  cursorY: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const divRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const div = divRef.current;
    if (!canvas || !div) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createRadialGradient(cursorX, cursorY, 0, cursorX, cursorY, SPOTLIGHT_R);
    gradient.addColorStop(0,    "rgba(255,255,255,1)");
    gradient.addColorStop(0.4,  "rgba(255,255,255,1)");
    gradient.addColorStop(0.6,  "rgba(255,255,255,0.75)");
    gradient.addColorStop(0.75, "rgba(255,255,255,0.4)");
    gradient.addColorStop(0.88, "rgba(255,255,255,0.12)");
    gradient.addColorStop(1,    "rgba(255,255,255,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cursorX, cursorY, SPOTLIGHT_R, 0, Math.PI * 2);
    ctx.fill();

    const dataUrl = canvas.toDataURL();
    div.style.maskImage = `url(${dataUrl})`;
    (div.style as CSSStyleDeclaration & { webkitMaskImage: string }).webkitMaskImage = `url(${dataUrl})`;
    div.style.maskSize = "100% 100%";
    (div.style as CSSStyleDeclaration & { webkitMaskSize: string }).webkitMaskSize = "100% 100%";
  }, [cursorX, cursorY]);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ display: "none" }} />
      <div
        ref={divRef}
        className="absolute inset-0 bg-center bg-cover bg-no-repeat pointer-events-none"
        style={{ backgroundImage: `url(${image})` }}
      />
    </>
  );
}

// ─── Main Landing Page ─────────────────────────────────────────────────────────
export default function Home() {
  const mouseRef = useRef({ x: -999, y: -999 });
  const smoothRef = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");

  // Cursor tracking with smooth RAF lerp
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", onMove);

    const loop = () => {
      const m = mouseRef.current;
      const s = smoothRef.current;
      s.x += (m.x - s.x) * 0.1;
      s.y += (m.y - s.y) * 0.1;
      setCursorPos({ x: s.x, y: s.y });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-black" style={{ fontFamily: "var(--font-barlow), sans-serif" }}>

      {/* ── Fixed Navigation ─────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-5 py-4 sm:px-7 sm:py-5">

        {/* Left: Logo + Wordmark */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/15 border border-blue-500/30">
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <span className="text-white text-xl font-semibold tracking-tight select-none">
            Aura<span className="text-blue-400 font-light">Health</span>
          </span>
        </div>

        {/* Center pill (md+) */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-2 py-1.5 items-center gap-0.5">
          {NAV_LINKS.map((label) => (
            <button
              key={label}
              onClick={() => setActiveNav(label)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                activeNav === label
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-white/75 hover:text-white hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Right: Auth buttons + hamburger */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden md:block text-white/80 hover:text-white text-sm font-medium transition-colors px-3 py-1.5"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="hidden md:block bg-white text-gray-900 text-sm font-semibold px-5 py-2 rounded-full hover:bg-gray-100 transition-all hover:scale-[1.02]"
          >
            Get Started
          </Link>
          <button
            className="md:hidden text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[99] bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center gap-7">
          <button
            className="absolute top-5 right-5 text-white/60 hover:text-white transition-colors p-1"
            onClick={() => setMobileOpen(false)}
          >
            <X size={24} />
          </button>
          {NAV_LINKS.map((label) => (
            <button
              key={label}
              className="text-white text-xl font-medium hover:text-blue-400 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </button>
          ))}
          <div className="flex flex-col gap-3 mt-4 w-48">
            <Link
              href="/login"
              className="text-center text-white border border-white/20 rounded-full py-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-center bg-white text-gray-900 rounded-full py-2.5 text-sm font-semibold hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </div>
      )}

      {/* ── Hero Section ─────────────────────────────────────────────────── */}
      <section
        className="relative w-full overflow-hidden bg-black"
        style={{ height: "100dvh" }}
      >
        {/* Layer 1 — Dark base medical image (z-10) */}
        <div
          className="absolute inset-0 bg-center bg-cover bg-no-repeat z-10"
          style={{
            backgroundImage: `url(${BG_IMAGE_1})`,
            animation: "heroZoom 2s cubic-bezier(0.16,1,0.3,1) forwards",
          }}
        />

        {/* Dark overlay for contrast */}
        <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/60 via-black/20 to-black/70 pointer-events-none" />
        {/* Left vignette */}
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none" />

        {/* Layer 2 — Cursor reveal (bright clinical image) */}
        <div className="absolute inset-0 z-30">
          <RevealLayer image={BG_IMAGE_2} cursorX={cursorPos.x} cursorY={cursorPos.y} />
        </div>

        {/* Subtle cursor ring */}
        {cursorPos.x > 0 && (
          <div
            className="absolute pointer-events-none z-40 rounded-full border border-blue-400/25"
            style={{
              width: SPOTLIGHT_R * 2,
              height: SPOTLIGHT_R * 2,
              left: cursorPos.x - SPOTLIGHT_R,
              top: cursorPos.y - SPOTLIGHT_R,
            }}
          />
        )}

        {/* Layer 3 — Hero Heading (z-50) */}
        <div className="absolute top-[15%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none z-50">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-xs font-semibold text-blue-300 uppercase tracking-widest mb-6"
            style={{ animation: "heroFadeUp 0.8s cubic-bezier(0.16,1,0.3,1) 0.1s both" }}
          >
            <Activity className="w-3 h-3" />
            AI-Driven Healthcare Routing
          </div>

          <h1 className="text-white leading-[0.95]">
            <span
              className="block font-serif italic font-normal text-5xl sm:text-7xl md:text-8xl"
              style={{
                letterSpacing: "-0.04em",
                fontFamily: "var(--font-instrument-serif), Georgia, serif",
                animation: "heroReveal 1.1s cubic-bezier(0.16,1,0.3,1) 0.25s both",
              }}
            >
              Intelligent triage,
            </span>
            <span
              className="block font-normal text-5xl sm:text-7xl md:text-8xl -mt-1"
              style={{
                letterSpacing: "-0.06em",
                animation: "heroReveal 1.1s cubic-bezier(0.16,1,0.3,1) 0.42s both",
              }}
            >
              crafted for precision.
            </span>
          </h1>
        </div>

        {/* Layer 4 — Bottom-left description */}
        <div
          className="hidden sm:block absolute bottom-14 left-10 md:left-14 max-w-[280px] z-50"
          style={{ animation: "heroFadeUp 1s cubic-bezier(0.16,1,0.3,1) 0.7s both" }}
        >
          <p className="text-sm text-white/75 leading-relaxed">
            AuraHealth scans clinical records, extracts structured diagnostics, and intelligently
            routes patients to the right specialist — instantly.
          </p>
        </div>

        {/* Layer 5 — Bottom-right CTA block */}
        <div
          className="absolute bottom-10 sm:bottom-20 left-5 right-5 sm:left-auto sm:right-10 md:right-14 max-w-full sm:max-w-[280px] flex flex-col items-start gap-4 z-50"
          style={{ animation: "heroFadeUp 1s cubic-bezier(0.16,1,0.3,1) 0.85s both" }}
        >
          <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
            From OCR extraction to Gemini AI classification and doctor assignment — every step is
            automated, auditable, and secure.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-6 py-3 rounded-full transition-all hover:scale-[1.03] active:scale-95 hover:shadow-lg hover:shadow-blue-500/30"
            >
              Create Account <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium px-6 py-3 rounded-full transition-all backdrop-blur-sm"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Hover hint */}
        <div
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          style={{ animation: "heroFadeUp 1s cubic-bezier(0.16,1,0.3,1) 1.2s both" }}
        >
          <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-medium select-none">
            Move cursor to reveal
          </p>
        </div>
      </section>
    </div>
  );
}

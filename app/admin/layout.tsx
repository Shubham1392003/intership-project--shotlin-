import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import LogoutButton from "@/app/patient/dashboard/LogoutButton";
import { UserRole } from "@/app/generated/prisma/client";
import SpaceBackground from "@/components/SpaceBackground";
import { Activity } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: LayoutProps) {
  const user = await getCurrentUser();

  // Guard routing server-side
  if (!user || user.role !== UserRole.ADMIN) {
    redirect("/login");
  }

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col z-0 bg-black">
      <SpaceBackground />

      {/* Navigation Header */}
      <header className="sticky top-4 z-50 w-full px-4 md:px-6">
        <div className="max-w-7xl mx-auto bg-white/5 backdrop-blur-md border border-white/10 rounded-full h-16 px-6 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
          <div className="flex items-center gap-6 md:gap-8">
            <Link href="/admin/dashboard" className="flex items-center gap-2 select-none group">
              <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-blue-500/15 border border-blue-500/30">
                <Activity className="w-3.5 h-3.5 text-blue-400 group-hover:animate-pulse" />
              </div>
              <span className="text-sm font-bold tracking-tight text-white">
                Aura<span className="text-blue-400 font-light">Health</span>
              </span>
            </Link>
            <nav className="hidden md:flex gap-2 text-xs font-semibold uppercase tracking-wider">
              <Link href="/admin/dashboard" className="text-gray-400 hover:text-white hover:bg-white/5 px-4 py-1.5 rounded-full transition-all">
                Dashboard
              </Link>
              <Link href="/admin/patients" className="text-gray-400 hover:text-white hover:bg-white/5 px-4 py-1.5 rounded-full transition-all">
                Patients
              </Link>
              <Link href="/admin/reports" className="text-gray-400 hover:text-white hover:bg-white/5 px-4 py-1.5 rounded-full transition-all">
                Reports
              </Link>
              <Link href="/admin/doctors" className="text-gray-400 hover:text-white hover:bg-white/5 px-4 py-1.5 rounded-full transition-all">
                Doctors
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-[9px] text-blue-400 uppercase tracking-widest font-bold">Admin Profile</span>
              <span className="text-xs text-gray-200 font-medium">
                {user.fullName}
              </span>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Mobile Top Navbar */}
      <div className="md:hidden mx-4 mt-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl py-3 px-6 flex justify-around text-xs font-semibold uppercase tracking-wider text-gray-400 shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
        <Link href="/admin/dashboard" className="hover:text-white">
          Dashboard
        </Link>
        <Link href="/admin/patients" className="hover:text-white">
          Patients
        </Link>
        <Link href="/admin/reports" className="hover:text-white">
          Reports
        </Link>
        <Link href="/admin/doctors" className="hover:text-white">
          Doctors
        </Link>
      </div>

      <main className="flex-1 w-full mx-auto max-w-7xl px-6 py-8 relative">{children}</main>
    </div>
  );
}

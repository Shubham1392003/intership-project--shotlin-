"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/app/patient/dashboard/LogoutButton";
import { Activity } from "lucide-react";

interface PatientHeaderProps {
  userName: string;
  relation: string;
}

export default function PatientHeader({ userName, relation }: PatientHeaderProps) {
  const pathname = usePathname();

  const links = [
    { href: "/patient/dashboard", label: "Dashboard" },
    { href: "/patient/reports", label: "All Reports" },
    { href: "/patient/upload-report", label: "Upload Record" },
  ];

  return (
    <header className="sticky top-4 z-50 w-full px-4 md:px-6">
      <div className="max-w-7xl mx-auto bg-white/5 backdrop-blur-md border border-white/10 rounded-full h-16 px-6 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
        <div className="flex items-center gap-6 md:gap-8">
          <Link href="/patient/dashboard" className="flex items-center gap-2 select-none group">
            <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-blue-500/15 border border-blue-500/30">
              <Activity className="w-3.5 h-3.5 text-blue-400 group-hover:animate-pulse" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              Aura<span className="text-blue-400 font-light">Health</span>
            </span>
          </Link>
          
          <nav className="hidden md:flex gap-2 text-xs font-semibold uppercase tracking-wider">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-1.5 rounded-full transition-all duration-200 ${
                    isActive 
                      ? "bg-white/10 text-white border border-white/10" 
                      : "text-gray-400 hover:text-white border border-transparent hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">
              {relation} Profile
            </p>
            <p className="text-xs text-gray-200 font-medium">{userName}</p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}


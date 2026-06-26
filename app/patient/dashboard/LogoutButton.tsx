"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import GlassButton from "@/components/glass/GlassButton";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        router.push("/login");
        router.refresh();
      } else {
        console.error("Logout request failed.");
      }
    } catch (error) {
      console.error("Failed to execute logout:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassButton
      onClick={handleLogout}
      variant="secondary"
      loading={loading}
      className="px-4 py-1.5 h-9 text-xs"
    >
      {!loading && <LogOut className="w-3.5 h-3.5 text-gray-400" />}
      Logout
    </GlassButton>
  );
}

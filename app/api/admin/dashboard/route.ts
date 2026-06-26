import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { adminService } from "@/services/admin/admin.service";

export async function GET() {
  try {
    // Enforce Admin access control
    await requireRole(["ADMIN"]);

    const stats = await adminService.getDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to load dashboard." }, { status });
  }
}

export const dynamic = "force-dynamic";

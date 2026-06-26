import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { adminService } from "@/services/admin/admin.service";

export async function GET(request: NextRequest) {
  try {
    // Assert ADMIN role
    await requireRole(["ADMIN"]);

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;

    const data = await adminService.getPatients({ search, page, limit });
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    const isAuthErr = error.message?.includes("Unauthorized");
    const isForbiddenErr = error.message?.includes("Forbidden");
    const status = isAuthErr ? 401 : isForbiddenErr ? 403 : 500;

    return NextResponse.json({ error: error.message || "Failed to query patients list." }, { status });
  }
}

export const dynamic = "force-dynamic";

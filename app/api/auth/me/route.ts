import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Active session not found." },
        { status: 401 },
      );
    }

    // Omit the password hash from the response payload
    const { password, ...userWithoutPassword } = user;
    void password;

    return NextResponse.json({ user: userWithoutPassword }, { status: 200 });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected session retrieval error occurred.";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

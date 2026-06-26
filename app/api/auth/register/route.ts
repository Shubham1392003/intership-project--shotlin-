import { NextResponse } from "next/server";
import { authService } from "@/services/auth/auth.service";
import { RegisterSchema } from "@/lib/validations/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate request schema
    const result = RegisterSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 },
      );
    }

    // Call service to register patient profile
    const { user, profile, token } = await authService.registerPatient(result.data);

    // Set JWT token in an HTTP-only secure cookie
    const cookieStore = await cookies();
    cookieStore.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return NextResponse.json(
      { message: "Registration successful", user, profile, token },
      { status: 201 },
    );
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected registration error occurred.";
    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}

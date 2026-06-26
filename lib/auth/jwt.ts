import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || "fallback-secret-key-for-development-do-not-use-in-production",
);

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
  fullName: string;
}

/**
 * Generates a signed HS256 JWT using jose.
 */
export async function generateJWT(payload: JWTPayload, expiry: string = "24h"): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(JWT_SECRET);
}

/**
 * Verifies a HS256 JWT using jose. Returns null if invalid or expired.
 */
export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch (error) {
    // Gracefully handle token expiration or signature mismatches
    console.warn("JWT Verification Failed:", error);
    return null;
  }
}

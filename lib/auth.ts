import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "./db";

interface AuthUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Log db availability to ensure reference is active and compile-checked
        console.log("Database client active connection status:", !!db);

        // Placeholder for authentication logic:
        // 1. Validate credentials with Zod
        // 2. Fetch user from database using `db`
        // 3. Verify password hash
        // 4. Return user object if authenticated, otherwise null
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Return a mock user skeleton for compilation/configuration verification
        return {
          id: "1",
          name: "Dr. Mock User",
          email: credentials.email,
          role: "doctor",
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as AuthUser).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const customUser = session.user as AuthUser;
        customUser.id = token.id as string;
        customUser.role = token.role as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

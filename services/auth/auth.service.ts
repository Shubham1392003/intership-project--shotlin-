import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { patientRepository } from "@/repositories/patient.repository";
import { generateJWT, JWTPayload } from "@/lib/auth/jwt";
import { RegisterInput, LoginInput } from "@/lib/validations/auth";
import { User, PatientProfile, UserRole } from "@/app/generated/prisma/client";

export class AuthService {
  /**
   * Register a new patient in the system.
   * Hashes the password, writes the user and profile records atomically, and returns a session token.
   */
  async registerPatient(input: RegisterInput): Promise<{
    user: Omit<User, "password">;
    profile: PatientProfile;
    token: string;
  }> {
    // 1. Check if user already exists
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new Error("Email address is already registered.");
    }

    // 2. Hash the password
    const passwordHash = await bcrypt.hash(input.password, 10);

    // 3. Prepare database inputs
    const userInput = {
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      password: passwordHash,
      role: UserRole.PATIENT,
    };

    const profileInput = {
      age: input.age,
      gender: input.gender,
      phone: input.phone,
      address: input.address,
      relation: input.relation,
    };

    // 4. Create User and PatientProfile atomically in a transaction
    const { user, profile } = await patientRepository.createPatientWithProfile(
      userInput,
      profileInput,
    );

    // 5. Generate session token
    const tokenPayload: JWTPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const token = await generateJWT(tokenPayload);

    // 6. Return values omitting password
    const { password, ...userWithoutPassword } = user;
    void password;
    return {
      user: userWithoutPassword,
      profile,
      token,
    };
  }

  /**
   * Log in a user. Verifies credentials and generates a signed session token.
   */
  async loginUser(input: LoginInput): Promise<{
    user: Omit<User, "password">;
    token: string;
  }> {
    // 1. Find user by email
    const user = await userRepository.findByEmail(input.email.toLowerCase());
    if (!user) {
      throw new Error("Invalid email or password.");
    }

    // 2. Check password hash
    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password.");
    }

    // 3. Generate session token
    const tokenPayload: JWTPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const token = await generateJWT(tokenPayload);

    const { password, ...userWithoutPassword } = user;
    void password;
    return {
      user: userWithoutPassword,
      token,
    };
  }
}

export const authService = new AuthService();

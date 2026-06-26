import { z } from "zod";

export const RegisterSchema = z
  .object({
    fullName: z
      .string()
      .min(2, "Full name must be at least 2 characters")
      .max(50, "Full name must be under 50 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),
    age: z.number().int().positive("Age must be positive").max(120, "Age must be under 120"),
    gender: z.string().min(1, "Gender is required"),
    phone: z
      .string()
      .min(8, "Phone number must be at least 8 digits")
      .max(20, "Phone number must be under 20 digits"),
    address: z
      .string()
      .min(5, "Address must be at least 5 characters")
      .max(200, "Address must be under 200 characters"),
    relation: z.string().min(1, "Relation is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

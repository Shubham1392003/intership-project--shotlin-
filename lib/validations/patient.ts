import { z } from "zod";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const UploadReportSchema = z.object({
  symptoms: z
    .string()
    .min(10, "Symptoms description must be at least 10 characters")
    .max(2000, "Symptoms description must be under 2000 characters"),
  file: z
    .any()
    .refine((file) => file instanceof File, "File is required")
    .refine((file) => file && file.size <= MAX_FILE_SIZE, "File size must be under 10MB")
    .refine(
      (file) => file && ALLOWED_MIME_TYPES.includes(file.type),
      "Only PDF, JPEG, JPG, and PNG formats are supported",
    ),
});

export type UploadReportInput = z.infer<typeof UploadReportSchema>;

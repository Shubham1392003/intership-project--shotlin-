/**
 * Truncates text to a specified length and appends ellipsis.
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/**
 * Validates that an uploaded file is within allowable size limits (default 5MB)
 * and of a supported content type (PDF or typical images).
 */
export function validateMedicalDocument(
  file: File,
  maxSizeBytes: number = 5 * 1024 * 1024,
): { isValid: boolean; error: string | null } {
  const allowedMimeTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

  if (!allowedMimeTypes.includes(file.type)) {
    return {
      isValid: false,
      error: "Unsupported file format. Please upload a PDF, PNG, or JPEG file.",
    };
  }

  if (file.size > maxSizeBytes) {
    const sizeInMB = (maxSizeBytes / (1024 * 1024)).toFixed(0);
    return {
      isValid: false,
      error: `File size exceeds the allowable limit of ${sizeInMB}MB.`,
    };
  }

  return { isValid: true, error: null };
}

/**
 * Formats a Date object or date string into a user-friendly readable format.
 */
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

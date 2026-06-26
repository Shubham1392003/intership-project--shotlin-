import fs from "fs/promises";
import path from "path";
import { getCurrentUser } from "@/lib/auth/session";

export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  try {
    // 1. Authenticate user session to protect medical attachments
    const user = await getCurrentUser();
    if (!user) {
      return new Response("Unauthorized: Session required", { status: 401 });
    }

    // 2. Resolve parameters asynchronously (Next.js 15 breaking change)
    const { filename } = await params;

    // 3. Security Check: Prevent Directory Traversal Attack
    const uploadsDir = path.resolve(process.cwd(), "uploads");
    const filePath = path.resolve(uploadsDir, filename);

    if (!filePath.startsWith(uploadsDir)) {
      return new Response("Forbidden: Invalid file path", { status: 403 });
    }

    // 4. Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return new Response("File Not Found", { status: 404 });
    }

    // 5. Read file buffer
    const fileBuffer = await fs.readFile(filePath);

    // 6. Infer Content-Type from extension
    const ext = path.extname(filename).toLowerCase();
    let contentType = "application/octet-stream";
    if (ext === ".pdf") contentType = "application/pdf";
    else if (ext === ".png") contentType = "image/png";
    else if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg";
    else if (ext === ".webp") contentType = "image/webp";

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch (error: unknown) {
    console.error("File download error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
export const dynamic = "force-dynamic";

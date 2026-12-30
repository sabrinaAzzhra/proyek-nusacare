import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const ALLOWED_FOLDERS = new Set(["reports", "volunteers", "aid", "profiles", "donations"]);

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ folder: string; filename: string }> }
) {
  try {
    const { folder, filename } = await context.params;
    const cleanFolder = (folder || "").toLowerCase();
    const cleanFile = path.basename(filename || "");

    if (!ALLOWED_FOLDERS.has(cleanFolder) || !cleanFile || cleanFile !== filename || cleanFile.includes("..")) {
      return NextResponse.json(
        { success: false, message: "Berkas tidak ditemukan." },
        { status: 404 }
      );
    }

    const baseDir = path.resolve(process.cwd(), "public", "uploads", cleanFolder);
    const targetPath = path.resolve(baseDir, cleanFile);
    if (!targetPath.startsWith(baseDir + path.sep)) {
      return NextResponse.json(
        { success: false, message: "Akses berkas tidak valid." },
        { status: 400 }
      );
    }

    const fileBuffer = await fs.readFile(targetPath).catch(() => null);
    if (!fileBuffer) {
      return NextResponse.json(
        { success: false, message: "Berkas tidak ditemukan." },
        { status: 404 }
      );
    }

    const ext = path.extname(cleanFile).toLowerCase();
    const contentType = EXT_TO_MIME[ext] || "application/octet-stream";

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal memuat berkas." },
      { status: 500 }
    );
  }
}

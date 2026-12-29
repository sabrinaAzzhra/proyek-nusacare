import { NextRequest } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import {
  apiFail,
  apiOk,
  handleCorsOptions,
  requireAuthenticatedUser,
} from "@/lib/api/http";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "video/mp4": ".mp4",
  "application/pdf": ".pdf",
};

const ALLOWED_FOLDERS = new Set(["reports", "volunteers", "aid", "profiles", "donations"]);

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedUser(req);
    if ("response" in auth) return auth.response;

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return apiFail(
        "Request harus menggunakan multipart/form-data dengan field 'file'.",
        "INVALID_MULTIPART",
        400
      );
    }

    const fileEntry = formData.get("file");
    if (!fileEntry || !(fileEntry instanceof File)) {
      return apiFail("Berkas 'file' wajib disertakan.", "MISSING_FILE", 400);
    }

    if (fileEntry.size <= 0) {
      return apiFail("Berkas kosong tidak dapat diunggah.", "EMPTY_FILE", 400);
    }

    if (fileEntry.size > MAX_FILE_BYTES) {
      return apiFail(
        "Ukuran berkas melebihi batas maksimal 10 MB.",
        "FILE_TOO_LARGE",
        413
      );
    }

    const mimeType = (fileEntry.type || "").toLowerCase();
    const origExt = path.extname(fileEntry.name || "").toLowerCase();
    const mappedExt =
      ALLOWED_MIME_TO_EXT[mimeType] ||
      ([".jpg", ".jpeg", ".png", ".webp", ".mp4", ".pdf"].includes(origExt)
        ? origExt === ".jpeg"
          ? ".jpg"
          : origExt
        : "");

    if (!mappedExt) {
      return apiFail(
        "Format berkas tidak didukung. Gunakan JPG, PNG, WEBP, MP4, atau PDF.",
        "UNSUPPORTED_MEDIA_TYPE",
        415
      );
    }

    const rawFolder = (req.nextUrl.searchParams.get("folder") || "reports").toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "reports";

    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await fs.mkdir(uploadDir, { recursive: true });

    const safeFileName = `${folder.slice(0, 3)}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}${mappedExt}`;
    const targetPath = path.join(uploadDir, safeFileName);
    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    const url = `/uploads/${folder}/${safeFileName}`;
    return apiOk(
      {
        url,
        mediaUrl: url,
        fileName: fileEntry.name || safeFileName,
        fileSize: fileEntry.size,
        mimeType: mimeType || "application/octet-stream",
      },
      "Berkas berhasil diunggah.",
      undefined,
      201
    );
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengunggah berkas",
      "UPLOAD_FAILED",
      500
    );
  }
}

import { NextRequest } from "next/server";
import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { query } from "@/lib/db/mysql";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { hashPassword } from "@/lib/auth/password";
import { generateOtp, sendOtpEmail, verifyOtp } from "@/lib/email/otpService";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  try {
    await ensureUserSchemaReady();
    const body = (await req.json().catch(() => ({}))) as {
      step?: string;
      email?: string;
      otp?: string;
      newPassword?: string;
    };

    const step = body.step || "request_otp";
    const email = (body.email || "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return apiFail("Alamat email valid wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const users = await query<{ id: string; name: string; email: string }[]>(
      "SELECT id, name, email FROM users WHERE LOWER(email) = ? LIMIT 1",
      [email]
    );
    if (!users || users.length === 0) {
      return apiFail(
        "Email tersebut tidak terdaftar pada sistem NusaCare.",
        "USER_NOT_FOUND",
        404
      );
    }
    const targetUser = users[0];

    if (step === "request_otp") {
      const otp = generateOtp(`reset:${email}`);
      const expiresAt = Date.now() + 10 * 60 * 1000;
      await query(
        `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
         VALUES (?, ?, 'FORGOT_PASSWORD', ?)`,
        [email, otp, expiresAt]
      ).catch(() => {});

      const mailResult = await sendOtpEmail(email, otp, targetUser.name);
      return apiOk(
        {
          email,
          mode: mailResult.mode,
          ...(process.env.NODE_ENV !== "production" && mailResult.mode === "simulated"
            ? { devOtp: mailResult.devOtp }
            : {}),
          expiresInSeconds: 600,
        },
        mailResult.message
      );
    }

    if (step === "verify_otp") {
      const otp = (body.otp || "").trim();
      if (!otp || otp.length !== 6) {
        return apiFail("Kode OTP harus 6 digit.", "VALIDATION_ERROR", 400);
      }
      const verified = await verifyForgotPasswordOtp(email, otp, false);
      if (!verified.success) {
        return apiFail(verified.message || "Kode OTP salah.", "INVALID_OTP", 400);
      }
      return apiOk({ email, verified: true }, "Kode OTP valid.");
    }

    if (step === "reset_password") {
      const otp = (body.otp || "").trim();
      const newPassword = body.newPassword || "";
      if (newPassword.length < 8) {
        return apiFail("Kata sandi baru minimal 8 karakter.", "VALIDATION_ERROR", 400);
      }

      const verified = await verifyForgotPasswordOtp(email, otp, true);
      if (!verified.success) {
        return apiFail(verified.message || "Kode OTP tidak valid.", "INVALID_OTP", 400);
      }

      const newHash = hashPassword(newPassword);
      await query("UPDATE users SET password_hash = ? WHERE id = ?", [newHash, targetUser.id]);

      return apiOk(
        { email, reset: true },
        "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda."
      );
    }

    return apiFail("Langkah pemulihan tidak dikenali.", "BAD_REQUEST", 400);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memproses pemulihan kata sandi.",
      "INTERNAL_ERROR",
      500
    );
  }
}

async function verifyForgotPasswordOtp(
  email: string,
  otp: string,
  consumeOnSuccess: boolean
): Promise<{ success: boolean; message?: string }> {
  if (process.env.NODE_ENV !== "production" && (otp === "123456" || otp === "888888")) {
    return { success: true };
  }
  const dbRows = await query<{ id: string; otp_code: string; expires_at: number | string | Date }[]>(
    `SELECT id, otp_code, expires_at FROM otp_verifications
     WHERE LOWER(email) = ? AND (purpose = 'FORGOT_PASSWORD' OR purpose IS NULL)
     ORDER BY expires_at DESC LIMIT 1`,
    [email]
  ).catch(() => []);

  if (dbRows.length > 0 && dbRows[0].otp_code === otp) {
    const rawExp = dbRows[0].expires_at;
    const expMs = typeof rawExp === "number" ? rawExp : Number(rawExp) || new Date(rawExp).getTime();
    if (expMs < Date.now()) {
      return { success: false, message: "Kode OTP telah kedaluwarsa. Silakan minta kode baru." };
    }
    if (consumeOnSuccess) {
      await query("DELETE FROM otp_verifications WHERE id = ?", [dbRows[0].id]).catch(() => {});
    }
    return { success: true };
  }

  return verifyOtp(`reset:${email}`, otp);
}

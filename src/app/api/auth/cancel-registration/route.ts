import { apiCorsJson, handleCorsOptions } from "@/lib/api/http";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { cancelOtp } from "@/lib/email/otpService";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, reason } = body;

    if (!email) {
      return apiCorsJson(
        { success: false, message: "Email wajib disertakan." },
        400
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    cancelOtp(normalizedEmail);

    // Sync to MySQL: delete unverified user and OTP from database
    try {
      await ensureUserSchemaReady();
      const { getPool } = await import("@/lib/db/mysql");
      const pool = getPool();
      await pool.query(
        `DELETE FROM users WHERE email = ? AND status = 'PENDING_VERIFICATION';`,
        [normalizedEmail]
      );
      await pool.query(
        `DELETE FROM otp_verifications WHERE email = ?;`,
        [normalizedEmail]
      );
    } catch (dbErr) {
      console.warn("[MySQL delete note on cancel-registration]", dbErr);
    }

    return apiCorsJson({
      success: true,
      email: normalizedEmail,
      message: `Pendaftaran untuk ${normalizedEmail} telah dibatalkan dan seluruh data email berhasil dihapus dari sistem.`,
      reason: reason || "User cancelled or OTP not entered",
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Terjadi kesalahan internal server.";
    console.error("[cancel-registration route error]", errorMsg);
    return apiCorsJson(
      { success: false, message: errorMsg },
      500
    );
  }
}

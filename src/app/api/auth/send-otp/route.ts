import { apiCorsJson, handleCorsOptions } from "@/lib/api/http";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { generateOtp, sendOtpEmail } from "@/lib/email/otpService";
import { hashPassword } from "@/lib/auth/password";
import { RowDataPacket } from "mysql2/promise";

export async function OPTIONS() {
  return handleCorsOptions();
}

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  status: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, name, phone, password } = body;

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return apiCorsJson(
        { success: false, message: "Alamat email tidak valid." },
        400
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailDomain = normalizedEmail.split("@")[1] || "";
    const typoDomainMap: Record<string, string> = {
      "gmail.coom": "gmail.com",
      "gmail.con": "gmail.com",
      "gmail.cm": "gmail.com",
      "gmai.com": "gmail.com",
      "gmal.com": "gmail.com",
      "gamil.com": "gmail.com",
      "gmial.com": "gmail.com",
      "yaho.com": "yahoo.com",
      "yahoo.coom": "yahoo.com",
      "yahoo.con": "yahoo.com",
      "outlok.com": "outlook.com",
    };
    if (typoDomainMap[emailDomain]) {
      return apiCorsJson(
        {
          success: false,
          message: `Domain email "${emailDomain}" tampak salah ketik. Maksud Anda "@${typoDomainMap[emailDomain]}"?`,
        },
        400
      );
    }

    // Check if user is already ACTIVE in MySQL database
    try {
      await ensureUserSchemaReady();
      const { getPool } = await import("@/lib/db/mysql");
      const pool = getPool();
      const [existing] = await pool.query<UserRow[]>(
        `SELECT id, email, status FROM users WHERE email = ? LIMIT 1;`,
        [normalizedEmail]
      );
      if (existing.length > 0 && existing[0].status === "ACTIVE") {
        return apiCorsJson(
          {
            success: false,
            message: "Email sudah terdaftar dan aktif. Silakan langsung masuk (login).",
          },
          409
        );
      }
    } catch {
      // Continue if MySQL is temporarily unreachable
    }

    const otp = generateOtp(normalizedEmail);
    const result = await sendOtpEmail(normalizedEmail, otp, name);

    const allowDevFallback =
      process.env.NODE_ENV !== "production" && !result.success && Boolean(result.devOtp);

    if (!result.success && !allowDevFallback) {
      return apiCorsJson(
        {
          success: false,
          mode: result.mode,
          message: result.message,
        },
        400
      );
    }

    // Sync registration record to MySQL database
    try {
      await ensureUserSchemaReady();
      const { getPool } = await import("@/lib/db/mysql");
      const pool = getPool();
      const expiresAt = Date.now() + 10 * 60 * 1000;
      const pwdHash = password ? hashPassword(password) : null;
      // Enforce public self-registration role as 'user'; elevated roles require admin assignment
      const assignedRole = "user";
      const cleanPhone = phone ? String(phone).trim() : "081234567890";

      await pool.query(
        `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at, attempts, is_consumed)
         VALUES (?, ?, 'REGISTRATION', ?, 0, 0);`,
        [normalizedEmail, otp, expiresAt]
      );

      await pool.query(
        `INSERT INTO users (id, name, email, phone, password_hash, role, status, is_active, otp_expires_at)
         VALUES (?, ?, ?, ?, ?, ?, 'PENDING_VERIFICATION', 0, ?)
         ON DUPLICATE KEY UPDATE 
           name = IF(status = 'ACTIVE', name, VALUES(name)),
           phone = IF(status = 'ACTIVE', phone, VALUES(phone)),
           password_hash = IFNULL(VALUES(password_hash), password_hash),
           role = IF(status = 'ACTIVE', role, VALUES(role)),
           otp_expires_at = VALUES(otp_expires_at);`,
        [`user-${Date.now()}`, name || "Pengguna Baru", normalizedEmail, cleanPhone, pwdHash, assignedRole, expiresAt]
      );
    } catch (dbErr) {
      console.warn("[MySQL sync note on send-otp]", dbErr);
    }

    const resolvedMode = allowDevFallback ? "simulated" : result.mode;
    const exposedDevOtp =
      process.env.NODE_ENV !== "production" && (result.mode === "simulated" || allowDevFallback)
        ? result.devOtp
        : undefined;
    const resolvedMessage = allowDevFallback
      ? `Mode Dev: pengiriman email via ${result.mode} dilewati (${result.message}). Gunakan kode OTP simulasi.`
      : result.message;

    return apiCorsJson({
      success: true,
      email: normalizedEmail,
      mode: resolvedMode,
      message: resolvedMessage,
      ...(exposedDevOtp ? { devOtp: exposedDevOtp } : {}),
      data: {
        email: normalizedEmail,
        mode: resolvedMode,
        ...(exposedDevOtp ? { devOtp: exposedDevOtp } : {}),
      },
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Terjadi kesalahan internal server.";
    console.error("[send-otp route error]", errorMsg);
    return apiCorsJson(
      { success: false, message: errorMsg },
      500
    );
  }
}

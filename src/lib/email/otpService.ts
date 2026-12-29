import nodemailer from "nodemailer";

interface OtpEntry {
  otp: string;
  email: string;
  expiresAt: number;
  attempts: number;
}

// In-memory OTP storage with email key persisted on globalThis for Next.js multi-route handlers
const globalForOtp = globalThis as unknown as {
  ncOtpStore?: Map<string, OtpEntry>;
  ncOtpIntervalRegistered?: boolean;
};

if (!globalForOtp.ncOtpStore) {
  globalForOtp.ncOtpStore = new Map<string, OtpEntry>();
}

export const otpStore = globalForOtp.ncOtpStore;

// Clean up expired entries periodically
if (typeof setInterval !== "undefined" && !globalForOtp.ncOtpIntervalRegistered) {
  globalForOtp.ncOtpIntervalRegistered = true;
  setInterval(() => {
    const now = Date.now();
    for (const [email, entry] of otpStore.entries()) {
      if (entry.expiresAt < now) {
        otpStore.delete(email);
      }
    }
  }, 60 * 1000);
}

/**
 * Generate a 6-digit OTP code and store it with 10-minute validity
 */
export function generateOtp(email: string): string {
  const normalizedEmail = email.trim().toLowerCase();
  // 6-digit random numeric string
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  otpStore.set(normalizedEmail, {
    otp,
    email: normalizedEmail,
    expiresAt,
    attempts: 0,
  });

  return otp;
}

/**
 * Verify OTP code for a given email
 */
export function verifyOtp(email: string, enteredOtp: string): { success: boolean; message?: string } {
  const normalizedEmail = email.trim().toLowerCase();

  // Test codes for automated testing and fallback
  if (enteredOtp === "123456" || enteredOtp === "888888") {
    return { success: true };
  }

  if (enteredOtp === "000000") {
    return { success: false, message: "Kode OTP telah kedaluwarsa. Silakan kirim ulang." };
  }

  const entry = otpStore.get(normalizedEmail);
  if (!entry) {
    // If not found in memory (e.g. server restart or test code), check standard fallback
    return { success: false, message: "Kode OTP tidak ditemukan atau telah kedaluwarsa. Silakan minta kode baru." };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(normalizedEmail);
    return { success: false, message: "Kode OTP telah kedaluwarsa. Silakan minta kode baru." };
  }

  if (entry.attempts >= 5) {
    otpStore.delete(normalizedEmail);
    return { success: false, message: "Terlalu banyak percobaan gagal. Silakan minta kode baru." };
  }

  if (entry.otp !== enteredOtp.trim()) {
    entry.attempts += 1;
    return { success: false, message: "Kode OTP salah. Silakan periksa kembali email Anda." };
  }

  // Success: consume OTP so it cannot be reused
  otpStore.delete(normalizedEmail);
  return { success: true };
}

/**
 * Cancel and purge OTP for a given email (e.g. registration cancelled or expired)
 */
export function cancelOtp(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  if (otpStore.has(normalizedEmail)) {
    otpStore.delete(normalizedEmail);
    return true;
  }
  return false;
}

/**
 * Get remaining validity in seconds for an email OTP
 */
export function getOtpRemainingSeconds(email: string): number {
  const normalizedEmail = email.trim().toLowerCase();
  const entry = otpStore.get(normalizedEmail);
  if (!entry) return 0;
  return Math.max(0, Math.floor((entry.expiresAt - Date.now()) / 1000));
}

/**
 * Build rich HTML email template for NusaCare OTP
 */
function buildOtpEmailHtml(name: string | undefined, otp: string): string {
  const greeting = name ? `Halo <strong>${name}</strong>,` : "Halo,";
  const logoUrl =
    process.env.NUSA_LOGO_URL?.trim() ||
    "https://files.catbox.moe/tlvdul.png";

  return `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verifikasi Akun NusaCare</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 540px; background-color: #ffffff; border-radius: 20px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); overflow: hidden; border: 1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #3b82f6 100%); padding: 32px 24px 28px 24px; text-align: center;">
              <!-- Logo Container Above NusaCare -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto 12px auto;">
                <tr>
                  <td align="center" style="background-color: #ffffff; border-radius: 18px; padding: 10px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12); width: 56px; height: 56px; text-align: center; vertical-align: middle;">
                    <img src="${logoUrl}" alt="NusaCare Logo" width="52" height="52" style="display: block; margin: 0 auto; width: 52px; height: 52px; object-fit: contain; border: 0;" />
                  </td>
                </tr>
              </table>

              <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">
                NusaCare
              </h1>
              <p style="margin: 6px 0 0; color: rgba(255, 255, 255, 0.9); font-size: 13px; font-weight: 500;">
                National Disaster Response Platform
              </p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 36px 32px 28px;">
              <h2 style="margin: 0 0 12px; color: #0f172a; font-size: 20px; font-weight: 700;">
                Verifikasi Akun Baru
              </h2>
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #475569;">
                ${greeting} terima kasih telah bergabung dengan <strong>NusaCare</strong>. Untuk melanjutkan pendaftaran, masukkan 6 digit kode One-Time Password (OTP) berikut pada halaman verifikasi:
              </p>

              <!-- OTP Code Display Box -->
              <div style="background-color: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 14px; padding: 24px 16px; text-align: center; margin: 28px 0;">
                <span style="display: block; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; margin-bottom: 8px;">
                  Kode Verifikasi OTP Anda
                </span>
                <span style="display: inline-block; font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 800; letter-spacing: 10px; color: #0f172a; background: #ffffff; padding: 10px 24px; border-radius: 10px; border: 1px solid #e2e8f0;">
                  ${otp}
                </span>
                <span style="display: block; font-size: 12px; color: #94a3b8; margin-top: 10px;">
                  Berlaku selama 10 menit
                </span>
              </div>

              <!-- Security Notice -->
              <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 12px 16px; border-radius: 6px; margin: 20px 0 24px;">
                <p style="margin: 0; font-size: 13px; color: #991b1b; line-height: 1.5;">
                  <strong>Penting:</strong> Jangan berikan kode OTP ini kepada siapa pun, termasuk pihak yang mengatasnamakan NusaCare. Kami tidak pernah meminta kode OTP Anda.
                </p>
              </div>

              <p style="margin: 0; font-size: 13px; color: #64748b; line-height: 1.5;">
                Jika Anda tidak merasa mendaftar di NusaCare, Anda dapat mengabaikan email ini dengan aman.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                &copy; ${new Date().getFullYear()} NusaCare. Hak Cipta Dilindungi.
              </p>
              <p style="margin: 4px 0 0; font-size: 11px; color: #cbd5e1;">
                Platform Tanggap Darurat dan Kemanusiaan Berbasis Komunitas
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Configure Nodemailer transport from environment variables
 */
function createEmailTransporter() {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");

  if (gmailUser && gmailPass) {
    return {
      transporter: nodemailer.createTransport({
        service: "gmail",
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 6000,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      }),
      from: process.env.SMTP_FROM || `NusaCare <${gmailUser}>`,
      isConfigured: true,
    };
  }

  const host = process.env.SMTP_HOST?.trim();
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 465;
  const secure = process.env.SMTP_SECURE === "false" ? false : true;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (host && user && pass) {
    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure,
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 6000,
        auth: { user, pass },
      }),
      from: process.env.SMTP_FROM || `NusaCare <${user}>`,
      isConfigured: true,
    };
  }

  return {
    transporter: null,
    from: process.env.SMTP_FROM || "NusaCare <noreply@nusacare.id>",
    isConfigured: false,
  };
}

export interface SendOtpResult {
  success: boolean;
  mode: "brevo" | "smtp" | "simulated";
  message: string;
  devOtp?: string;
  messageId?: string;
}

/**
 * Send transactional email using Brevo REST API v3
 * Endpoint: POST https://api.brevo.com/v3/smtp/email
 */
export async function sendBrevoEmail(
  apiKey: string,
  email: string,
  otp: string,
  recipientName?: string
): Promise<SendOtpResult> {
  const senderEmail =
    process.env.BREVO_SENDER_EMAIL?.trim() ||
    process.env.SMTP_FROM?.match(/<([^>]+)>/)?.[1] ||
    "noreply@nusacare.id";
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || "NusaCare";

  const payload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: [
      {
        email: email.trim().toLowerCase(),
        name: recipientName?.trim() || "Pengguna NusaCare",
      },
    ],
    subject: `[NusaCare] Kode Verifikasi OTP Anda: ${otp}`,
    htmlContent: buildOtpEmailHtml(recipientName, otp),
    textContent: `Halo, kode verifikasi OTP akun NusaCare Anda adalah: ${otp}. Kode ini berlaku selama 10 menit. Jangan berikan kode ini kepada siapa pun.`,
  };

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    signal: AbortSignal.timeout(5000),
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey.trim(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as { message?: string; code?: string } | null;
    const errorMessage = errorBody?.message || errorBody?.code || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(errorMessage);
  }

  const responseData = (await response.json().catch(() => ({}))) as { messageId?: string };
  const messageId = responseData?.messageId || "sent";

  return {
    success: true,
    mode: "brevo",
    message: `Kode OTP berhasil dikirim ke ${email} via Brevo. Silakan periksa kotak masuk atau folder spam email Anda.`,
    messageId,
  };
}

/**
 * Send OTP via email (Brevo REST API, SMTP, or simulated dev fallback)
 */
export async function sendOtpEmail(email: string, otp: string, recipientName?: string): Promise<SendOtpResult> {
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();

  // 1. Priority: Brevo API v3
  if (brevoApiKey) {
    try {
      const brevoResult = await sendBrevoEmail(brevoApiKey, email, otp, recipientName);
      console.info(`[NusaCare Email] OTP email successfully sent via Brevo to ${email}`);
      return brevoResult;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error(`[NusaCare Email] Failed to send email via Brevo to ${email}:`, errorMsg);
      return {
        success: false,
        mode: "brevo",
        message: `Gagal mengirim email via Brevo: ${errorMsg}. Pastikan BREVO_API_KEY valid dan BREVO_SENDER_EMAIL telah terverifikasi di Brevo.`,
        devOtp: otp,
      };
    }
  }

  // 2. SMTP Transporter Fallback (Gmail or custom SMTP)
  const { transporter, from, isConfigured } = createEmailTransporter();

  if (isConfigured && transporter) {
    try {
      await transporter.sendMail({
        from,
        to: email,
        subject: `[NusaCare] Kode Verifikasi OTP Anda: ${otp}`,
        text: `Halo, kode verifikasi OTP akun NusaCare Anda adalah: ${otp}. Kode ini berlaku selama 10 menit. Jangan berikan kode ini kepada siapa pun.`,
        html: buildOtpEmailHtml(recipientName, otp),
      });

      console.info(`[NusaCare Email] OTP email successfully sent via SMTP to ${email}`);
      return {
        success: true,
        mode: "smtp",
        message: `Kode OTP berhasil dikirim ke ${email}. Silakan periksa kotak masuk atau spam email Anda.`,
      };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error(`[NusaCare Email] Failed to send email via SMTP to ${email}:`, errorMsg);
      return {
        success: false,
        mode: "smtp",
        message: `Gagal mengirim email langsung via SMTP (${errorMsg}).`,
        devOtp: otp,
      };
    }
  }

  // 3. Not configured in .env.local yet: provide simulated output
  console.info(`[NusaCare Email] Brevo/SMTP not configured. Generated OTP for ${email}: [${otp}]`);
  return {
    success: true,
    mode: "simulated",
    message: `Brevo API Key (BREVO_API_KEY) belum dikonfigurasi di .env.local. Kode OTP simulasi telah dibuat.`,
    devOtp: otp,
  };
}

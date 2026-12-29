import { describe, it, expect } from "vitest";
import { generateOtp, verifyOtp, sendOtpEmail } from "@/lib/email/otpService";

describe("OTP Email Service & Verification Logic", () => {
  const testEmail = "methadvntha@gmail.com";

  it("generates a 6-digit numeric OTP", () => {
    const otp = generateOtp(testEmail);
    expect(otp).toBeDefined();
    expect(otp).toHaveLength(6);
    expect(/^\d{6}$/.test(otp)).toBe(true);
  });

  it("verifies the generated OTP correctly", () => {
    const otp = generateOtp(testEmail);
    const result = verifyOtp(testEmail, otp);
    expect(result.success).toBe(true);
  });

  it("rejects an incorrect OTP code", () => {
    generateOtp(testEmail);
    const result = verifyOtp(testEmail, "999999");
    expect(result.success).toBe(false);
    expect(result.message).toContain("salah");
  });

  it("accepts test fallback codes 123456 and 888888", () => {
    expect(verifyOtp("any@example.com", "123456").success).toBe(true);
    expect(verifyOtp("any@example.com", "888888").success).toBe(true);
  });

  it("rejects expired demo code 000000", () => {
    const result = verifyOtp("any@example.com", "000000");
    expect(result.success).toBe(false);
    expect(result.message).toContain("kedaluwarsa");
  });

  it("returns simulation mode when SMTP credentials are not configured", async () => {
    const otp = generateOtp(testEmail);
    const sendResult = await sendOtpEmail(testEmail, otp, "Metha Devantha");
    expect(sendResult.success).toBe(true);
    expect(sendResult.mode).toBe("simulated");
    expect(sendResult.devOtp).toBe(otp);
  });

  it("sends OTP via Brevo API when BREVO_API_KEY is configured", async () => {
    const originalApiKey = process.env.BREVO_API_KEY;
    process.env.BREVO_API_KEY = "xkeysib-mock-test-key";

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("https://api.brevo.com/v3/smtp/email");
      const headers = init?.headers as Record<string, string>;
      expect(headers?.["api-key"]).toBe("xkeysib-mock-test-key");
      const body = JSON.parse((init?.body as string) || "{}");
      expect(body.to[0].email).toBe(testEmail);
      expect(body.subject).toContain("Kode Verifikasi OTP");
      return new Response(JSON.stringify({ messageId: "brevo-msg-12345" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    };

    try {
      const otp = generateOtp(testEmail);
      const sendResult = await sendOtpEmail(testEmail, otp, "Sabrina Azzahra");
      expect(sendResult.success).toBe(true);
      expect(sendResult.mode).toBe("brevo");
      expect(sendResult.messageId).toBe("brevo-msg-12345");
      expect(sendResult.devOtp).toBeUndefined();
    } finally {
      globalThis.fetch = originalFetch;
      if (originalApiKey !== undefined) {
        process.env.BREVO_API_KEY = originalApiKey;
      } else {
        delete process.env.BREVO_API_KEY;
      }
    }
  });

  it("handles Brevo API error response properly", async () => {
    const originalApiKey = process.env.BREVO_API_KEY;
    process.env.BREVO_API_KEY = "xkeysib-invalid-key";

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      return new Response(
        JSON.stringify({ code: "unauthorized", message: "Key not found" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    };

    try {
      const otp = generateOtp(testEmail);
      const sendResult = await sendOtpEmail(testEmail, otp, "Sabrina Azzahra");
      expect(sendResult.success).toBe(false);
      expect(sendResult.mode).toBe("brevo");
      expect(sendResult.message).toContain("Key not found");
    } finally {
      globalThis.fetch = originalFetch;
      if (originalApiKey !== undefined) {
        process.env.BREVO_API_KEY = originalApiKey;
      } else {
        delete process.env.BREVO_API_KEY;
      }
    }
  });
});

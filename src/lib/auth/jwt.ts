import crypto from "crypto";
import { Role } from "@/types/role";

export interface AuthJwtPayload {
  sub: string;
  role: Role;
  email: string;
  iat: number;
  exp: number;
}

const DEFAULT_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getJwtSecret(): string {
  const configured = process.env.AUTH_JWT_SECRET || process.env.JWT_SECRET;
  if (configured && configured.trim().length >= 16) {
    return configured.trim();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_JWT_SECRET wajib dikonfigurasi pada environment production.");
  }
  // Ephemeral fallback ONLY for local non-production test/dev runs without env loaded
  return "nusacare_local_dev_jwt_fallback_key_change_in_env";
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf.toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

export function signAuthToken(
  claims: { sub: string; role: Role; email: string },
  ttlSeconds = DEFAULT_TTL_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadObj: AuthJwtPayload = {
    sub: claims.sub,
    role: claims.role,
    email: claims.email,
    iat: now,
    exp: now + ttlSeconds,
  };
  const payload = base64UrlEncode(JSON.stringify(payloadObj));
  const signingInput = `${header}.${payload}`;
  const signature = crypto
    .createHmac("sha256", getJwtSecret())
    .update(signingInput)
    .digest("base64url");
  return `${signingInput}.${signature}`;
}

export function verifyAuthToken(token: string): AuthJwtPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getJwtSecret())
      .update(`${headerB64}.${payloadB64}`)
      .digest();
    const providedSig = Buffer.from(sigB64, "base64url");
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as Partial<AuthJwtPayload>;
    if (!payload.sub || !payload.exp) return null;
    if (Math.floor(Date.now() / 1000) > Number(payload.exp)) return null;

    return {
      sub: String(payload.sub),
      role: (payload.role as Role) || "user",
      email: String(payload.email || ""),
      iat: Number(payload.iat || 0),
      exp: Number(payload.exp),
    };
  } catch {
    return null;
  }
}

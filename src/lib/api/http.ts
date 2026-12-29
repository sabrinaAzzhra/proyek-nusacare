import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db/mysql";
import { CanonicalPermission, Permission, Role, Scope } from "@/types/role";
import { evaluateAuthorization, AuthorizationResult } from "@/config/permissions";
import { UserProfile } from "@/types/auth";
import { verifyAuthToken } from "@/lib/auth/jwt";

export const SESSION_COOKIE_NAME = "nc_session";

function getPermissionsForRole(role: Role): CanonicalPermission[] {
  if (role === "guest") {
    return ["incident.view", "campaign.view", "map.view"];
  }
  const userPerms: CanonicalPermission[] = [
    "report.create",
    "volunteer.apply",
    "aid_request.create",
    "forum.create",
    "forum.report",
    "incident.view",
    "campaign.view",
    "map.view",
    "notification.view",
  ];
  if (role === "user") return userPerms;
  if (role === "officer") {
    return [
      ...userPerms,
      "report.review",
      "report.verify",
      "evidence.request",
      "incident.create",
      "incident.manage",
      "assessment.manage",
      "donation_campaign.create",
      "donation_campaign.manage",
      "donation_finance.manage",
      "volunteer_campaign.create",
      "volunteer.manage",
      "aid.manage",
      "aid_tracking.update",
      "incident_update.create",
      "emergency_alert.create",
      "forum.moderate",
      "analytics.operational.view",
      "field_task.manage",
    ];
  }
  if (role === "partner") {
    return [
      ...userPerms,
      "partner.verification",
      "partner.assessment",
      "partner.volunteer",
      "partner.distribution",
      "partner.update",
      "partner.aid_fulfillment",
    ];
  }
  return [
    ...userPerms,
    "user.manage",
    "officer.manage",
    "partner.manage",
    "permission.manage",
    "scope.manage",
    "master_data.manage",
    "system_config.manage",
    "audit.view",
    "analytics.global.view",
    "security.manage",
  ];
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  [key: string]: unknown;
}

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-App-Version, X-User-Id",
};

export function handleCorsOptions(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export function apiCorsJson(payload: unknown, status = 200): NextResponse {
  return NextResponse.json(payload, { status, headers: CORS_HEADERS });
}

export function attachSessionCookie(res: NextResponse, token: string): NextResponse {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export function apiOk<T>(
  data: T,
  message = "OK",
  meta?: ApiMeta,
  status = 200
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      ...(meta ? { meta } : {}),
    },
    { status, headers: CORS_HEADERS }
  );
}

export function apiFail(
  message: string,
  errorCode = "BAD_REQUEST",
  status = 400,
  errors?: Record<string, string[]>
): NextResponse {
  return NextResponse.json(
    {
      success: false,
      message,
      error_code: errorCode,
      ...(errors ? { errors } : {}),
    },
    { status, headers: CORS_HEADERS }
  );
}

export interface AuthenticatedDbUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: string;
  isActive: boolean;
  location: string;
  profileArea: string;
  bio: string;
  avatarUrl: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  volunteerProfile: {
    skills: string[];
    availability: string;
    experience: string;
    preferredTasks: string[];
  };
  settings: UserSettingsPayload;
  permissions: string[];
  scopes: Scope[];
}

export function authorizeDbUser(
  dbUser: AuthenticatedDbUser,
  permission: string,
  targetScope?: Scope
): AuthorizationResult {
  const userProfile: UserProfile = {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    phone: dbUser.phone,
    role: dbUser.role,
    permissions: dbUser.permissions as Permission[],
    scopes: dbUser.scopes?.length ? dbUser.scopes : [{ type: "national", name: "Nasional" }],
    isActive: dbUser.isActive,
  };
  return evaluateAuthorization({
    user: userProfile,
    role: dbUser.role,
    permission,
    targetScope,
  });
}

export interface UserSettingsPayload {
  alertNotifications: boolean;
  bmkgPush: boolean;
  reportUpdates: boolean;
  donationReceipts: boolean;
  volunteerReminders: boolean;
  emergencyContactName: string;
  emergencyContactPhone: string;
  anonymousDonationDefault: boolean;
  hidePhoneInForum: boolean;
  allowVolunteerContact: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettingsPayload = {
  alertNotifications: true,
  bmkgPush: true,
  reportUpdates: true,
  donationReceipts: true,
  volunteerReminders: true,
  emergencyContactName: "",
  emergencyContactPhone: "",
  anonymousDonationDefault: false,
  hidePhoneInForum: false,
  allowVolunteerContact: true,
  reducedMotion: false,
  highContrast: false,
};

export function parseJsonSafe<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function mapDbUserRow(row: Record<string, unknown>): AuthenticatedDbUser {
  const role = ((row.role as string) || "user") as Role;
  const rawSettings = parseJsonSafe<Partial<UserSettingsPayload>>(row.settings_json, {});
  const skills = parseJsonSafe<string[]>(row.volunteer_skills, []);
  const location = String(row.location || row.profile_area || "Kabupaten Bandung, Jawa Barat");
  const emergencyName = String(row.emergency_contact_name || rawSettings.emergencyContactName || "");
  const emergencyPhone = String(row.emergency_contact_phone || rawSettings.emergencyContactPhone || "");

  return {
    id: String(row.id),
    name: String(row.name || "Warga NusaCare"),
    email: String(row.email || ""),
    phone: String(row.phone || ""),
    role,
    status: String(row.status || "ACTIVE"),
    isActive: row.is_active === 1 || row.is_active === true,
    location,
    profileArea: String(row.profile_area || location),
    bio: String(row.bio || ""),
    avatarUrl: String(row.avatar_url || ""),
    emergencyContactName: emergencyName,
    emergencyContactPhone: emergencyPhone,
    volunteerProfile: {
      skills,
      availability: String(row.volunteer_availability || ""),
      experience: String(row.volunteer_experience || ""),
      preferredTasks: parseJsonSafe<string[]>(row.volunteer_preferred_tasks, []),
    },
    settings: {
      ...DEFAULT_USER_SETTINGS,
      ...rawSettings,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
    },
    permissions: getPermissionsForRole(role),
    scopes: parseJsonSafe<Scope[]>(row.scopes_json, [{ type: "national", name: "Nasional" }]),
  };
}

function readCookieFromRequest(req: NextRequest, name: string): string | null {
  try {
    const cookieVal = req.cookies?.get?.(name)?.value;
    if (cookieVal) return cookieVal.trim();
  } catch {
    // Fallback to raw Cookie header parsing
  }
  const cookieHeader = req.headers.get("cookie") || "";
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      return decodeURIComponent(rest.join("=")).trim() || null;
    }
  }
  return null;
}

/**
 * Extracts and verifies a signed JWT from Authorization Bearer header or HttpOnly session cookie.
 * Does NOT accept spoofable query params or raw X-User-Id headers.
 */
export function extractVerifiedTokenUserId(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const verified = verifyAuthToken(token);
    if (verified?.sub) return verified.sub;
  }

  const cookieToken = readCookieFromRequest(req, SESSION_COOKIE_NAME);
  if (cookieToken) {
    const verified = verifyAuthToken(cookieToken);
    if (verified?.sub) return verified.sub;
  }

  return null;
}

/**
 * Extracts session user ID from JWT Bearer token, cookie, or test-mode legacy token.
 * Note: runtime endpoints use `resolveAuthenticatedUser` which enforces cryptographic JWT verification.
 */
export function extractTokenUserId(req: NextRequest): string | null {
  const verifiedSub = extractVerifiedTokenUserId(req);
  if (verifiedSub) return verifiedSub;

  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token.startsWith("nusa_session_")) {
      return token.slice("nusa_session_".length).trim() || null;
    }
    if (token && !token.startsWith("guest") && !token.includes(".")) {
      return token;
    }
  }
  const headerUser = req.headers.get("x-user-id")?.trim();
  if (headerUser) return headerUser;
  const queryUser = req.nextUrl.searchParams.get("userId")?.trim();
  if (queryUser) return queryUser;
  return null;
}

export async function resolveAuthenticatedUser(
  req: NextRequest,
  fallbackUserId?: string
): Promise<AuthenticatedDbUser | null> {
  const userId = extractVerifiedTokenUserId(req) || fallbackUserId?.trim() || null;
  if (!userId) return null;

  try {
    const rows = await query<Record<string, unknown>[]>(
      "SELECT * FROM users WHERE id = ? LIMIT 1",
      [userId]
    );
    if (!rows || rows.length === 0) return null;
    const mapped = mapDbUserRow(rows[0]);
    if (mapped.status !== "ACTIVE" || !mapped.isActive) {
      return null;
    }
    return mapped;
  } catch {
    return null;
  }
}

export async function requireAuthenticatedUser(
  req: NextRequest
): Promise<{ user: AuthenticatedDbUser } | { response: NextResponse }> {
  const user = await resolveAuthenticatedUser(req);
  if (!user) {
    return {
      response: apiFail("Autentikasi diperlukan atau sesi telah berakhir.", "UNAUTHORIZED", 401),
    };
  }
  return { user };
}

export async function requirePermission(
  req: NextRequest,
  permission: string,
  targetScope?: Scope
): Promise<{ user: AuthenticatedDbUser } | { response: NextResponse }> {
  const authCheck = await requireAuthenticatedUser(req);
  if ("response" in authCheck) return authCheck;

  const evalResult = authorizeDbUser(authCheck.user, permission, targetScope);
  if (!evalResult.allowed) {
    return {
      response: apiFail(
        evalResult.reason || "Anda tidak memiliki izin untuk aksi ini.",
        "FORBIDDEN",
        403
      ),
    };
  }
  return { user: authCheck.user };
}

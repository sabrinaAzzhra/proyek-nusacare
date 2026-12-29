export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: Record<string, unknown>;
  error_code?: string;
}

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const token =
      localStorage.getItem("nc_token") || localStorage.getItem("nc_auth_token");
    if (!token || token === "mock-session-token") return null;
    return token;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredAccessToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  const payload = (await res.json().catch(() => null)) as
    | ApiEnvelope<T>
    | { success?: boolean; message?: string; error?: string; data?: T }
    | null;

  if (!res.ok || (payload && payload.success === false)) {
    const msg =
      payload?.message ||
      (payload && "error" in payload ? payload.error : undefined) ||
      `Permintaan gagal (${res.status})`;
    throw new Error(msg);
  }

  if (payload && "data" in payload && payload.data !== undefined) {
    return payload.data as T;
  }
  return payload as T;
}

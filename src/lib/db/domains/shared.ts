import { parseJsonSafe } from "@/lib/api/http";
import { insertRowIgnoreSafe } from "@/lib/db/rowHelpers";
import { CreateNotificationDTO } from "@/types/notifications";

export function isoString(val: unknown, fallback = new Date()): string {
  if (!val) return fallback.toISOString();
  if (val instanceof Date) return val.toISOString();
  const parsed = new Date(String(val));
  return Number.isNaN(parsed.getTime()) ? fallback.toISOString() : parsed.toISOString();
}

export function normalizeDisasterType(raw: unknown): string {
  const s = String(raw || "Lainnya").trim();
  const upper = s.toUpperCase();
  const map: Record<string, string> = {
    BANJIR: "Banjir",
    LONGSOR: "Tanah Longsor",
    TANAH_LONGSOR: "Tanah Longsor",
    GEMPA: "Gempa Bumi",
    GEMPA_BUMI: "Gempa Bumi",
    KEBAKARAN: "Kebakaran Hutan",
    KEBAKARAN_HUTAN: "Kebakaran Hutan",
    ERUPSI: "Erupsi Gunung Api",
    GUNUNG_MELETUS: "Erupsi Gunung Api",
    CUACA_EKSTRIM: "Cuaca Ekstrim",
    ANGIN_PUTING_BELIUNG: "Cuaca Ekstrim",
    TSUNAMI: "Tsunami",
    GELOMBANG_PASANG: "Gelombang Pasang",
    KEKERINGAN: "Kekeringan",
    LAINNYA: "Lainnya",
  };
  return map[upper] || s;
}

export function normalizeIncidentPriority(rawSeverity: unknown, rawPriority?: unknown): "Critical" | "High" | "Medium" | "Low" {
  const candidate = String(rawPriority || rawSeverity || "Medium").toLowerCase();
  if (candidate.includes("crit") || candidate === "darurat") return "Critical";
  if (candidate.includes("high") || candidate === "tinggi") return "High";
  if (candidate.includes("low") || candidate === "rendah") return "Low";
  return "Medium";
}

export function normalizeIncidentStatus(rawStatus: unknown): string {
  const s = String(rawStatus || "ACTIVE_RESPONSE").toUpperCase();
  if (s === "ACTIVE") return "ACTIVE_RESPONSE";
  if (s === "CONTAINED") return "RECOVERY";
  return s;
}

export async function createUserNotification(dto: CreateNotificationDTO): Promise<void> {
  try {
    await insertRowIgnoreSafe("notifications", {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user_id: dto.userId,
      recipient_role: dto.recipientRole || null,
      category: dto.category,
      priority: dto.priority || "MEDIUM",
      source_name: dto.source || null,
      external_id: dto.externalId || null,
      scope_json: dto.scope ? JSON.stringify(dto.scope) : null,
      title: dto.title,
      message: dto.message,
      status: "UNREAD",
      source_type: dto.sourceType,
      source_id: dto.sourceId,
      deep_link: dto.deepLink,
      created_at: new Date(),
    });
  } catch {
    // Notification creation must not fail the primary write operation
  }
}

export function parseArray<T>(raw: unknown): T[] {
  return parseJsonSafe<T[]>(raw, []);
}

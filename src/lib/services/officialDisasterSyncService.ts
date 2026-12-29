import { BmkgService, isBmkgAlertExpired } from "@/lib/services/bmkgService";
import { mockStore, STORAGE_KEYS } from "@/lib/data/mockStore";
import {
  insertDbExternalSourceLog,
  upsertSyncedAlertsToDb,
} from "@/lib/db/domains/communityDomain";
import {
  notifyBmkgEarlyWarning,
  notifyBnpbBpbdInfo,
  notifySuperAdminSystemAlert,
  OfficialInfoEvent,
} from "@/features/notifications/services/notificationDispatcher";
import { EmergencyAlert } from "@/types/alerts";
import { ExternalSourceSyncLog, NotificationPriority } from "@/types/notifications";

export interface OfficialDatasetInput {
  externalId?: string;
  title: string;
  message: string;
  region: string;
  disasterType?: string;
  priority?: NotificationPriority;
  validUntil?: string;
  sourceUrl?: string;
  publishedAt?: string;
}

export interface OfficialIntegrationStatus {
  bmkg: "LIVE_CONFIGURED";
  bnpb: "LIVE_CONFIGURED" | "UNAVAILABLE";
  bpbd: "LIVE_CONFIGURED" | "UNAVAILABLE";
  bnpbConfiguredUrl: boolean;
  bpbdConfiguredUrl: boolean;
}

export function getOfficialIntegrationStatus(): OfficialIntegrationStatus {
  const bnpbUrl = process.env.BNPB_API_URL?.trim();
  const bpbdUrl = process.env.BPBD_API_URL?.trim();
  return {
    bmkg: "LIVE_CONFIGURED",
    bnpb: bnpbUrl ? "LIVE_CONFIGURED" : "UNAVAILABLE",
    bpbd: bpbdUrl ? "LIVE_CONFIGURED" : "UNAVAILABLE",
    bnpbConfiguredUrl: Boolean(bnpbUrl),
    bpbdConfiguredUrl: Boolean(bpbdUrl),
  };
}

async function recordSyncLog(entry: Omit<ExternalSourceSyncLog, "id" | "syncedAt">): Promise<ExternalSourceSyncLog> {
  const log = mockStore.recordExternalSourceLog(entry);
  await insertDbExternalSourceLog(log).catch(() => {});
  return log;
}

export async function syncBmkgAndNotify(forceRefresh = true): Promise<{
  success: boolean;
  alerts: EmergencyAlert[];
  notificationsSent: number;
  log: ExternalSourceSyncLog;
}> {
  try {
    const syncRes = await BmkgService.syncAlertsToSystem(forceRefresh);
    const activeAlerts = syncRes.alerts.filter((a) => !isBmkgAlertExpired(a));

    let notificationsSent = 0;
    for (const alert of activeAlerts) {
      const sent = await notifyBmkgEarlyWarning(alert, false);
      notificationsSent += sent.length;
    }

    if (!syncRes.success && activeAlerts.length === 0) {
      await notifySuperAdminSystemAlert({
        externalId: `bmkg-sync-fail:${new Date().toISOString().slice(0, 13)}`,
        title: "Sinkronisasi Peringatan Dini BMKG Gagal",
        message:
          "Feed resmi BMKG tidak dapat dijangkau atau tidak mengembalikan peringatan aktif. Data lama tidak ditimpa secara paksa; cek koneksi ke canal BMKG.",
        priority: "HIGH",
        source: "Integrasi BMKG",
        deepLink: "/admin/notifications",
        sendEmail: false,
      });

      const log = await recordSyncLog({
        source: "BMKG",
        status: "FAILED",
        recordsFetched: 0,
        recordsInserted: 0,
        notificationsSent: 0,
        errorMessage: "Gagal mengambil data aktif dari endpoint resmi BMKG.",
      });

      return { success: false, alerts: [], notificationsSent: 0, log };
    }

    const log = await recordSyncLog({
      source: "BMKG",
      status: "SUCCESS",
      recordsFetched: activeAlerts.length,
      recordsInserted: activeAlerts.length,
      notificationsSent,
    });

    return {
      success: true,
      alerts: activeAlerts,
      notificationsSent,
      log,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "BMKG sync exception";
    await notifySuperAdminSystemAlert({
      externalId: `bmkg-sync-error:${new Date().toISOString().slice(0, 13)}`,
      title: "Gangguan Sinkronisasi Sumber Resmi BMKG",
      message: `Proses sinkronisasi BMKG mengalami error: ${msg}`,
      priority: "CRITICAL",
      source: "Integrasi BMKG",
      deepLink: "/admin/notifications",
      sendEmail: false,
    });

    const log = await recordSyncLog({
      source: "BMKG",
      status: "FAILED",
      recordsFetched: 0,
      recordsInserted: 0,
      notificationsSent: 0,
      errorMessage: msg,
    });

    return { success: false, alerts: [], notificationsSent: 0, log };
  }
}

export async function ingestOfficialExternalDataset(
  source: "BNPB" | "BPBD",
  rawItems: OfficialDatasetInput[]
): Promise<{
  success: boolean;
  insertedAlerts: EmergencyAlert[];
  skippedExpired: number;
  skippedDuplicates: number;
  notificationsSent: number;
  log: ExternalSourceSyncLog;
}> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error(`Dataset ${source} harus berupa array JSON yang tidak kosong.`);
  }

  const nowMs = Date.now();
  const existingAlerts = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []);
  const insertedAlerts: EmergencyAlert[] = [];
  let skippedExpired = 0;
  let skippedDuplicates = 0;
  let notificationsSent = 0;

  for (const item of rawItems) {
    if (!item?.title?.trim() || !item?.message?.trim() || !item?.region?.trim()) {
      throw new Error(`Setiap entri dataset ${source} wajib memiliki title, message, dan region.`);
    }

    if (item.validUntil) {
      const expMs = Date.parse(item.validUntil);
      if (!Number.isNaN(expMs) && expMs < nowMs) {
        skippedExpired += 1;
        continue;
      }
    }

    const slug = (item.externalId || `${item.title}-${item.region}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 48);
    const extId = item.externalId?.trim() || `${source.toLowerCase()}-${slug}`;
    const alreadyExists = existingAlerts.some((a) => a.externalId === extId || a.id === extId);
    if (alreadyExists) {
      skippedDuplicates += 1;
      continue;
    }

    const publishedAt = item.publishedAt || new Date().toISOString();
    const urgency =
      item.priority === "CRITICAL" || item.priority === "HIGH" || item.priority === "MEDIUM" || item.priority === "LOW"
        ? item.priority
        : "HIGH";

    // IMPORTANT: Stored as official external alert/bulletin ONLY — never promoted into Citizen Reports or auto-verified Incident
    const alertRecord: EmergencyAlert = {
      id: extId,
      title: item.title.trim(),
      message: item.message.trim(),
      targetArea: item.region.trim(),
      urgency,
      status: "SENT",
      authorId: `${source.toLowerCase()}-official`,
      authorName:
        source === "BNPB"
          ? "BNPB (Badan Nasional Penanggulangan Bencana)"
          : "BPBD (Badan Penanggulangan Bencana Daerah)",
      source,
      alertLevel: urgency === "CRITICAL" ? "AWAS" : urgency === "HIGH" ? "SIAGA" : "WASPADA",
      validPeriod: item.validUntil ? `validUntil: ${item.validUntil}` : "Informasi Resmi Aktif",
      sourceUrl: item.sourceUrl?.trim() || undefined,
      externalId: extId,
      isBmkg: false,
      seenBy: [],
      seenCount: 0,
      sentAt: publishedAt,
      createdAt: publishedAt,
    };

    insertedAlerts.push(alertRecord);

    const officialEvent: OfficialInfoEvent = {
      id: extId,
      externalId: extId,
      source,
      title: alertRecord.title,
      message: alertRecord.message,
      region: alertRecord.targetArea,
      disasterType: item.disasterType,
      priority: urgency,
      sourceUrl: alertRecord.sourceUrl,
      publishedAt,
    };

    const sent = await notifyBnpbBpbdInfo(officialEvent, false);
    notificationsSent += sent.length;
  }

  if (insertedAlerts.length > 0) {
    mockStore.set(STORAGE_KEYS.EMERGENCY_ALERTS, [...insertedAlerts, ...existingAlerts]);
    await upsertSyncedAlertsToDb(
      insertedAlerts.map((a) => ({
        id: a.id,
        title: a.title,
        message: a.message,
        targetArea: a.targetArea,
        urgency: a.urgency,
        status: a.status,
        authorId: a.authorId,
        authorName: a.authorName,
        source: a.source,
        alertLevel: a.alertLevel,
        validPeriod: a.validPeriod,
        sourceUrl: a.sourceUrl,
        externalId: a.externalId,
        createdAt: a.createdAt,
      }))
    ).catch(() => {});
  }

  const log = await recordSyncLog({
    source,
    status: "SUCCESS",
    recordsFetched: rawItems.length,
    recordsInserted: insertedAlerts.length,
    notificationsSent,
    errorMessage:
      skippedExpired > 0 || skippedDuplicates > 0
        ? `Dilewati: ${skippedDuplicates} duplikat, ${skippedExpired} kedaluwarsa.`
        : undefined,
  });

  return {
    success: true,
    insertedAlerts,
    skippedExpired,
    skippedDuplicates,
    notificationsSent,
    log,
  };
}

export async function syncBnpbOrBpbdLiveSource(source: "BNPB" | "BPBD"): Promise<{
  success: boolean;
  status: "SUCCESS" | "UNAVAILABLE" | "FAILED";
  log: ExternalSourceSyncLog;
  message: string;
}> {
  const endpointUrl =
    source === "BNPB" ? process.env.BNPB_API_URL?.trim() : process.env.BPBD_API_URL?.trim();

  if (!endpointUrl) {
    const message = `Endpoint API live ${source} (${source}_API_URL) belum tersedia/belum dikonfigurasi. Status tercatat UNAVAILABLE secara transparan; petugas dapat mengimpor dataset resmi ${source} yang tervalidasi.`;
    const log = await recordSyncLog({
      source,
      status: "UNAVAILABLE",
      recordsFetched: 0,
      recordsInserted: 0,
      notificationsSent: 0,
      errorMessage: message,
    });
    return { success: false, status: "UNAVAILABLE", log, message };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(endpointUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    }).finally(() => clearTimeout(timeout));

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} dari endpoint ${source}`);
    }

    const payload = (await res.json()) as
      | OfficialDatasetInput[]
      | { data?: OfficialDatasetInput[]; items?: OfficialDatasetInput[] };
    const rows = Array.isArray(payload)
      ? payload
      : Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.items)
      ? payload.items
      : [];

    const ingested = await ingestOfficialExternalDataset(source, rows);
    return {
      success: true,
      status: "SUCCESS",
      log: ingested.log,
      message: `${ingested.insertedAlerts.length} informasi resmi ${source} disinkronkan.`,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : `Gagal menghubungi feed ${source}`;
    await notifySuperAdminSystemAlert({
      externalId: `${source.toLowerCase()}-sync-fail:${new Date().toISOString().slice(0, 13)}`,
      title: `Kegagalan Sinkronisasi Sumber Resmi ${source}`,
      message: `Feed eksternal ${source} gagal diproses: ${message}`,
      priority: "HIGH",
      source: `Integrasi ${source}`,
      deepLink: "/admin/notifications",
      sendEmail: false,
    });

    const log = await recordSyncLog({
      source,
      status: "FAILED",
      recordsFetched: 0,
      recordsInserted: 0,
      notificationsSent: 0,
      errorMessage: message,
    });
    return { success: false, status: "FAILED", log, message };
  }
}

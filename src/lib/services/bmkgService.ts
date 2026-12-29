import { EmergencyAlert } from "@/types/alerts";
import { mockStore, STORAGE_KEYS } from "@/lib/data/mockStore";
import { upsertSyncedAlertsToDb } from "@/lib/db/domains/communityDomain";
import { isBmkgAlertExpired } from "@/features/alerts/utils";

export { isBmkgAlertExpired };

export interface BmkgWeatherAlertItem {
  id: string;
  title: string;
  targetArea: string;
  description: string;
  validPeriod: string;
  pubDate: string;
  isoDate: string;
  sourceUrl: string;
}

export interface BmkgEarthquakeItem {
  Tanggal?: string;
  Jam?: string;
  DateTime?: string;
  Coordinates?: string;
  Magnitude?: string;
  Kedalaman?: string;
  Wilayah?: string;
  Potensi?: string;
  Dirasakan?: string;
  Shakemap?: string;
  tanggal?: string;
  jam?: string;
  dateTime?: string;
  coordinates?: string;
  magnitude?: string;
  kedalaman?: string;
  wilayah?: string;
  potensi?: string;
  dirasakan?: string;
  shakemap?: string;
}

function toIsoDate(raw?: string): string {
  if (!raw) return new Date().toISOString();
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? new Date().toISOString() : new Date(ms).toISOString();
}

const globalForBmkg = globalThis as unknown as {
  ncBmkgLastSyncMs?: number;
  ncBmkgCachedAlerts?: EmergencyAlert[];
  ncBmkgSyncPromise?: Promise<{
    success: boolean;
    syncedCount: number;
    alerts: EmergencyAlert[];
  }>;
};

const BMKG_CACHE_TTL_MS = 45_000;

export class BmkgService {
  private static readonly NOWCAST_URL = "https://www.bmkg.go.id/alerts/nowcast/id";
  private static readonly AUTOGEMPA_URL = "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json";

  /**
   * Parse RSS nowcasting weather alerts from BMKG XML feed
   */
  public static parseNowcastRss(xmlText: string): BmkgWeatherAlertItem[] {
    const items: BmkgWeatherAlertItem[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(xmlText)) !== null) {
      const itemContent = match[1];

      const titleMatch = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/.exec(itemContent);
      const descMatch = /<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/.exec(itemContent);
      const linkMatch = /<link>([\s\S]*?)<\/link>/.exec(itemContent);
      const pubDateMatch = /<pubDate>([\s\S]*?)<\/pubDate>/.exec(itemContent);
      const guidMatch = /<guid[^>]*>([\s\S]*?)<\/guid>/.exec(itemContent);

      const rawTitle = titleMatch ? titleMatch[1].trim() : "Peringatan Dini Cuaca BMKG";
      const rawDesc = descMatch ? descMatch[1].trim().replace(/\s+/g, " ") : "";
      const rawLink = linkMatch ? linkMatch[1].trim() : "https://www.bmkg.go.id/alerts/nowcast/id";
      const rawPubDate = pubDateMatch ? pubDateMatch[1].trim() : "";
      const isoDate = toIsoDate(rawPubDate);
      const rawGuid = guidMatch ? guidMatch[1].trim() : `bmkg-nowcast-${isoDate}`;

      let targetArea = "Wilayah Terdampak Indonesia";
      let validPeriod = rawPubDate
        ? `Diterbitkan ${rawPubDate}`
        : "sesuai waktu yang diterbitkan BMKG";

      const wilayahMatch = /(?:khususnya di|sebagian wilayah)\s+([^.\n]+)/i.exec(rawDesc);
      if (wilayahMatch && wilayahMatch[1]) {
        const areaSnippet = wilayahMatch[1].trim();
        targetArea = areaSnippet.length > 90 ? `${areaSnippet.slice(0, 87)}...` : areaSnippet;
      } else if (rawTitle.toLowerCase().includes(" di ")) {
        targetArea = rawTitle.split(/ di /i)[1].trim();
      }

      const validMatch = /(?:berlangsung hingga|sampai dengan)\s+([^.\n]+)/i.exec(rawDesc);
      if (validMatch && validMatch[1]) {
        validPeriod = `Berlaku hingga ${validMatch[1].trim()}`;
      }

      items.push({
        id: `bmkg-weather-${rawGuid.replace(/[^a-zA-Z0-9_-]/g, "-")}`,
        title: rawTitle,
        targetArea,
        description: rawDesc || "Berpotensi terjadi cuaca ekstrem. Masyarakat diimbau waspada.",
        validPeriod,
        pubDate: rawPubDate || isoDate,
        isoDate,
        sourceUrl: rawLink,
      });
    }

    return items;
  }

  /**
   * Fetch live weather alerts from BMKG (returns [] when offline/unreachable instead of fake data)
   */
  public static async fetchWeatherAlerts(): Promise<BmkgWeatherAlertItem[]> {
    try {
      const res = await fetch(this.NOWCAST_URL, {
        headers: { "User-Agent": "NusaCare-DisasterAlert/1.0" },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`BMKG HTTP error: ${res.status}`);
      const xml = await res.text();
      return this.parseNowcastRss(xml);
    } catch {
      return [];
    }
  }

  /**
   * Fetch latest earthquake data from BMKG TEWS
   */
  public static async fetchLatestEarthquake(): Promise<BmkgEarthquakeItem | null> {
    try {
      const res = await fetch(this.AUTOGEMPA_URL, {
        headers: { "User-Agent": "NusaCare-DisasterAlert/1.0" },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`BMKG HTTP error: ${res.status}`);
      const json = await res.json();
      return json?.Infogempa?.gempa || null;
    } catch {
      return null;
    }
  }

  /**
   * Transform live BMKG feeds (nowcast weather + autogempa) to sorted EmergencyAlert entities
   */
  public static async getLatestBmkgAlerts(): Promise<EmergencyAlert[]> {
    const alerts: EmergencyAlert[] = [];

    const [weatherAlerts, eq] = await Promise.all([
      this.fetchWeatherAlerts(),
      this.fetchLatestEarthquake(),
    ]);

    for (const w of weatherAlerts) {
      alerts.push({
        id: w.id,
        incidentId: "INC-BMKG-WEATHER",
        incidentTitle: w.title,
        title: w.title,
        message: w.description,
        targetArea: w.targetArea,
        urgency: "HIGH",
        status: "SENT",
        alertLevel: "SIAGA",
        actionLabel: "Instruksi Evakuasi",
        actionUrl: `/app/evacuation?alertId=${w.id}`,
        authorId: "bmkg-official",
        authorName: "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)",
        isBmkg: true,
        source: "BMKG",
        validPeriod: w.validPeriod,
        sourceUrl: w.sourceUrl,
        externalId: w.id,
        createdAt: w.isoDate,
        sentAt: w.isoDate,
        seenCount: 0,
        seenBy: [],
      });
    }

    if (eq) {
      const magStr = eq.Magnitude || eq.magnitude || "0";
      const mag = parseFloat(magStr);
      const wilayah = eq.Wilayah || eq.wilayah || "Wilayah Indonesia";
      const kedalaman = eq.Kedalaman || eq.kedalaman || "-";
      const potensi = eq.Potensi || eq.potensi || "Tidak berpotensi tsunami";
      const dirasakan = eq.Dirasakan || eq.dirasakan || "";
      const tanggal = eq.Tanggal || eq.tanggal || "";
      const jam = eq.Jam || eq.jam || "";
      const rawDateTime = eq.DateTime || eq.dateTime || new Date().toISOString();
      const isoDate = toIsoDate(rawDateTime);

      if (mag > 0) {
        const isTsunami =
          potensi.toLowerCase().includes("tsunami") &&
          !potensi.toLowerCase().includes("tidak berpotensi");
        const eqId = `bmkg-eq-${isoDate.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
        const title = isTsunami
          ? "PERINGATAN DARURAT: Tsunami Status Siaga 1"
          : `Peringatan Dini Gempabumi BMKG (M ${magStr})`;
        const urgency =
          isTsunami || mag >= 5.5 ? "CRITICAL" : mag >= 4.5 ? "HIGH" : "MEDIUM";
        const alertLevel = isTsunami ? "AWAS" : mag >= 5.0 ? "SIAGA" : "WASPADA";
        const feltSnippet = dirasakan ? ` Dirasakan: ${dirasakan}.` : "";

        alerts.push({
          id: eqId,
          incidentId: "INC-BMKG-EARTHQUAKE",
          incidentTitle: `Gempa Bumi M ${magStr} ${wilayah}`,
          title,
          message: `Pusat gempa berada di ${wilayah}. Kedalaman: ${kedalaman}. ${potensi}.${feltSnippet} Warga diimbau waspada dan mengikuti instruksi keselamatan resmi BMKG.`,
          targetArea: wilayah,
          urgency,
          status: "SENT",
          alertLevel,
          actionLabel: "Instruksi Evakuasi",
          actionUrl: `/app/evacuation?alertId=${eqId}`,
          authorId: "bmkg-official",
          authorName: "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)",
          isBmkg: true,
          source: "BMKG",
          validPeriod: `Terjadi pada ${tanggal} ${jam}`.trim(),
          sourceUrl: "https://www.bmkg.go.id/gempabumi",
          externalId: eqId,
          createdAt: isoDate,
          sentAt: isoDate,
          seenCount: 0,
          seenBy: [],
        });
      }
    }

    // Filter out expired alerts and always sort newest BMKG alert first
    const activeAlerts = alerts.filter((a) => !isBmkgAlertExpired(a));
    activeAlerts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return activeAlerts;
  }

  /**
   * Synchronize live BMKG alerts into in-memory mock store & MySQL database.
   * Preserves previous live alerts if external network temporarily fails.
   */
  public static async syncAlertsToSystem(forceRefresh = false): Promise<{
    success: boolean;
    syncedCount: number;
    alerts: EmergencyAlert[];
  }> {
    const now = Date.now();
    if (
      !forceRefresh &&
      globalForBmkg.ncBmkgCachedAlerts &&
      globalForBmkg.ncBmkgCachedAlerts.length > 0 &&
      globalForBmkg.ncBmkgLastSyncMs &&
      now - globalForBmkg.ncBmkgLastSyncMs < BMKG_CACHE_TTL_MS
    ) {
      return {
        success: true,
        syncedCount: globalForBmkg.ncBmkgCachedAlerts.length,
        alerts: globalForBmkg.ncBmkgCachedAlerts,
      };
    }

    if (globalForBmkg.ncBmkgSyncPromise) {
      return globalForBmkg.ncBmkgSyncPromise;
    }

    globalForBmkg.ncBmkgSyncPromise = (async () => {
      const bmkgAlerts = await this.getLatestBmkgAlerts();

      if (bmkgAlerts.length > 0) {
        globalForBmkg.ncBmkgCachedAlerts = bmkgAlerts;
        globalForBmkg.ncBmkgLastSyncMs = Date.now();

        // 1. Update mockStore without letting stale hardcoded seed override live alerts
        const existing = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []);
        const nonBmkg = existing.filter((a) => !a.isBmkg && a.source !== "BMKG");
        mockStore.set(STORAGE_KEYS.EMERGENCY_ALERTS, [...bmkgAlerts, ...nonBmkg]);

        // 2. Upsert into MySQL when DB is online (non-fatal if stopped)
        await upsertSyncedAlertsToDb(
          bmkgAlerts.map((a) => ({
            id: a.id,
            incidentId: a.incidentId,
            title: a.title,
            message: a.message,
            targetArea: a.targetArea,
            urgency: a.urgency,
            status: a.status,
            authorId: a.authorId,
            authorName: a.authorName,
            source: a.source,
            alertLevel: a.alertLevel,
            actionLabel: a.actionLabel,
            actionUrl: a.actionUrl,
            validPeriod: a.validPeriod,
            sourceUrl: a.sourceUrl,
            externalId: a.externalId,
            createdAt: a.createdAt,
          }))
        ).catch(() => {});

        return {
          success: true,
          syncedCount: bmkgAlerts.length,
          alerts: bmkgAlerts,
        };
      }

      // Network failed: return cached live BMKG alerts if we already fetched any earlier
      const cached = globalForBmkg.ncBmkgCachedAlerts || [];
      return {
        success: cached.length > 0,
        syncedCount: cached.length,
        alerts: cached,
      };
    })().finally(() => {
      globalForBmkg.ncBmkgSyncPromise = undefined;
    });

    return globalForBmkg.ncBmkgSyncPromise;
  }
}

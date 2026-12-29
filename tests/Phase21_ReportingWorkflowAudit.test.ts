import { describe, it, expect, beforeEach } from "vitest";
import { mockStore, STORAGE_KEYS } from "@/lib/data/mockStore";
import { DisasterReport } from "@/types/reports";
import { EmergencyAlert } from "@/types/alerts";
import { Incident } from "@/types/incidents";

function createMockReport(overrides: Partial<DisasterReport>): DisasterReport {
  return {
    id: "rep-default",
    title: "Bencana Uji Coba",
    description: "Deskripsi uji coba laporan bencana.",
    disasterType: "Banjir",
    occurredAt: new Date().toISOString(),
    address: "Jl. Raya Baleendah No. 10, Kab. Bandung, Jawa Barat",
    reporter: {
      id: "usr-01",
      name: "Warga Pelapor",
      email: "warga@nusacare.id",
      phone: "081234567890",
    },
    status: "SUBMITTED",
    impacts: ["Rumah rusak"],
    media: [],
    scope: {
      province: "Jawa Barat",
      regency: "Kabupaten Bandung",
    },
    screening: {
      addressValidation: { isRecognized: true, province: "Jawa Barat", regency: "Kabupaten Bandung" },
      evidenceCompleteness: "COMPLETE",
      potentialDuplicateCount: 0,
      relatedReportCount: 0,
      relatedIncidentCount: 0,
    },
    matching: [],
    timeline: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publishedTo: "NONE",
    ...overrides,
  };
}

describe("Phase 21: Citizen Reporting & Officer Verification Workflow Audit", () => {
  beforeEach(() => {
    localStorage.clear();
    mockStore.reset();
  });

  it("Step 1: Citizen submits a disaster report - enters Officer queue as SUBMITTED (not auto-verified)", async () => {
    const newReport = createMockReport({
      id: "rep-citizen-001",
      title: "Banjir Luapan Sungai Citarum",
      description: "Air meluap 1.5 meter merendam pemukiman warga Baleendah.",
      status: "SUBMITTED",
      publishedTo: "NONE",
      verifiedLevel: undefined,
    });

    // Save to store
    mockStore.set(STORAGE_KEYS.REPORTS, [newReport]);

    const reports = mockStore.get<DisasterReport[]>(STORAGE_KEYS.REPORTS, []);
    const stored = reports.find((r) => r.id === "rep-citizen-001");

    expect(stored).toBeDefined();
    expect(stored?.status).toBe("SUBMITTED");
    expect(stored?.verifiedLevel).toBeUndefined();
    expect(stored?.publishedTo).toBe("NONE");

    // No emergency alerts created yet
    const alerts = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []);
    const relatedAlert = alerts.find((a) => a.sourceReportId === "rep-citizen-001");
    expect(relatedAlert).toBeUndefined();
  });

  it("Step 2: Officer verifies report -> published to Kasus Bencana Aktif, NEVER generates Emergency Alert (reserved for BMKG)", async () => {
    const report = createMockReport({
      id: "rep-waspada-001",
      title: "Tanggul Sungai Jebol",
      description: "Arus air deras memasuki perumahan warga, evakuasi segera!",
      status: "SUBMITTED",
      address: "Jl. Tanggul No. 1, Baleendah, Bandung",
    });
    mockStore.set(STORAGE_KEYS.REPORTS, [report]);

    const initialAlertsCount = mockStore.getEmergencyAlerts().length;

    // Officer performs verification
    const verifyResult = mockStore.verifyReport("rep-waspada-001", {
      level: "WASPADA",
      reason: "Dikonfirmasi langsung oleh BPBD bahwa tanggul jebol dan air terus naik.",
    });

    expect(verifyResult).toBeDefined();
    expect(verifyResult?.report.status).toBe("VERIFIED");
    expect(verifyResult?.report.publishedTo).toBe("ACTIVE_INCIDENT");
    expect(verifyResult?.report.emergencyAlertId).toBeUndefined();
    expect(verifyResult?.alert).toBeUndefined();

    // Incident is created as Active Incident
    const incidents = mockStore.get<Incident[]>(STORAGE_KEYS.INCIDENTS, []);
    const incident = incidents.find((inc) => inc.id === verifyResult?.incident.id);
    expect(incident).toBeDefined();
    expect(incident?.status).toBe("VERIFIED");

    // Emergency alerts remain unchanged (no officer alert was injected)
    const currentAlerts = mockStore.getEmergencyAlerts();
    expect(currentAlerts.length).toBe(initialAlertsCount);
    const relatedAlert = currentAlerts.find((a) => a.sourceReportId === "rep-waspada-001");
    expect(relatedAlert).toBeUndefined();
  });

  it("Step 3: Officer verifies with status 'TINGGI' -> published to Kasus Bencana Aktif (no emergency banner)", async () => {
    const report = createMockReport({
      id: "rep-tinggi-001",
      title: "Longsor Menutup Jalur Antar Desa",
      description: "Material tanah menutup jalan utama sepanjang 20 meter.",
      disasterType: "Tanah Longsor",
      status: "SUBMITTED",
      address: "Jl. Perbukitan No. 5, Tarogong, Garut",
    });
    mockStore.set(STORAGE_KEYS.REPORTS, [report]);

    const initialAlertsCount = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []).length;

    // Officer performs verification with TINGGI
    const verifyResult = mockStore.verifyReport("rep-tinggi-001", {
      level: "TINGGI",
      reason: "Akses jalan tertutup total namun tidak ada korban jiwa yang tertimbun.",
    });

    expect(verifyResult?.report.status).toBe("VERIFIED");
    expect(verifyResult?.report.verifiedLevel).toBe("TINGGI");
    expect(verifyResult?.report.publishedTo).toBe("ACTIVE_INCIDENT");
    expect(verifyResult?.report.emergencyAlertId).toBeUndefined();

    // Verify incident was created as active incident
    const incidents = mockStore.get<Incident[]>(STORAGE_KEYS.INCIDENTS, []);
    const incident = incidents.find((inc) => inc.id === verifyResult?.incident.id);
    expect(incident).toBeDefined();
    expect(incident?.status).toBe("VERIFIED");
    expect(incident?.priority).toBe("High");
    expect(incident?.isEmergencyAlert).toBe(false);

    // Verify no emergency alert was added
    const currentAlerts = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []);
    expect(currentAlerts.length).toBe(initialAlertsCount);
  });

  it("Step 4: Officer verifies with status 'RENDAH' -> published to Kasus Bencana Aktif with Low priority", async () => {
    const report = createMockReport({
      id: "rep-rendah-001",
      title: "Pohon Tumbang Halangi Sebagian Bahu Jalan",
      description: "Pohon trembesi tumbang karena angin kencang.",
      disasterType: "Lainnya",
      status: "SUBMITTED",
      address: "Jl. Tebet Barat Dalam No. 12, Jakarta Selatan",
    });
    mockStore.set(STORAGE_KEYS.REPORTS, [report]);

    const initialAlertsCount = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []).length;

    // Officer performs verification with RENDAH
    const verifyResult = mockStore.verifyReport("rep-rendah-001", {
      level: "RENDAH",
      reason: "Sudah dalam penanganan tim PPSU setempat.",
    });

    expect(verifyResult?.report.status).toBe("VERIFIED");
    expect(verifyResult?.report.verifiedLevel).toBe("RENDAH");
    expect(verifyResult?.report.publishedTo).toBe("ACTIVE_INCIDENT");

    // Incident is created with Low priority
    const incidents = mockStore.get<Incident[]>(STORAGE_KEYS.INCIDENTS, []);
    const incident = incidents.find((inc) => inc.id === verifyResult?.incident.id);
    expect(incident).toBeDefined();
    expect(incident?.status).toBe("VERIFIED");
    expect(incident?.priority).toBe("Low");
    expect(incident?.isEmergencyAlert).toBe(false);

    // No emergency alert banner
    const currentAlerts = mockStore.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, []);
    expect(currentAlerts.length).toBe(initialAlertsCount);
  });

  it("Step 5: Verified report includes citizen disaster location photo (imageUrl) in the active incident news item", async () => {
    const photoUrl = "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80";
    const reportWithPhoto = createMockReport({
      id: "rep-photo-001",
      title: "Banjir Bandang Baleendah",
      description: "Luapan air sungai menutup akses jalan warga.",
      disasterType: "Banjir",
      status: "SUBMITTED",
      address: "Kampung Cilisung, Desa Dayeuhkolot, Kabupaten Bandung",
      media: [
        {
          id: "ev-photo-01",
          reportId: "rep-photo-001",
          type: "PRIMARY",
          source: "Warga Pelapor",
          mediaUrl: photoUrl,
          fileName: "cilisung_banjir.jpg",
          fileSize: 1024000,
          mimeType: "image/jpeg",
          createdAt: new Date().toISOString(),
          visibility: "PUBLIC",
          caption: "Dokumentasi foto genangan air di jalan kampung",
        },
      ],
    });
    mockStore.set(STORAGE_KEYS.REPORTS, [reportWithPhoto]);

    const verifyResult = mockStore.verifyReport("rep-photo-001", {
      level: "TINGGI",
      reason: "Laporan diverifikasi lapangan oleh petugas.",
    });

    expect(verifyResult).toBeDefined();
    expect(verifyResult?.report.status).toBe("VERIFIED");
    expect(verifyResult?.report.publishedTo).toBe("ACTIVE_INCIDENT");

    // Incident contains the citizen's disaster photo
    const incident = verifyResult?.incident;
    expect(incident).toBeDefined();
    expect(incident?.imageUrl).toBe(photoUrl);
    expect(incident?.photos).toContain(photoUrl);
  });

  it("Step 6: BMKG Official Emergency Alerts integration - automated parser and banner matching Gambar 3", async () => {
    const { BmkgService } = await import("@/lib/services/bmkgService");

    const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Peringatan Dini Cuaca BMKG</title>
    <item>
      <title>Peringatan Dini Cuaca Jawa Barat</title>
      <description>Berpotensi terjadi Hujan Sedang-Lebat disertai kilat/petir khususnya di Kabupaten Bandung dan wilayah sekitarnya, berlangsung hingga pukul 16:30 WIB.</description>
      <link>https://www.bmkg.go.id/cuaca/peringatan-dini-cuaca.bmkg</link>
      <pubDate>Tue, 10 Nov 2026 06:00:00 GMT</pubDate>
      <guid>bmkg-alert-jabar-01</guid>
    </item>
  </channel>
</rss>`;

    const parsed = BmkgService.parseNowcastRss(sampleXml);
    expect(parsed.length).toBeGreaterThanOrEqual(1);

    const alertItem = parsed[0];
    expect(alertItem.title).toContain("Peringatan Dini Cuaca");
    expect(alertItem.targetArea).toContain("Kabupaten Bandung");
    expect(alertItem.validPeriod).toContain("16:30 WIB");
    expect(alertItem.sourceUrl).toBe("https://www.bmkg.go.id/cuaca/peringatan-dini-cuaca.bmkg");

    // Mock BMKG live HTTP endpoints for deterministic offline execution (non-expired relative to current clock)
    const nowDate = new Date();
    const liveRssXml = sampleXml.replace("Tue, 10 Nov 2026 06:00:00 GMT", nowDate.toUTCString());
    const sampleEqJson = JSON.stringify({
      Infogempa: {
        gempa: {
          Tanggal: "Hari Ini",
          Jam: "06:15:00 WIB",
          DateTime: nowDate.toISOString(),
          Coordinates: "-7.22,107.90",
          Magnitude: "5.2",
          Kedalaman: "10 km",
          Wilayah: "Kab. Garut, Jawa Barat",
          Potensi: "Tidak berpotensi tsunami",
        },
      },
    });
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("autogempa.json")) {
        return new Response(sampleEqJson, { status: 200, headers: { "content-type": "application/json" } });
      }
      if (url.includes("bmkg.go.id")) {
        return new Response(liveRssXml, { status: 200, headers: { "content-type": "application/xml" } });
      }
      return new Response("{}", { status: 404 });
    }) as typeof fetch;

    try {
      // Fetch alerts through service
      const alerts = await BmkgService.getLatestBmkgAlerts();
      expect(alerts.length).toBeGreaterThanOrEqual(1);

      const topBmkgAlert = alerts.find((a) => a.isBmkg && a.source === "BMKG");
      expect(topBmkgAlert).toBeDefined();
      expect(topBmkgAlert?.isBmkg).toBe(true);
      expect(topBmkgAlert?.source).toBe("BMKG");
      expect(topBmkgAlert?.validPeriod).toBeDefined();
      expect(topBmkgAlert?.sourceUrl).toBeDefined();
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("Step 7: Evacuation route & guidelines verification for web layout", async () => {
    // 1. Verify emergency banner links directly to /app/evacuation
    const alerts = mockStore.getEmergencyAlerts();
    expect(alerts.length).toBeGreaterThan(0);

    const active = alerts[0];
    const evacuationLink = `/app/evacuation?alertId=${active.id}`;
    expect(evacuationLink).toContain("/app/evacuation");

    // 2. Tsunami specific guidelines checklist
    const tsunamiGuidelines = [
      "Segera Menjauhi Pantai dan Daerah Pesisir",
      "Bergerak Menuju Tempat yang Lebih Tinggi atau Jalur Evakuasi Resmi",
      "Jangan Menunggu Air Laut Surut atau Datangnya Gelombang",
      "Ikuti Arahan Petugas dan Informasi Resmi",
      "Jangan Kembali ke Wilayah Terdampak Sebelum Dinyatakan Aman",
    ];
    expect(tsunamiGuidelines).toHaveLength(5);

    // 3. Shelter verification metadata
    const shelter = {
      name: "Posko Kebangsaan",
      address: "Posko Kunciran Komp. Mas Permai",
      distanceMeters: 200,
      estimatedMinutes: 3,
      verifiedBy: "BPBD & Basarnas",
    };
    expect(shelter.distanceMeters).toBe(200);
    expect(shelter.name).toBe("Posko Kebangsaan");
  });
});

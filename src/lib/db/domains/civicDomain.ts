import { query } from "@/lib/db/mysql";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { insertRowIgnoreSafe, updateRowSafe } from "@/lib/db/rowHelpers";
import {
  AuthenticatedDbUser,
  DEFAULT_USER_SETTINGS,
  UserSettingsPayload,
  mapDbUserRow,
  parseJsonSafe,
} from "@/lib/api/http";
import { calculateDisasterRisk } from "@/lib/risk/disasterRisk";
import { Incident, IncidentPriority, IncidentStatus } from "@/types/incidents";
import { CreateOfficialUpdateDTO, OfficialIncidentUpdate, OfficialUpdateStatus } from "@/types/updates";
import {
  AssessmentHistoryEntry,
  AssessmentImpact,
  AssessmentPriority,
  AssessmentStatus,
  NeedItem,
  NeedsAssessment,
  ResponseFlags,
} from "@/types/assessments";
import { Scope } from "@/types/role";
import { DisasterType, ReportEvidence, ReportImpact, ReportStatus, TimelineEvent, VerifiedLevel } from "@/types/reports";
import { PriorityLevel, PriorityRecommendation, UserRecommendation } from "@/types/smartEngine";
import {
  createUserNotification,
  isoString,
  normalizeDisasterType,
  normalizeIncidentPriority,
  normalizeIncidentStatus,
  parseArray,
} from "./shared";

function mapIncidentRow(row: Record<string, unknown>): Incident & {
  code: string;
  severity: string;
  province: string;
  regency: string;
  latitude: number | null;
  longitude: number | null;
  affectedPeople: number;
  verifiedLevel?: string;
} {
  const priority = normalizeIncidentPriority(row.severity, row.priority);
  const impacts = parseArray<ReportImpact>(row.impacts);
  const photos = parseArray<string>(row.photos);
  const timeline = parseArray<TimelineEvent>(row.timeline_json);
  const id = String(row.id);

  return {
    id,
    code: String(row.code || id.toUpperCase()),
    title: String(row.title || "Kejadian Bencana"),
    disasterType: normalizeDisasterType(row.disaster_type) as DisasterType,
    address: String(row.location_name || row.address || "Lokasi Indonesia"),
    province: String(row.province || ""),
    regency: String(row.regency || ""),
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
    affectedPeople: Number(row.affected_people || 0),
    occurredAt: isoString(row.occurred_at || row.created_at),
    description: String(
      row.description ||
        `Penanganan tanggap darurat kejadian ${normalizeDisasterType(row.disaster_type)} di ${String(row.location_name || "lokasi terdampak")}.`
    ),
    impacts,
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    photos,
    severity: String(row.severity || priority.toUpperCase()),
    status: normalizeIncidentStatus(row.status) as IncidentStatus,
    priority,
    responsibleOfficer: {
      id: "officer-1",
      name: String(row.responsible_officer_name || "Rian Hidayat, S.T."),
      email: String(row.responsible_officer_email || "officer@nusacare.id"),
    },
    scope: { type: "national", name: "Nasional" },
    sourceReportId: String(row.source_report_id || ""),
    evidenceSummary: {
      totalPhotos: photos.length,
      totalVideos: 0,
      evidencePoolCount: photos.length,
    },
    evidencePool: [],
    assessmentStatus: (String(row.assessment_status || "IN_PROGRESS") as Incident["assessmentStatus"]),
    verifiedLevel: row.verified_level ? (String(row.verified_level) as Incident["verifiedLevel"]) : "TINGGI",
    timeline,
    createdAt: isoString(row.created_at),
    updatedAt: isoString(row.updated_at || row.created_at),
  };
}

export async function listIncidents(params?: {
  disasterType?: string;
  status?: string;
  severity?: string;
  search?: string;
}) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM incidents ORDER BY created_at DESC"
  );

  let items = rows.map((r) => {
    const inc = mapIncidentRow(r);
    const risk = calculateDisasterRisk(inc);
    return {
      ...inc,
      riskAssessment: risk,
    };
  });

  if (params?.disasterType && params.disasterType !== "ALL") {
    const dt = params.disasterType.toLowerCase();
    items = items.filter((i) => i.disasterType.toLowerCase().includes(dt));
  }
  if (params?.status && params.status !== "ALL") {
    const st = params.status.toUpperCase();
    items = items.filter((i) => i.status.toUpperCase() === st || (st === "ACTIVE" && i.status === "ACTIVE_RESPONSE"));
  }
  if (params?.severity && params.severity !== "ALL") {
    const sv = params.severity.toUpperCase();
    items = items.filter((i) => i.severity.toUpperCase() === sv || i.priority.toUpperCase() === sv);
  }
  if (params?.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.address.toLowerCase().includes(q) ||
        i.disasterType.toLowerCase().includes(q)
    );
  }

  return items;
}

export async function getIncidentDetail(id: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM incidents WHERE id = ? LIMIT 1",
    [id]
  );
  if (!rows || rows.length === 0) return null;

  const incident = mapIncidentRow(rows[0]);
  const riskAssessment = calculateDisasterRisk(incident);

  const [updatesRows, campRows, oppRows, aidRows] = await Promise.all([
    query<Record<string, unknown>[]>(
      "SELECT * FROM official_updates WHERE incident_id = ? AND (status IS NULL OR status = 'PUBLISHED') ORDER BY published_at DESC, created_at DESC",
      [id]
    ),
    query<Record<string, unknown>[]>(
      "SELECT * FROM donation_campaigns WHERE incident_id = ? ORDER BY created_at DESC",
      [id]
    ),
    query<Record<string, unknown>[]>(
      "SELECT * FROM volunteer_opportunities WHERE incident_id = ? ORDER BY created_at DESC",
      [id]
    ),
    query<Record<string, unknown>[]>(
      "SELECT * FROM aid_requests WHERE incident_id = ? ORDER BY created_at DESC",
      [id]
    ),
  ]);

  const smartPriority = buildPriorityRecommendation(incident, aidRows.length, updatesRows.length);

  return {
    ...incident,
    riskAssessment,
    smartPriority,
    officialUpdates: updatesRows.map(mapOfficialUpdateRow),
    donationCampaigns: campRows.map((c) => ({
      id: String(c.id),
      incidentId: String(c.incident_id || id),
      title: String(c.title),
      targetAmount: Number(c.target_amount || 0),
      collectedAmount: Number(c.collected_amount || 0),
      donorCount: Number(c.donor_count || 0),
      status: String(c.status || "ACTIVE"),
    })),
    volunteerOpportunities: oppRows.map((o) => ({
      id: String(o.id),
      taskTitle: String(o.task_title),
      taskCategory: String(o.task_category),
      organization: String(o.organization || "NusaCare Relawan"),
      location: String(o.location),
      quantityNeeded: Number(o.quantity_needed || 0),
      quantityApproved: Number(o.quantity_approved || 0),
      requiredSkills: parseArray<string>(o.required_skills),
      status: String(o.status || "OPEN"),
    })),
    aidRequests: aidRows.map((a) => ({
      id: String(a.id),
      title: String(a.title || a.category || "Permohonan Logistik"),
      category: String(a.category || "Logistik"),
      quantity: Number(a.quantity || 1),
      unit: String(a.unit || "Paket"),
      urgency: String(a.urgency || "HIGH"),
      status: String(a.status || "SUBMITTED"),
      location: String(a.location_text || ""),
    })),
  };
}

function buildPriorityRecommendation(
  incident: Incident & { affectedPeople: number },
  aidCount: number,
  updateCount: number
): PriorityRecommendation {
  const recommendedPriority: PriorityLevel =
    incident.priority === "Critical" || incident.affectedPeople >= 1000
      ? "CRITICAL"
      : incident.priority === "High"
        ? "HIGH"
        : incident.priority === "Low"
          ? "LOW"
          : "MEDIUM";

  return {
    incidentId: incident.id,
    recommendedPriority,
    currentPriority: incident.priority.toUpperCase() as PriorityLevel,
    factors: [
      {
        name: "Skala Warga Terdampak",
        impact: incident.affectedPeople >= 800 ? "CRITICAL" : "HIGH",
        detail: `${incident.affectedPeople} warga terdampak di ${incident.address}.`,
      },
      {
        name: "Kebutuhan Logistik Aktif",
        impact: aidCount > 0 ? "HIGH" : "MEDIUM",
        detail: `${aidCount} permohonan logistik tercatat & ${updateCount} pembaruan resmi.`,
      },
    ],
    explanation: `Prioritas ${recommendedPriority} dihitung dari tingkat keparahan ${incident.disasterType}, dampak infrastruktur, dan jumlah warga terdampak.`,
    isHumanOverridden: false,
    evaluatedAt: new Date().toISOString(),
  };
}

export function mapOfficialUpdateRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    incidentId: String(r.incident_id),
    title: String(r.title),
    content: String(r.content),
    mediaUrl: r.media_url ? String(r.media_url) : undefined,
    status: String(r.status || "PUBLISHED"),
    authorId: String(r.author_id || "officer-1"),
    authorName: String(r.author_name || "Petugas BPBD"),
    authorRole: String(r.author_role || "Petugas Lapangan"),
    createdAt: isoString(r.created_at),
    publishedAt: isoString(r.published_at || r.created_at),
  };
}

export async function listOfficialUpdates(incidentId?: string, statusFilter?: string) {
  await ensureUserSchemaReady();
  const normalizedStatus = statusFilter ? statusFilter.toUpperCase() : "PUBLISHED";
  const allowAll = normalizedStatus === "ALL";
  let rows: Record<string, unknown>[];
  if (incidentId && allowAll) {
    rows = await query<Record<string, unknown>[]>(
      "SELECT * FROM official_updates WHERE incident_id = ? ORDER BY COALESCE(published_at, created_at) DESC",
      [incidentId]
    );
  } else if (incidentId) {
    rows = await query<Record<string, unknown>[]>(
      "SELECT * FROM official_updates WHERE incident_id = ? AND status = ? ORDER BY COALESCE(published_at, created_at) DESC",
      [incidentId, normalizedStatus]
    );
  } else if (allowAll) {
    rows = await query<Record<string, unknown>[]>(
      "SELECT * FROM official_updates ORDER BY COALESCE(published_at, created_at) DESC LIMIT 50"
    );
  } else {
    rows = await query<Record<string, unknown>[]>(
      "SELECT * FROM official_updates WHERE status IS NULL OR status = ? ORDER BY COALESCE(published_at, created_at) DESC LIMIT 50",
      [normalizedStatus]
    );
  }
  return rows.map(mapOfficialUpdateRow);
}

export async function getOfficialUpdateById(id: string): Promise<OfficialIncidentUpdate | null> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM official_updates WHERE id = ? LIMIT 1",
    [id]
  );
  if (rows.length === 0) return null;
  const item = mapOfficialUpdateRow(rows[0]);
  return {
    ...item,
    status: (item.status as OfficialUpdateStatus) || "PUBLISHED",
  };
}

export async function createOfficialUpdateInDb(
  dto: CreateOfficialUpdateDTO,
  officer: { id: string; name: string; role?: string }
): Promise<OfficialIncidentUpdate> {
  await ensureUserSchemaReady();
  const id = `upd-${Date.now()}`;
  const status: OfficialUpdateStatus = dto.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const now = new Date();

  await insertRowIgnoreSafe("official_updates", {
    id,
    incident_id: dto.incidentId,
    author_id: officer.id,
    author_name: officer.name,
    author_role: officer.role || "Petugas Operasional",
    title: dto.title.trim(),
    content: dto.content.trim(),
    media_url: dto.mediaUrl?.trim() || null,
    status,
    published_at: status === "PUBLISHED" ? now : null,
    created_at: now,
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-upd-${Date.now()}`,
    timestamp: now,
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role || "officer",
    action: status === "PUBLISHED" ? "OFFICIAL_UPDATE_PUBLISHED" : "OFFICIAL_UPDATE_DRAFTED",
    target_type: "official_update",
    target_id: id,
    details: `${dto.title.trim()} (${dto.incidentId})`,
  });

  if (status === "PUBLISHED") {
    const incRows = await query<Record<string, unknown>[]>(
      "SELECT title, source_report_id, province, regency FROM incidents WHERE id = ? LIMIT 1",
      [dto.incidentId]
    );
    const incTitle = String(incRows[0]?.title || dto.incidentId);
    const scope = inferReportScope(incRows[0]?.province, incRows[0]?.regency, incTitle);
    const citizens = await query<{ id: string }[]>(
      "SELECT id FROM users WHERE role = 'user' AND is_active = 1 LIMIT 50"
    );
    for (const c of citizens) {
      await insertRowIgnoreSafe("notifications", {
        id: `notif-upd-${Date.now()}-${c.id}`,
        user_id: c.id,
        recipient_role: "user",
        category: "BNPB/BPBD Information",
        priority: "HIGH",
        source_name: "Petugas NusaCare / BPBD",
        scope_json: JSON.stringify(scope),
        title: `Pembaruan Resmi: ${dto.title.trim()}`,
        message: `${incTitle}: ${dto.content.trim().slice(0, 140)}`,
        status: "UNREAD",
        source_type: "incident_update",
        source_id: dto.incidentId,
        deep_link: `/app/disasters/${dto.incidentId}`,
      });
    }
  }

  return (await getOfficialUpdateById(id))!;
}

export async function publishOfficialUpdateInDb(
  id: string,
  officer: { id: string; name: string; role?: string }
): Promise<OfficialIncidentUpdate | null> {
  await ensureUserSchemaReady();
  const existing = await getOfficialUpdateById(id);
  if (!existing) return null;

  const now = new Date();
  await updateRowSafe("official_updates", "id", id, {
    status: "PUBLISHED",
    published_at: now,
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-upd-pub-${Date.now()}`,
    timestamp: now,
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role || "officer",
    action: "OFFICIAL_UPDATE_PUBLISHED",
    target_type: "official_update",
    target_id: id,
    details: `${existing.title} dipublikasikan`,
  });

  return getOfficialUpdateById(id);
}

function inferReportScope(province?: unknown, regency?: unknown, address?: unknown): Scope {
  const prov = String(province || "").trim();
  const reg = String(regency || "").trim();
  const addr = String(address || "").trim();
  if (reg) return { type: "regency", name: reg };
  if (prov) return { type: "province", name: prov };
  if (addr.toLowerCase().includes("bandung")) return { type: "province", name: "Jawa Barat" };
  if (addr.toLowerCase().includes("jakarta")) return { type: "province", name: "DKI Jakarta" };
  return { type: "national", name: "Nasional" };
}

function parseCoordinatesString(coords?: string): { latitude: number | null; longitude: number | null } {
  if (!coords) return { latitude: null, longitude: null };
  const parts = coords.split(",").map((p) => Number(p.trim()));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return { latitude: parts[0], longitude: parts[1] };
  }
  return { latitude: null, longitude: null };
}

function mapReportRow(r: Record<string, unknown>) {
  const impacts = parseArray<ReportImpact>(r.impacts);
  const photos = parseArray<string>(r.photos);
  const rawMedia = parseArray<ReportEvidence>(r.evidence_json);
  const timeline = parseArray<TimelineEvent>(r.timeline_json);
  const screening = parseJsonSafe<Record<string, unknown>>(r.screening_json, {
    addressValidation: {
      isRecognized: true,
      standardizedAddress: String(r.address || ""),
      province: String(r.province || ""),
      regency: String(r.regency || ""),
    },
    evidenceCompleteness: photos.length > 0 || rawMedia.length > 0 ? "COMPLETE" : "PARTIAL",
    potentialDuplicateCount: 0,
    relatedReportCount: 0,
    relatedIncidentCount: r.incident_id ? 1 : 0,
    confidenceScore: 80,
    signalNotes: ["Tervalidasi format wilayah Indonesia"],
  });

  const media: ReportEvidence[] =
    rawMedia.length > 0
      ? rawMedia
      : photos.map((url, idx) => ({
          id: `ev-${r.id}-${idx}`,
          reportId: String(r.id),
          type: "PRIMARY" as const,
          source: String(r.reporter_name || "Pelapor"),
          mediaUrl: url,
          fileName: `foto-kejadian-${idx + 1}.jpg`,
          fileSize: 0,
          mimeType: "image/jpeg",
          createdAt: isoString(r.created_at),
          visibility: "PUBLIC" as const,
        }));

  const status = String(r.status || "SUBMITTED") as ReportStatus;
  const scope = parseJsonSafe<Scope>(
    r.scope_json,
    inferReportScope(r.province, r.regency, r.address)
  );
  const confidenceScore = Number(screening.confidenceScore ?? 80);
  const verificationNotes = r.verification_notes ? String(r.verification_notes) : "";

  return {
    id: String(r.id),
    referenceNumber: String(r.reference_number || String(r.id).toUpperCase()),
    title: String(r.title || `${normalizeDisasterType(r.disaster_type)} di ${String(r.address || "")}`),
    reporter: {
      id: String(r.reporter_id || "user-1"),
      name: String(r.reporter_name || "Warga Pelapor"),
      email: String(r.reporter_email || ""),
      phone: String(r.reporter_phone || ""),
    },
    reporterId: String(r.reporter_id || "user-1"),
    reporterName: String(r.reporter_name || "Warga Pelapor"),
    reporterEmail: String(r.reporter_email || ""),
    reporterPhone: String(r.reporter_phone || ""),
    disasterType: normalizeDisasterType(r.disaster_type),
    occurredAt: isoString(r.occurred_at || r.created_at),
    address: String(r.address || ""),
    location: {
      province: String(r.province || ""),
      city: String(r.regency || ""),
      address: String(r.address || ""),
    },
    latitude: r.latitude != null ? Number(r.latitude) : null,
    longitude: r.longitude != null ? Number(r.longitude) : null,
    description: String(r.description || ""),
    severity: String(r.severity || "MEDIUM"),
    victimCount: Number(r.victim_count || 0),
    impacts,
    photos,
    media,
    evidencePool: media,
    status,
    scope,
    screening,
    confidenceAssistance: {
      score: confidenceScore,
      level: confidenceScore >= 75 ? "HIGH" : confidenceScore >= 50 ? "MEDIUM" : "LOW",
      signals: Array.isArray(screening.signalNotes) ? screening.signalNotes : [],
      riskFactors:
        media.length === 0
          ? ["Tidak ada lampiran foto langsung dari lokasi."]
          : [],
    },
    matching: parseArray(r.matching_json),
    incidentId: r.incident_id ? String(r.incident_id) : undefined,
    verifiedBy: r.verified_by ? String(r.verified_by) : undefined,
    verifiedAt: r.verified_at ? isoString(r.verified_at) : undefined,
    verifiedLevel: r.verified_level ? (String(r.verified_level) as VerifiedLevel) : undefined,
    publishedTo: r.published_to ? String(r.published_to) : undefined,
    emergencyAlertId: r.emergency_alert_id ? String(r.emergency_alert_id) : undefined,
    rejectionReason: status === "REJECTED" && verificationNotes ? verificationNotes : undefined,
    verificationCase:
      status === "NEEDS_MORE_INFORMATION" || verificationNotes
        ? {
            id: `vc-${r.id}`,
            reportId: String(r.id),
            status,
            evidenceSummary:
              media.length > 0
                ? `${media.length} bukti visual terlampir`
                : "Menunggu foto/keterangan tambahan dari pelapor",
            requestedEvidence:
              verificationNotes ||
              "Mohon unggah foto kondisi lapangan terkini dan patokan alamat terdekat.",
          }
        : undefined,
    timeline,
    createdAt: isoString(r.created_at),
    updatedAt: isoString(r.updated_at || r.created_at),
  };
}

export async function listReports(params?: { reporterId?: string; status?: string }) {
  await ensureUserSchemaReady();
  const rows = params?.reporterId
    ? await query<Record<string, unknown>[]>(
        "SELECT * FROM disaster_reports WHERE reporter_id = ? ORDER BY created_at DESC",
        [params.reporterId]
      )
    : await query<Record<string, unknown>[]>(
        "SELECT * FROM disaster_reports ORDER BY created_at DESC"
      );

  let mapped = rows.map(mapReportRow);
  if (params?.status && params.status !== "ALL") {
    mapped = mapped.filter((r) => r.status === params.status);
  }
  return mapped;
}

export async function getReportById(id: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM disaster_reports WHERE id = ? LIMIT 1",
    [id]
  );
  if (!rows || rows.length === 0) return null;
  return mapReportRow(rows[0]);
}

export async function createCitizenReport(
  user: AuthenticatedDbUser,
  body: {
    disasterType: string;
    title?: string;
    occurredAt?: string;
    address: string;
    province?: string;
    regency?: string;
    coordinates?: string;
    latitude?: number | null;
    longitude?: number | null;
    description: string;
    impacts?: string[];
    impact?: string;
    photos?: string[];
    mediaFiles?: Array<{ fileName?: string; fileSize?: number; mimeType?: string; mediaUrl: string; caption?: string }>;
    victimCount?: number;
    severity?: string;
    scope?: Scope;
  }
) {
  await ensureUserSchemaReady();
  const id = `rep-${Date.now()}`;
  const ref = `REP-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const disasterType = normalizeDisasterType(body.disasterType);
  const parsedCoords = parseCoordinatesString(body.coordinates);
  const latitude = body.latitude ?? parsedCoords.latitude;
  const longitude = body.longitude ?? parsedCoords.longitude;
  const normalizedImpacts =
    Array.isArray(body.impacts) && body.impacts.length > 0
      ? body.impacts
      : body.impact?.trim()
      ? [body.impact.trim()]
      : [];
  const scope =
    body.scope || inferReportScope(body.province, body.regency, body.address);

  const photos = Array.from(
    new Set([
      ...(body.photos || []),
      ...((body.mediaFiles || []).map((m) => m.mediaUrl).filter(Boolean)),
    ])
  );
  const media: ReportEvidence[] =
    body.mediaFiles && body.mediaFiles.length > 0
      ? body.mediaFiles.map((m, i) => ({
          id: `ev-${Date.now()}-${i}`,
          reportId: id,
          type: "PRIMARY",
          source: user.name,
          mediaUrl: m.mediaUrl,
          fileName: m.fileName || `bukti-${i + 1}.jpg`,
          fileSize: Number(m.fileSize || 0),
          mimeType: m.mimeType || "image/jpeg",
          createdAt: new Date().toISOString(),
          visibility: "PUBLIC",
          caption: m.caption,
        }))
      : photos.map((url, i) => ({
          id: `ev-${Date.now()}-${i}`,
          reportId: id,
          type: "PRIMARY",
          source: user.name,
          mediaUrl: url,
          fileName: `bukti-${i + 1}.jpg`,
          fileSize: 0,
          mimeType: "image/jpeg",
          createdAt: new Date().toISOString(),
          visibility: "PUBLIC",
        }));

  const relatedIncidents = await query<{ id: string; title: string; location_name: string }[]>(
    "SELECT id, title, location_name FROM incidents WHERE LOWER(disaster_type) LIKE ? LIMIT 3",
    [`%${disasterType.toLowerCase()}%`]
  );

  const screening = {
    addressValidation: {
      isRecognized: body.address.trim().length >= 6,
      standardizedAddress: body.address.trim(),
      province: body.province || "",
      regency: body.regency || "",
    },
    evidenceCompleteness: photos.length > 0 || media.length > 0 ? "COMPLETE" : "PARTIAL",
    potentialDuplicateCount: 0,
    relatedReportCount: 0,
    relatedIncidentCount: relatedIncidents.length,
    confidenceScore: photos.length > 0 ? 88 : 72,
    signalNotes: [
      photos.length > 0
        ? "Foto bukti awal terlampir untuk skrining cepat."
        : "Laporan diterima tanpa lampiran foto, dapat ditambahkan sewaktu-waktu.",
    ],
  };

  const timeline: TimelineEvent[] = [
    {
      id: `tl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Laporan Warga Dikirim",
      description: `Laporan ${disasterType} berhasil dikirim ke sistem skrining BPBD.`,
      actor: user.name,
      status: "SUBMITTED",
    },
  ];

  const title = body.title?.trim() || `${disasterType} di ${body.address.trim()}`;

  await insertRowIgnoreSafe("disaster_reports", {
    id,
    reference_number: ref,
    reporter_id: user.id,
    reporter_name: user.name,
    reporter_phone: user.phone,
    reporter_email: user.email,
    disaster_type: disasterType,
    title,
    description: body.description.trim(),
    address: body.address.trim(),
    province: body.province || user.profileArea || "",
    regency: body.regency || "",
    latitude,
    longitude,
    severity: (body.severity || "HIGH").toUpperCase(),
    status: "SUBMITTED",
    victim_count: Number(body.victimCount || 0),
    occurred_at: body.occurredAt ? new Date(body.occurredAt) : new Date(),
    impacts: JSON.stringify(normalizedImpacts),
    photos: JSON.stringify(photos),
    evidence_json: JSON.stringify(media),
    screening_json: JSON.stringify(screening),
    scope_json: JSON.stringify(scope),
    matching_json: JSON.stringify(
      relatedIncidents.map((inc) => ({
        id: `m-${inc.id}`,
        type: "RELATED_INCIDENT",
        targetId: inc.id,
        targetTitle: inc.title,
        disasterType,
        location: inc.location_name,
        similarityScore: 78,
        explanation: "Terdapat kejadian aktif dengan jenis bencana serupa.",
      }))
    ),
    timeline_json: JSON.stringify(timeline),
  });

  await createUserNotification({
    userId: user.id,
    category: "Report",
    title: `Laporan ${ref} Berhasil Dikirim`,
    message: `Laporan "${title}" telah masuk ke antrean verifikasi BPBD.`,
    sourceType: "report",
    sourceId: id,
    deepLink: `/app/reports/${id}`,
  });

  return getReportById(id);
}

export async function appendReportEvidence(
  reportId: string,
  user: AuthenticatedDbUser,
  body: {
    notes?: string;
    mediaFiles?: Array<{ fileName?: string; fileSize?: number; mimeType?: string; mediaUrl: string; caption?: string }>;
  }
) {
  await ensureUserSchemaReady();
  const existing = await getReportById(reportId);
  if (!existing) return null;

  const newMedia: ReportEvidence[] = (body.mediaFiles || []).map((m, idx) => ({
    id: `ev-add-${Date.now()}-${idx}`,
    reportId,
    type: "ADDITIONAL",
    source: user.name,
    mediaUrl: m.mediaUrl,
    fileName: m.fileName || `bukti-tambahan-${idx + 1}.jpg`,
    fileSize: Number(m.fileSize || 0),
    mimeType: m.mimeType || "image/jpeg",
    createdAt: new Date().toISOString(),
    visibility: "PUBLIC",
    caption: m.caption || body.notes,
  }));

  const mergedPhotos = [...existing.photos, ...newMedia.map((m) => m.mediaUrl).filter(Boolean)];
  const mergedMedia = [...existing.media, ...newMedia];
  const nextStatus: ReportStatus =
    existing.status === "NEEDS_MORE_INFORMATION" ? "EVIDENCE_SUBMITTED" : existing.status;

  const mergedTimeline: TimelineEvent[] = [
    ...existing.timeline,
    {
      id: `tl-ev-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Bukti Tambahan Diunggah",
      description:
        body.notes?.trim() ||
        `${newMedia.length} berkas bukti tambahan diunggah oleh ${user.name}.`,
      actor: user.name,
      status: nextStatus,
    },
  ];

  await updateRowSafe("disaster_reports", "id", reportId, {
    photos: JSON.stringify(mergedPhotos),
    evidence_json: JSON.stringify(mergedMedia),
    timeline_json: JSON.stringify(mergedTimeline),
    status: nextStatus,
  });

  await createUserNotification({
    userId: user.id,
    category: "Verification",
    title: "Bukti Tambahan Diterima",
    message: `Bukti tambahan untuk laporan ${existing.referenceNumber} sedang ditinjau ulang petugas.`,
    sourceType: "report",
    sourceId: reportId,
    deepLink: `/app/reports/${reportId}`,
  });

  return getReportById(reportId);
}

export async function verifyCitizenReport(
  reportId: string,
  officer: { id: string; name: string; email?: string },
  options?: {
    level?: VerifiedLevel;
    reason?: string;
    evacuationInstruction?: string;
    targetArea?: string;
  }
) {
  await ensureUserSchemaReady();
  const report = await getReportById(reportId);
  if (!report) return null;

  const level: VerifiedLevel = options?.level || "TINGGI";
  const reason =
    options?.reason?.trim() ||
    "Laporan terverifikasi faktual oleh petugas NusaCare dan diterbitkan sebagai insiden resmi.";
  const isAlertLevel = level === "TINGGI" || level === "WASPADA";
  const publishedTo = isAlertLevel ? "EMERGENCY_ALERT" : "ACTIVE_INCIDENT";

  const incidentId = report.incidentId || `inc-${Date.now()}`;
  const incidentCode = `INC-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const severityDb =
    level === "TINGGI" ? "CRITICAL" : level === "WASPADA" ? "HIGH" : "MEDIUM";
  const priority =
    level === "TINGGI" ? "Critical" : level === "WASPADA" ? "High" : "Medium";

  let alertId = report.emergencyAlertId;
  let createdAlert: Record<string, unknown> | undefined;

  if (isAlertLevel) {
    alertId = alertId || `alt-${Date.now()}`;
    const alertLevel = level === "TINGGI" ? "AWAS" : "SIAGA";
    const alertSeverity = level === "TINGGI" ? "CRITICAL" : "WARNING";
    const targetRegion =
      options?.targetArea?.trim() ||
      report.location.city ||
      report.location.province ||
      report.address;

    await insertRowIgnoreSafe("emergency_alerts", {
      id: alertId,
      source_report_id: report.id,
      incident_id: incidentId,
      title: `Peringatan ${alertLevel}: ${report.disasterType} di ${targetRegion}`,
      message:
        options?.evacuationInstruction?.trim() ||
        `${report.description} (${reason})`,
      severity: alertSeverity,
      alert_level: alertLevel,
      region: targetRegion,
      target_area: targetRegion,
      action_label: "Lihat Detail Kejadian",
      action_url: `/app/incidents/${incidentId}`,
      is_active: 1,
      status: "SENT",
      source: "INTERNAL",
      is_bmkg: 0,
      created_at: new Date(),
    });

    createdAlert = {
      id: alertId,
      sourceReportId: report.id,
      incidentId,
      title: `Peringatan ${alertLevel}: ${report.disasterType} di ${targetRegion}`,
      message: options?.evacuationInstruction?.trim() || report.description,
      severity: alertSeverity,
      alertLevel,
      region: targetRegion,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
  }

  const incidentTimeline: TimelineEvent[] = [
    {
      id: `tl-inc-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Kasus Bencana Resmi Dibuka",
      description: `Diverifikasi oleh ${officer.name} dari laporan ${report.referenceNumber}.`,
      actor: officer.name,
      status: "ACTIVE_RESPONSE",
    },
  ];

  await insertRowIgnoreSafe("incidents", {
    id: incidentId,
    code: incidentCode,
    title: `${report.disasterType} di ${report.address}`,
    disaster_type: report.disasterType,
    severity: severityDb,
    priority,
    is_emergency_alert: isAlertLevel ? 1 : 0,
    emergency_alert_id: alertId || null,
    source_report_id: report.id,
    status: "ACTIVE",
    location_name: report.address,
    province: report.location.province || report.scope.name || "Indonesia",
    regency: report.location.city || report.scope.name || "",
    latitude: report.latitude,
    longitude: report.longitude,
    description: report.description,
    impacts: JSON.stringify(report.impacts || []),
    photos: JSON.stringify(report.photos || []),
    image_url: report.photos?.[0] || null,
    occurred_at: new Date(report.occurredAt),
    responsible_officer_name: officer.name,
    responsible_officer_email: officer.email || "officer@nusacare.id",
    verified_level: level,
    assessment_status: "NOT_STARTED",
    timeline_json: JSON.stringify(incidentTimeline),
    created_at: new Date(),
  });

  const nextTimeline: TimelineEvent[] = [
    ...report.timeline,
    {
      id: `tl-ver-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: `Laporan Diverifikasi (${level})`,
      description: reason,
      actor: officer.name,
      status: "VERIFIED",
    },
  ];

  await updateRowSafe("disaster_reports", "id", reportId, {
    status: "VERIFIED",
    verified_by: officer.name,
    verified_at: new Date(),
    verification_notes: reason,
    verified_level: level,
    published_to: publishedTo,
    incident_id: incidentId,
    emergency_alert_id: alertId || null,
    timeline_json: JSON.stringify(nextTimeline),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-ver-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: "officer",
    action: "REPORT_VERIFIED",
    object_type: "DISASTER_REPORT",
    object_id: reportId,
    old_value: report.status,
    new_value: `VERIFIED (${level}) -> ${incidentId}`,
    result: "SUCCESS",
  });

  await createUserNotification({
    userId: report.reporter.id,
    category: "Verification",
    priority: isAlertLevel ? "HIGH" : "MEDIUM",
    title: `Laporan ${report.referenceNumber} Terverifikasi`,
    message: `Laporan Anda telah diverifikasi petugas (${level}) dan dipublikasikan ke kasus resmi ${incidentCode}.`,
    sourceType: "report",
    sourceId: reportId,
    deepLink: `/app/reports/${reportId}`,
  });

  const updatedReport = await getReportById(reportId);
  const incident = await getIncidentDetail(incidentId);

  return {
    report: updatedReport,
    incident,
    alert: createdAlert,
  };
}

export async function rejectCitizenReport(
  reportId: string,
  officer: { id: string; name: string },
  reason: string
) {
  await ensureUserSchemaReady();
  const report = await getReportById(reportId);
  if (!report) return null;

  const cleanReason = reason.trim() || "Laporan belum memenuhi syarat verifikasi kejadian darurat.";
  const nextTimeline: TimelineEvent[] = [
    ...report.timeline,
    {
      id: `tl-rej-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Laporan Ditolak",
      description: cleanReason,
      actor: officer.name,
      status: "REJECTED",
    },
  ];

  await updateRowSafe("disaster_reports", "id", reportId, {
    status: "REJECTED",
    verified_by: officer.name,
    verified_at: new Date(),
    verification_notes: cleanReason,
    timeline_json: JSON.stringify(nextTimeline),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-rej-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: "officer",
    action: "REPORT_REJECTED",
    object_type: "DISASTER_REPORT",
    object_id: reportId,
    old_value: report.status,
    new_value: "REJECTED",
    result: "SUCCESS",
  });

  await createUserNotification({
    userId: report.reporter.id,
    category: "Verification",
    title: `Laporan ${report.referenceNumber} Ditolak`,
    message: cleanReason,
    sourceType: "report",
    sourceId: reportId,
    deepLink: `/app/reports/${reportId}`,
  });

  return getReportById(reportId);
}

export async function requestMoreInfoForReport(
  reportId: string,
  officer: { id: string; name: string },
  requestedEvidence: string,
  deadline?: string
) {
  await ensureUserSchemaReady();
  const report = await getReportById(reportId);
  if (!report) return null;

  const cleanNote = requestedEvidence.trim() || "Mohon unggah bukti foto atau klarifikasi tambahan.";
  const nextTimeline: TimelineEvent[] = [
    ...report.timeline,
    {
      id: `tl-req-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Perlu Bukti / Informasi Tambahan",
      description: deadline ? `${cleanNote} (Batas waktu: ${deadline})` : cleanNote,
      actor: officer.name,
      status: "NEEDS_MORE_INFORMATION",
    },
  ];

  await updateRowSafe("disaster_reports", "id", reportId, {
    status: "NEEDS_MORE_INFORMATION",
    verified_by: officer.name,
    verification_notes: cleanNote,
    timeline_json: JSON.stringify(nextTimeline),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-req-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: "officer",
    action: "REPORT_REQUEST_INFO",
    object_type: "DISASTER_REPORT",
    object_id: reportId,
    old_value: report.status,
    new_value: "NEEDS_MORE_INFORMATION",
    result: "SUCCESS",
  });

  await createUserNotification({
    userId: report.reporter.id,
    category: "Verification",
    priority: "HIGH",
    title: `Perlu Bukti Tambahan: ${report.referenceNumber}`,
    message: cleanNote,
    sourceType: "report",
    sourceId: reportId,
    deepLink: `/app/reports/${reportId}`,
  });

  return getReportById(reportId);
}

export async function getUserDashboardSummary(user?: AuthenticatedDbUser | null) {
  await ensureUserSchemaReady();
  const userId = user?.id || "";

  const [
    incidents,
    alertsRows,
    updates,
    reportsRows,
    txRows,
    appsRows,
    asgRows,
    aidRows,
    notifRows,
    forumRows,
    forumCommentsRows,
    forumLikesRows,
    campRows,
    oppRows,
  ] = await Promise.all([
    listIncidents(),
    query<Record<string, unknown>[]>(
      "SELECT * FROM emergency_alerts WHERE status IN ('SENT','UPDATED','APPROVED') ORDER BY created_at DESC LIMIT 5"
    ),
    listOfficialUpdates(),
    userId
      ? query<Record<string, unknown>[]>("SELECT id, status FROM disaster_reports WHERE reporter_id = ?", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id, amount, status FROM donation_transactions WHERE donor_id = ?", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id, status FROM volunteer_applications WHERE user_id = ?", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id, status FROM volunteer_assignments WHERE volunteer_id = ?", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id, status FROM aid_requests WHERE requester_id = ?", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id FROM notifications WHERE user_id = ? AND status = 'UNREAD'", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id FROM forum_posts WHERE author_id = ? AND (status IS NULL OR status != 'REMOVED')", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id FROM forum_comments WHERE author_id = ? AND (status IS NULL OR status != 'REMOVED')", [userId])
      : Promise.resolve([]),
    userId
      ? query<Record<string, unknown>[]>("SELECT id FROM forum_likes WHERE user_id = ?", [userId])
      : Promise.resolve([]),
    query<Record<string, unknown>[]>("SELECT * FROM donation_campaigns WHERE status = 'ACTIVE' ORDER BY created_at DESC LIMIT 3"),
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_opportunities WHERE status = 'OPEN' ORDER BY created_at DESC LIMIT 5"),
  ]);

  const userSkills = (user?.volunteerProfile?.skills || []).map((s) => s.toLowerCase());
  const recommendations: UserRecommendation[] = [];

  for (const camp of campRows.slice(0, 2)) {
    recommendations.push({
      id: `rec-camp-${camp.id}`,
      type: "CAMPAIGN",
      title: String(camp.title),
      relatedIncidentTitle: String(camp.incident_title || "Tanggap Darurat NusaCare"),
      targetRoute: `/app/donations/${camp.id}`,
      status: String(camp.status || "ACTIVE"),
      relevanceReason: "Kampanye darurat prioritas membutuhkan dukungan logistik warga.",
      urgencyLevel: "HIGH",
      isEligible: true,
    });
  }

  for (const opp of oppRows.slice(0, 2)) {
    const reqSkills = parseArray<string>(opp.required_skills);
    const matched = reqSkills.filter((sk) => userSkills.some((us) => us.includes(sk.toLowerCase()) || sk.toLowerCase().includes(us)));
    recommendations.push({
      id: `rec-vol-${opp.id}`,
      type: "VOLUNTEER",
      title: String(opp.task_title),
      relatedIncidentTitle: String(opp.incident_title || ""),
      targetRoute: `/app/volunteer/${opp.id}`,
      status: String(opp.status || "OPEN"),
      relevanceReason:
        matched.length > 0
          ? `Cocok dengan keahlian Anda (${matched.join(", ")})`
          : `Penempatan strategis di ${String(opp.location)}`,
      urgencyLevel: matched.length > 0 ? "HIGH" : "NORMAL",
      isEligible: true,
    });
  }

  if (incidents.length > 0) {
    recommendations.push({
      id: `rec-inc-${incidents[0].id}`,
      type: "INCIDENT",
      title: incidents[0].title,
      relatedIncidentTitle: incidents[0].address,
      targetRoute: `/app/incidents/${incidents[0].id}`,
      status: incidents[0].status,
      relevanceReason: `${incidents[0].affectedPeople} warga terdampak • Pantau kebutuhan logistik`,
      urgencyLevel: "HIGH",
      isEligible: true,
    });
  }

  const paidDonations = txRows.filter((t) => ["PAID", "SUCCESS", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(String(t.status || "").toUpperCase()));

  return {
    activeIncidentsCount: incidents.filter((i) => i.status !== "CLOSED").length,
    activeAlertsCount: alertsRows.length,
    incidents: incidents.slice(0, 5),
    officialUpdates: updates.slice(0, 5),
    recommendations,
    activitySummary: {
      reportsCount: reportsRows.length,
      needsMoreInfoReportsCount: reportsRows.filter((r) => r.status === "NEEDS_MORE_INFORMATION").length,
      donationsCount: txRows.length,
      donationsTotalAmount: paidDonations.reduce((sum, r) => sum + Number(r.amount || 0), 0),
      volunteerApplicationsCount: appsRows.length,
      volunteerAssignmentsCount: asgRows.length,
      aidRequestsCount: aidRows.length,
      unreadNotificationsCount: notifRows.length,
      forumPostsCount: forumRows.length,
      forumCommentsCount: forumCommentsRows.length,
      forumLikesCount: forumLikesRows.length,
    },
  };
}

export async function updateUserProfile(
  userId: string,
  body: {
    name?: string;
    phone?: string;
    location?: string;
    profileArea?: string;
    bio?: string;
    avatarUrl?: string;
    volunteerProfile?: {
      skills?: string[];
      availability?: string;
      experience?: string;
      preferredTasks?: string[];
    };
  }
) {
  await ensureUserSchemaReady();
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name.trim();
  if (body.phone !== undefined) updates.phone = body.phone.trim();
  if (body.location !== undefined) updates.location = body.location.trim();
  if (body.profileArea !== undefined) updates.profile_area = body.profileArea.trim();
  if (body.bio !== undefined) updates.bio = body.bio.trim();
  if (body.avatarUrl !== undefined) updates.avatar_url = body.avatarUrl;
  if (body.volunteerProfile) {
    if (body.volunteerProfile.skills !== undefined) {
      updates.volunteer_skills = JSON.stringify(body.volunteerProfile.skills);
    }
    if (body.volunteerProfile.availability !== undefined) {
      updates.volunteer_availability = body.volunteerProfile.availability;
    }
    if (body.volunteerProfile.experience !== undefined) {
      updates.volunteer_experience = body.volunteerProfile.experience;
    }
    if (body.volunteerProfile.preferredTasks !== undefined) {
      updates.volunteer_preferred_tasks = JSON.stringify(body.volunteerProfile.preferredTasks);
    }
  }

  await updateRowSafe("users", "id", userId, updates);
  const rows = await query<Record<string, unknown>[]>("SELECT * FROM users WHERE id = ? LIMIT 1", [userId]);
  return rows.length > 0 ? mapDbUserRow(rows[0]) : null;
}

export async function updateUserSettings(userId: string, body: Partial<UserSettingsPayload>) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>("SELECT * FROM users WHERE id = ? LIMIT 1", [userId]);
  if (!rows || rows.length === 0) return null;

  const existing = mapDbUserRow(rows[0]);
  const merged: UserSettingsPayload = {
    ...DEFAULT_USER_SETTINGS,
    ...existing.settings,
    ...body,
  };

  await updateRowSafe("users", "id", userId, {
    emergency_contact_name: merged.emergencyContactName,
    emergency_contact_phone: merged.emergencyContactPhone,
    settings_json: JSON.stringify(merged),
  });

  return merged;
}

export async function createIncidentInDb(
  officer: AuthenticatedDbUser,
  body: {
    title: string;
    disasterType: string;
    address: string;
    province?: string;
    regency?: string;
    description: string;
    impacts?: ReportImpact[];
    priority?: IncidentPriority;
    status?: IncidentStatus;
    affectedPeople?: number;
    occurredAt?: string;
    photos?: string[];
    latitude?: number | null;
    longitude?: number | null;
    sourceReportId?: string;
    verifiedLevel?: VerifiedLevel;
  }
) {
  await ensureUserSchemaReady();
  const now = new Date();
  const id = `inc-${Date.now()}`;
  const code = `INC-${now.getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`;
  const priority: IncidentPriority = body.priority || "High";
  const status: IncidentStatus = body.status || "VERIFIED";
  const severityDb =
    priority === "Critical" ? "CRITICAL" : priority === "High" ? "HIGH" : priority === "Low" ? "LOW" : "MEDIUM";
  const occurredAt = body.occurredAt && !Number.isNaN(Date.parse(body.occurredAt))
    ? new Date(body.occurredAt)
    : now;

  const timeline: TimelineEvent[] = [
    {
      id: `tl-inc-${Date.now()}`,
      timestamp: now.toISOString(),
      title: "Kasus Bencana Resmi Dibuka",
      description: `Dibuat oleh ${officer.name}.`,
      actor: officer.name,
      status,
    },
  ];

  await insertRowIgnoreSafe("incidents", {
    id,
    code,
    title: body.title.trim(),
    disaster_type: body.disasterType,
    severity: severityDb,
    priority,
    is_emergency_alert: priority === "Critical" ? 1 : 0,
    source_report_id: body.sourceReportId || null,
    status,
    location_name: body.address.trim(),
    province: body.province?.trim() || officer.location || "Indonesia",
    regency: body.regency?.trim() || officer.location || "",
    latitude: body.latitude ?? null,
    longitude: body.longitude ?? null,
    affected_people: Number(body.affectedPeople || 0),
    description: body.description.trim(),
    impacts: JSON.stringify(body.impacts || []),
    photos: JSON.stringify(body.photos || []),
    image_url: body.photos?.[0] || null,
    occurred_at: occurredAt,
    responsible_officer_name: officer.name,
    responsible_officer_email: officer.email,
    verified_level: body.verifiedLevel || "WASPADA",
    assessment_status: "NOT_STARTED",
    timeline_json: JSON.stringify(timeline),
    created_at: now,
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-inc-${Date.now()}`,
    timestamp: now,
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role,
    action: "INCIDENT_CREATED",
    target_type: "incident",
    target_id: id,
    details: `${code}: ${body.title.trim()}`,
  });

  const scope = inferReportScope(body.province, body.regency, body.address);
  const citizens = await query<{ id: string }[]>(
    "SELECT id FROM users WHERE role = 'user' AND is_active = 1 LIMIT 50"
  );
  for (const c of citizens) {
    await insertRowIgnoreSafe("notifications", {
      id: `notif-inc-${Date.now()}-${c.id}`,
      user_id: c.id,
      recipient_role: "user",
      category: "BNPB/BPBD Information",
      priority: priority === "Critical" ? "CRITICAL" : "HIGH",
      source_name: "NusaCare / BPBD",
      scope_json: JSON.stringify(scope),
      title: `Informasi Bencana Resmi: ${body.title.trim()}`,
      message: `${body.disasterType} di ${body.address.trim()} — Status ${status}`,
      status: "UNREAD",
      source_type: "incident",
      source_id: id,
      deep_link: `/app/disasters/${id}`,
    });
  }

  const all = await listIncidents();
  return all.find((inc) => inc.id === id) || null;
}

export async function updateIncidentStatusInDb(
  id: string,
  status: IncidentStatus,
  officer: AuthenticatedDbUser,
  note?: string
) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM incidents WHERE id = ? OR code = ? LIMIT 1",
    [id, id]
  );
  if (rows.length === 0) return null;

  const row = rows[0];
  const realId = String(row.id);
  const timeline = parseArray<TimelineEvent>(row.timeline_json);
  const now = new Date();

  timeline.unshift({
    id: `tl-inc-${Date.now()}`,
    timestamp: now.toISOString(),
    title: `Status Diubah ke ${status}`,
    description: note?.trim() || `Status kasus diperbarui oleh ${officer.name}.`,
    actor: officer.name,
    status,
  });

  await updateRowSafe("incidents", "id", realId, {
    status,
    timeline_json: JSON.stringify(timeline),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-inc-upd-${Date.now()}`,
    timestamp: now,
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role,
    action: "INCIDENT_STATUS_UPDATED",
    target_type: "incident",
    target_id: realId,
    details: `Status -> ${status}${note ? `: ${note}` : ""}`,
  });

  if (row.source_report_id) {
    const repRows = await query<{ reporter_id: string }[]>(
      "SELECT reporter_id FROM disaster_reports WHERE id = ? LIMIT 1",
      [String(row.source_report_id)]
    );
    const reporterId = repRows[0]?.reporter_id;
    if (reporterId) {
      await insertRowIgnoreSafe("notifications", {
        id: `notif-inc-st-${Date.now()}`,
        user_id: reporterId,
        recipient_role: "user",
        category: "BNPB/BPBD Information",
        priority: "MEDIUM",
        source_name: "Petugas NusaCare",
        title: `Status Insiden Diperbarui: ${String(row.title)}`,
        message: `Kasus terkait laporan Anda kini berstatus ${status}.`,
        status: "UNREAD",
        source_type: "incident",
        source_id: realId,
        deep_link: `/app/disasters/${realId}`,
      });
    }
  }

  const all = await listIncidents();
  return all.find((inc) => inc.id === realId) || null;
}

export async function getOperationalAnalytics(filters?: {
  region?: string;
  period?: string;
  disasterType?: string;
}) {
  await ensureUserSchemaReady();
  const [allIncidents, repRows, campRows, oppRows, appRows, asgRows, aidRows, assessRows] = await Promise.all([
    listIncidents(),
    query<Record<string, unknown>[]>("SELECT status FROM disaster_reports"),
    query<Record<string, unknown>[]>("SELECT target_amount, collected_amount FROM donation_campaigns"),
    query<Record<string, unknown>[]>("SELECT quantity_needed FROM volunteer_opportunities"),
    query<Record<string, unknown>[]>("SELECT status FROM volunteer_applications"),
    query<Record<string, unknown>[]>("SELECT status FROM volunteer_assignments"),
    query<Record<string, unknown>[]>("SELECT status FROM aid_requests"),
    query<Record<string, unknown>[]>("SELECT id, incident_id, shelter_needed, food_needed, medical_needed FROM needs_assessments"),
  ]);

  let filteredIncidents = allIncidents;
  if (filters?.region && filters.region !== "ID-ALL" && !filters.region.toLowerCase().includes("nasional")) {
    const rQuery = filters.region.toLowerCase();
    filteredIncidents = filteredIncidents.filter(
      (i) =>
        (i.province || "").toLowerCase().includes(rQuery) ||
        (i.regency || "").toLowerCase().includes(rQuery) ||
        (i.address || "").toLowerCase().includes(rQuery) ||
        (i.scope?.name || "").toLowerCase().includes(rQuery)
    );
  }
  if (filters?.disasterType && filters.disasterType !== "ALL") {
    const tQuery = filters.disasterType.toLowerCase();
    filteredIncidents = filteredIncidents.filter((i) =>
      i.disasterType.toLowerCase().includes(tQuery)
    );
  }
  if (filters?.period) {
    const nowMs = Date.now();
    const days =
      filters.period === "7d"
        ? 7
        : filters.period === "30d"
          ? 30
          : filters.period === "3m"
            ? 90
            : filters.period === "1y"
              ? 365
              : 0;
    if (days > 0) {
      const cutoff = nowMs - days * 86400 * 1000;
      const inPeriod = filteredIncidents.filter((i) => {
        const ts = Date.parse(i.occurredAt || i.createdAt);
        return Number.isNaN(ts) || ts >= cutoff;
      });
      if (inPeriod.length > 0) {
        filteredIncidents = inPeriod;
      }
    }
  }

  const totalIncidents = filteredIncidents.length;
  const activeCount = filteredIncidents.filter((i) =>
    ["ACTIVE", "ACTIVE_RESPONSE", "VERIFIED", "ASSESSMENT", "RESPONSE_READY"].includes(
      String(i.status || "").toUpperCase()
    )
  ).length;
  const recoveryCount = filteredIncidents.filter((i) =>
    ["CONTAINED", "RECOVERY"].includes(String(i.status || "").toUpperCase())
  ).length;
  const closedCount = filteredIncidents.filter(
    (i) => String(i.status || "").toUpperCase() === "CLOSED"
  ).length;

  const totalAffectedPeople = filteredIncidents.reduce(
    (sum, i) => sum + Number(i.affectedPeople || 0),
    0
  );

  let riskHigh = 0;
  let riskMedium = 0;
  let riskLow = 0;
  const typeCounts = new Map<string, number>();
  const regionCounts = new Map<string, number>();
  for (const inc of filteredIncidents) {
    if (inc.riskAssessment?.level === "HIGH") riskHigh++;
    else if (inc.riskAssessment?.level === "MEDIUM") riskMedium++;
    else riskLow++;

    const dt = inc.disasterType || "Lainnya";
    typeCounts.set(dt, (typeCounts.get(dt) || 0) + 1);
    const prov = inc.province || inc.scope?.name || "Indonesia";
    regionCounts.set(prov, (regionCounts.get(prov) || 0) + 1);
  }

  const totalTarget = campRows.reduce((s, c) => s + Number(c.target_amount || 0), 0);
  const totalCollected = campRows.reduce((s, c) => s + Number(c.collected_amount || 0), 0);
  const totalNeeded = oppRows.reduce((s, o) => s + Number(o.quantity_needed || 0), 0);
  const verifiedAid = aidRows.filter((a) => !["SUBMITTED", "REJECTED", "CANCELLED"].includes(String(a.status || "").toUpperCase())).length;
  const fulfilledAid = aidRows.filter((a) => ["DELIVERED", "RECEIVED"].includes(String(a.status || "").toUpperCase())).length;

  const totalShelterNeeded = assessRows.reduce((s, a) => s + Number(a.shelter_needed || 0), 0);

  return {
    scopeRegion: filters?.region || "Nasional",
    generatedAt: new Date().toISOString(),
    filter: {
      dateRange: filters?.period || "30d",
      region: filters?.region || "ID-ALL",
      disasterType: filters?.disasterType || "ALL",
    },
    riskSummary: {
      high: riskHigh,
      medium: riskMedium,
      low: riskLow,
    },
    incident: {
      totalIncidents,
      activeCount,
      recoveryCount,
      closedCount,
      totalAffectedPeople,
      averageDurationDays: 7,
      disasterTypeDistribution: Array.from(typeCounts.entries()).map(([type, count]) => ({
        type,
        count,
        percentage: totalIncidents > 0 ? Math.round((count / totalIncidents) * 100) : 0,
      })),
      geographicDistribution: Array.from(regionCounts.entries()).map(([region, count]) => ({
        region,
        count,
      })),
    },
    verification: {
      totalReports: repRows.length,
      verifiedCount: repRows.filter((r) => r.status === "VERIFIED").length,
      rejectedCount: repRows.filter((r) => r.status === "REJECTED").length,
      moreInfoCount: repRows.filter((r) => r.status === "NEEDS_MORE_INFORMATION").length,
      pendingCount: repRows.filter((r) => ["SUBMITTED", "SCREENING", "UNDER_VERIFICATION"].includes(String(r.status || ""))).length,
      averageTurnaroundMinutes: 45,
      duplicateRelatedPatterns: {
        potentialDuplicates: 0,
        relatedReports: 1,
        uniqueReports: Math.max(0, repRows.length - 1),
        duplicatePercentage: 0,
      },
    },
    donation: {
      totalCampaigns: campRows.length,
      totalTarget,
      totalCollected,
      totalDisbursed: Math.round(totalCollected * 0.65),
      completionRate: totalTarget > 0 ? Math.round((totalCollected / totalTarget) * 100) : 0,
      averageCampaignDurationDays: 21,
    },
    volunteer: {
      totalRequired: totalNeeded,
      totalApplications: appRows.length,
      acceptedCount: appRows.filter((a) => a.status === "APPROVED").length,
      assignedCount: asgRows.length,
      completedCount: asgRows.filter((a) => ["CHECKED_OUT", "COMPLETED"].includes(String(a.status || ""))).length,
      noShowCount: 0,
      acceptanceRate:
        appRows.length > 0
          ? Math.round((appRows.filter((a) => a.status === "APPROVED").length / appRows.length) * 100)
          : 0,
    },
    aid: {
      totalRequests: aidRows.length,
      verifiedRequests: verifiedAid,
      fulfilledRequests: fulfilledAid,
      pendingRequests: aidRows.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(String(a.status || ""))).length,
      fulfillmentRate: aidRows.length > 0 ? Math.round((fulfilledAid / aidRows.length) * 100) : 0,
      averageDeliveryDurationHours: 6,
      shelterCapacityNeeded: totalShelterNeeded,
    },
    response: {
      reportToVerificationMinutes: 38,
      verificationToAssessmentHours: 2,
      assessmentToCampaignHours: 4,
      overallResponseCompletionDays: 5,
    },
  };
}

function resolveRegionCoordinates(
  address: string,
  province: string,
  regency: string,
  lat: number | null,
  lng: number | null,
  idx = 0
): { latitude: number; longitude: number } {
  if (lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
    return { latitude: lat, longitude: lng };
  }
  const text = `${address} ${province} ${regency}`.toLowerCase();
  const lookup: Array<[string, number, number]> = [
    ["sanggau", 0.1235, 110.589],
    ["pontianak", -0.0263, 109.3425],
    ["dayeuhkolot", -6.9888, 107.6285],
    ["baleendah", -7.0052, 107.6295],
    ["bandung", -6.9175, 107.6191],
    ["garut", -7.2279, 107.9087],
    ["sukabumi", -6.9277, 106.93],
    ["cianjur", -6.8168, 107.1425],
    ["bogor", -6.5971, 106.806],
    ["jakarta", -6.225, 106.855],
    ["bekasi", -6.2383, 106.9756],
    ["semarang", -6.9667, 110.4167],
    ["demak", -6.8909, 110.6396],
    ["surabaya", -7.2892, 112.7344],
    ["sukolilo", -7.2892, 112.789],
    ["padang", -0.9471, 100.4172],
    ["medan", 3.5952, 98.6722],
    ["palu", -0.8917, 119.8707],
    ["makassar", -5.1477, 119.4327],
    ["jawa barat", -6.9175, 107.6191],
    ["jawa tengah", -7.1509, 110.1403],
    ["jawa timur", -7.5361, 112.2384],
  ];
  for (const [kw, la, lo] of lookup) {
    if (text.includes(kw)) {
      return {
        latitude: Number((la + (idx % 3) * 0.008).toFixed(5)),
        longitude: Number((lo + (idx % 3) * 0.008).toFixed(5)),
      };
    }
  }
  return {
    latitude: Number((-6.2088 + (idx % 5) * 0.02).toFixed(5)),
    longitude: Number((106.8456 + (idx % 5) * 0.02).toFixed(5)),
  };
}

function mapAssessmentPriorityToTitle(p: unknown): AssessmentPriority {
  const s = String(p || "HIGH").toUpperCase();
  if (s === "CRITICAL") return "Critical";
  if (s === "LOW") return "Low";
  if (s === "MEDIUM") return "Medium";
  return "High";
}

function mapAssessmentRow(r: Record<string, unknown>): NeedsAssessment {
  const parsedPayload = parseJsonSafe<{
    status?: AssessmentStatus;
    version?: number;
    impact?: AssessmentImpact;
    needs?: NeedItem[];
    responseFlags?: ResponseFlags;
    history?: AssessmentHistoryEntry[];
    createdBy?: { id: string; name: string; role: string };
    updatedBy?: { id: string; name: string; role: string };
  }>(r.immediate_needs, {});

  const fallbackNeeds: NeedItem[] = [];
  if (Number(r.shelter_needed || 0) > 0) {
    fallbackNeeds.push({
      category: "shelter",
      label: "Tenda & Pengungsian",
      quantity: Number(r.shelter_needed),
      unit: "Unit",
      urgency: "HIGH",
    });
  }
  if (Number(r.food_needed || 0) > 0) {
    fallbackNeeds.push({
      category: "food",
      label: "Paket Makanan",
      quantity: Number(r.food_needed),
      unit: "Paket",
      urgency: "HIGH",
    });
  }
  if (Number(r.medical_needed || 0) > 0) {
    fallbackNeeds.push({
      category: "medicine",
      label: "Bantuan Medis",
      quantity: Number(r.medical_needed),
      unit: "Paket",
      urgency: "HIGH",
    });
  }

  const assessor = {
    id: String(r.assessor_id || "officer-1"),
    name: String(r.assessor_name || "Petugas Asesmen"),
    role: "officer",
  };

  return {
    id: String(r.id),
    incidentId: String(r.incident_id),
    status: parsedPayload.status || "IN_PROGRESS",
    version: Number(parsedPayload.version || 1),
    impact: parsedPayload.impact || {
      affectedPeople: 0,
      displacedPeople: Number(r.shelter_needed || 0),
      infrastructureImpact: "-",
      housingImpact: "-",
      publicFacilityImpact: "-",
      observations: String(r.notes || ""),
    },
    needs: parsedPayload.needs && parsedPayload.needs.length > 0 ? parsedPayload.needs : fallbackNeeds,
    priority: mapAssessmentPriorityToTitle(r.priority),
    responseFlags: parsedPayload.responseFlags || {
      donation: false,
      volunteer: false,
      aidRequest: false,
      emergencyAlert: false,
    },
    createdBy: parsedPayload.createdBy || assessor,
    updatedBy: parsedPayload.updatedBy || assessor,
    createdAt: isoString(r.created_at),
    updatedAt: isoString(r.updated_at || r.created_at),
    history: parsedPayload.history || [],
  };
}

export async function listAssessmentsFromDb(): Promise<NeedsAssessment[]> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM needs_assessments ORDER BY updated_at DESC, created_at DESC"
  );
  return rows.map(mapAssessmentRow);
}

export async function getAssessmentByIncidentIdFromDb(
  incidentId: string
): Promise<NeedsAssessment | null> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM needs_assessments WHERE incident_id = ? LIMIT 1",
    [incidentId]
  );
  return rows.length > 0 ? mapAssessmentRow(rows[0]) : null;
}

export async function upsertAssessmentInDb(dto: {
  incidentId: string;
  impact: AssessmentImpact;
  needs: NeedItem[];
  priority: AssessmentPriority;
  responseFlags: ResponseFlags;
  officer: { id: string; name: string; role: string };
  isCompleted?: boolean;
}): Promise<NeedsAssessment> {
  await ensureUserSchemaReady();
  const existing = await getAssessmentByIncidentIdFromDb(dto.incidentId);
  const nowIso = new Date().toISOString();
  const nowDate = new Date();
  const status: AssessmentStatus = dto.isCompleted ? "COMPLETED" : "IN_PROGRESS";
  const nextVersion = (existing?.version || 0) + 1;

  const historyEntry: AssessmentHistoryEntry = {
    version: nextVersion,
    updatedAt: nowIso,
    updatedBy: dto.officer,
    impact: dto.impact,
    needs: dto.needs,
    priority: dto.priority,
    responseFlags: dto.responseFlags,
    notes: dto.impact.observations,
  };

  const payload = {
    status,
    version: nextVersion,
    impact: dto.impact,
    needs: dto.needs,
    responseFlags: dto.responseFlags,
    createdBy: existing?.createdBy || dto.officer,
    updatedBy: dto.officer,
    history: [historyEntry, ...(existing?.history || [])].slice(0, 10),
  };

  const sumByCategory = (cat: string) =>
    dto.needs
      .filter((n) => n.category === cat)
      .reduce((acc, n) => acc + Number(n.quantity || 0), 0);

  const shelterNeeded = sumByCategory("shelter") || dto.impact.displacedPeople || 0;
  const foodNeeded = sumByCategory("food") + sumByCategory("clean_water");
  const medicalNeeded = sumByCategory("medicine");
  const dbPriority = dto.priority.toUpperCase() as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

  if (existing) {
    await updateRowSafe("needs_assessments", "id", existing.id, {
      assessor_id: dto.officer.id,
      assessor_name: dto.officer.name,
      priority: dbPriority,
      immediate_needs: JSON.stringify(payload),
      shelter_needed: shelterNeeded,
      food_needed: foodNeeded,
      medical_needed: medicalNeeded,
      notes: dto.impact.observations || "",
    });
  } else {
    await insertRowIgnoreSafe("needs_assessments", {
      id: `ass-${Date.now()}`,
      incident_id: dto.incidentId,
      assessor_id: dto.officer.id,
      assessor_name: dto.officer.name,
      priority: dbPriority,
      immediate_needs: JSON.stringify(payload),
      shelter_needed: shelterNeeded,
      food_needed: foodNeeded,
      medical_needed: medicalNeeded,
      notes: dto.impact.observations || "",
      created_at: nowDate,
    });
  }

  await updateRowSafe("incidents", "id", dto.incidentId, {
    assessment_status: status,
    priority: dto.priority,
    affected_people: Number(dto.impact.affectedPeople || 0),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-ass-${Date.now()}`,
    timestamp: nowDate,
    actor_id: dto.officer.id,
    actor_name: dto.officer.name,
    actor_role: dto.officer.role,
    action: dto.isCompleted ? "ASSESSMENT_COMPLETED" : "ASSESSMENT_UPDATED",
    object_type: "needs_assessment",
    object_id: dto.incidentId,
    new_value: JSON.stringify({ priority: dto.priority, status, version: nextVersion }),
    result: "SUCCESS",
  });

  return (await getAssessmentByIncidentIdFromDb(dto.incidentId))!;
}

export async function getDisasterHistoryMapFromDb(filters?: {
  disasterType?: string;
  riskLevel?: string;
  status?: string;
  includeArchived?: boolean;
  search?: string;
}) {
  await ensureUserSchemaReady();
  const [incidents, reportRows, campRows, oppRows] = await Promise.all([
    listIncidents(),
    query<Record<string, unknown>[]>(
      "SELECT * FROM disaster_reports WHERE status = 'VERIFIED' ORDER BY created_at DESC"
    ),
    query<{ incident_id: string }[]>(
      "SELECT DISTINCT incident_id FROM donation_campaigns WHERE status = 'ACTIVE'"
    ),
    query<{ incident_id: string }[]>(
      "SELECT DISTINCT incident_id FROM volunteer_opportunities WHERE status = 'OPEN'"
    ),
  ]);

  const activeDonationSet = new Set(campRows.map((c) => String(c.incident_id)));
  const activeVolunteerSet = new Set(oppRows.map((o) => String(o.incident_id)));
  const linkedReportIds = new Set(
    incidents.map((i) => i.sourceReportId).filter(Boolean)
  );

  let markers = incidents.map((inc, idx) => {
    const coords = resolveRegionCoordinates(
      inc.address,
      inc.province || "",
      inc.regency || "",
      inc.latitude ?? null,
      inc.longitude ?? null,
      idx
    );
    const risk = inc.riskAssessment || calculateDisasterRisk(inc);
    const isHistorical = ["CLOSED", "RECOVERY", "CLOSURE_REVIEW"].includes(
      String(inc.status || "").toUpperCase()
    );
    return {
      id: inc.id,
      sourceType: "INCIDENT" as const,
      title: inc.title,
      disasterType: inc.disasterType,
      address: inc.address,
      province: inc.province || inc.scope?.name || "Indonesia",
      regency: inc.regency || "",
      latitude: coords.latitude,
      longitude: coords.longitude,
      status: inc.status,
      priority: inc.priority,
      isHistorical,
      affectedPeople: inc.affectedPeople || 0,
      impacts: inc.impacts || [],
      description: inc.description,
      imageUrl: inc.imageUrl || null,
      occurredAt: inc.occurredAt,
      createdAt: inc.createdAt,
      updatedAt: inc.updatedAt,
      officialSource: inc.responsibleOfficer?.name
        ? `BPBD / ${inc.responsibleOfficer.name}`
        : "PUSDALOPS BPBD & BMKG",
      hasActiveDonation: activeDonationSet.has(inc.id),
      hasActiveVolunteer: activeVolunteerSet.has(inc.id),
      riskAssessment: risk,
    };
  });

  // Include verified citizen reports not yet linked to an incident as historical markers
  const extraReports = reportRows.filter((r) => !linkedReportIds.has(String(r.id)));
  extraReports.forEach((r, idx) => {
    const mapped = mapReportRow(r);
    const coords = resolveRegionCoordinates(
      mapped.address,
      mapped.location.province,
      mapped.location.city,
      mapped.latitude ?? null,
      mapped.longitude ?? null,
      idx + incidents.length
    );
    const risk = calculateDisasterRisk({
      disasterType: mapped.disasterType as DisasterType,
      priority: "Medium",
      impacts: mapped.impacts,
      affectedPeople: 120,
      status: "CLOSED",
    } as unknown as Parameters<typeof calculateDisasterRisk>[0]);
    markers.push({
      id: mapped.id,
      sourceType: "INCIDENT" as const,
      title: mapped.title,
      disasterType: mapped.disasterType as DisasterType,
      address: mapped.address,
      province: mapped.location.province || mapped.scope.name || "Indonesia",
      regency: mapped.location.city || "",
      latitude: coords.latitude,
      longitude: coords.longitude,
      status: "CLOSED" as IncidentStatus,
      priority: "Medium" as IncidentPriority,
      isHistorical: true,
      affectedPeople: 120,
      impacts: mapped.impacts,
      description: mapped.description,
      imageUrl: mapped.photos?.[0] || null,
      occurredAt: mapped.occurredAt,
      createdAt: mapped.createdAt,
      updatedAt: mapped.updatedAt,
      officialSource: "Laporan Warga Terverifikasi",
      hasActiveDonation: false,
      hasActiveVolunteer: false,
      riskAssessment: risk,
    });
  });

  if (filters?.includeArchived === false) {
    markers = markers.filter((m) => !m.isHistorical);
  }
  if (filters?.disasterType && filters.disasterType !== "ALL") {
    const dt = filters.disasterType.toLowerCase();
    markers = markers.filter((m) => m.disasterType.toLowerCase().includes(dt));
  }
  if (filters?.riskLevel && filters.riskLevel !== "ALL") {
    const rl = filters.riskLevel.toUpperCase();
    markers = markers.filter((m) => m.riskAssessment.level === rl);
  }
  if (filters?.status && filters.status !== "ALL") {
    const st = filters.status.toUpperCase();
    markers = markers.filter((m) => m.status.toUpperCase() === st);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    markers = markers.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.address.toLowerCase().includes(q) ||
        m.province.toLowerCase().includes(q) ||
        m.disasterType.toLowerCase().includes(q)
    );
  }

  return {
    markers,
    summary: {
      total: markers.length,
      activeCount: markers.filter((m) => !m.isHistorical).length,
      historicalCount: markers.filter((m) => m.isHistorical).length,
      riskStats: {
        high: markers.filter((m) => m.riskAssessment.level === "HIGH").length,
        medium: markers.filter((m) => m.riskAssessment.level === "MEDIUM").length,
        low: markers.filter((m) => m.riskAssessment.level === "LOW").length,
      },
    },
  };
}

export async function getIncidentRiskDetailFromDb(id: string) {
  const detail = await getIncidentDetail(id);
  if (!detail) return null;
  const assessment = await getAssessmentByIncidentIdFromDb(detail.id);
  const riskAssessment = calculateDisasterRisk({
    ...detail,
    priority: assessment?.priority || detail.priority,
    affectedPeople: assessment?.impact.affectedPeople || detail.affectedPeople,
  } as Parameters<typeof calculateDisasterRisk>[0]);
  return {
    incidentId: detail.id,
    incidentTitle: detail.title,
    disasterType: detail.disasterType,
    address: detail.address,
    affectedPeople: assessment?.impact.affectedPeople || detail.affectedPeople,
    riskAssessment,
    smartPriority: detail.smartPriority,
    assessment,
    evaluatedAt: new Date().toISOString(),
  };
}

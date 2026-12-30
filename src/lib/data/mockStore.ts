import { DisasterReport, CreateReportDTO } from "@/types/reports";
import { Incident, IncidentStatus } from "@/types/incidents";
import { NeedsAssessment, NeedItem, ResponseFlags, AssessmentImpact, AssessmentPriority } from "@/types/assessments";
import { Scope } from "@/types/role";
import {
  DonationCampaign,
  DonationCampaignStatus,
  DonationTransaction,
  DonationTransactionStatus,
  FundAllocation,
  FundUsage,
  FundSummary,
  CreateDonationCampaignDTO,
  UpdateDonationCampaignDTO,
  CreateCampaignUpdateDTO,
  RecordVerifiedFundReceiptDTO,
  CampaignUpdateItem,
  CreateDonationTransactionDTO,
  CreateFundAllocationDTO,
  CreateFundUsageDTO,
} from "@/types/donations";
import {
  VolunteerCampaign,
  VolunteerCampaignStatus,
  VolunteerOpportunity,
  VolunteerApplication,
  VolunteerApplicationStatus,
  VolunteerAssignment,
  VolunteerAssignmentStatus,
  SmartMatchRecommendation,
  VolunteerUpdate,
  CreateVolunteerCampaignDTO,
  UpdateVolunteerCampaignDTO,
  CreateVolunteerUpdateDTO,
  CreateVolunteerOpportunityDTO,
  CreateVolunteerApplicationDTO,
  AssignVolunteerDTO,
} from "@/types/volunteers";
import {
  NotificationItem,
  NotificationCategory,
  NotificationSourceType,
  CreateNotificationDTO,
  NotificationPreference,
  NotificationDeliveryLog,
  ExternalSourceSyncLog,
} from "@/types/notifications";
import {
  AidRequest,
  CreateAidRequestDTO,
  AidTrackingEvent,
  AddTrackingEventDTO,
  AidRequestStatus,
  AidUrgency,
  AidSummary,
} from "@/types/aid";
import {
  OfficialIncidentUpdate,
  CreateOfficialUpdateDTO,
  OfficialUpdateStatus,
} from "@/types/updates";
import {
  EmergencyAlert,
  CreateEmergencyAlertDTO,
  EmergencyAlertStatus,
  AlertUrgency,
} from "@/types/alerts";
import { Role, CanonicalPermission } from "@/types/role";
import {
  ForumPost,
  ForumComment,
  ForumReport,
  ModerationAuditLog,
  ForumCategory,
  ForumPostStatus,
  ForumCommentStatus,
  ModerationReportStatus,
  ModerationAction,
  CreateForumPostDTO,
  CreateForumCommentDTO,
  ReportForumContentDTO,
} from "@/types/forum";
import {
  ReportMatchCandidate,
  ConfidenceAssessment,
  PriorityRecommendation,
  VolunteerMatchResult,
  CandidateAlertInsight,
  UserRecommendation,
  PriorityLevel,
} from "@/types/smartEngine";
import {
  OfficerAnalyticsReport,
  AnalyticsFilterDTO,
} from "@/types/analytics";
import { extractOperationalRegion } from "@/features/analytics/utils";
export { extractOperationalRegion };
import {
  PartnerOrganization,
  PartnerAssignment,
  PartnerStatus,
  PartnerAssignmentStatus,
  CreatePartnerDTO,
  VerifyPartnerDTO,
  CreatePartnerAssignmentDTO,
} from "@/types/partner";
import {
  FieldTask,
  FieldTaskStatus,
  CreateFieldTaskDTO,
  AcceptFieldTaskDTO,
  SubmitFieldTaskDTO,
  ReviewFieldTaskDTO,
} from "@/types/fieldOperations";
import {
  AdminUser,
  AdminOfficer,
  MasterDataItem,
  MasterDataCategory,
  AuditLogEntry,
  SystemSettings,
  SecurityPolicy,
  GlobalAnalytics,
} from "@/types/administration";

export const STORAGE_KEYS = {
  REPORTS: "nc_mock_reports_v2",
  INCIDENTS: "nc_mock_incidents_v2",
  ASSESSMENTS: "nc_mock_assessments_v2",
  NOTIFICATIONS: "nc_mock_notifications_v3",
  DONATION_CAMPAIGNS: "nc_mock_donation_campaigns_v2",
  DONATION_TRANSACTIONS: "nc_mock_donation_transactions_v2",
  FUND_ALLOCATIONS: "nc_mock_fund_allocations_v2",
  FUND_USAGES: "nc_mock_fund_usages_v2",
  VOLUNTEER_CAMPAIGNS: "nc_mock_volunteer_campaigns_v2",
  VOLUNTEER_UPDATES: "nc_mock_volunteer_updates_v2",
  VOLUNTEER_APPLICATIONS: "nc_mock_volunteer_applications_v2",
  VOLUNTEER_ASSIGNMENTS: "nc_mock_volunteer_assignments_v2",
  NOTIFICATION_PREFERENCES: "nc_mock_notification_preferences_v2",
  NOTIFICATION_LOGS: "nc_mock_notification_logs_v2",
  EXTERNAL_SOURCE_LOGS: "nc_mock_external_source_logs_v2",
  AID_REQUESTS: "nc_mock_aid_requests_v3",
  AID_TRACKING: "nc_mock_aid_tracking_v3",
  OFFICIAL_UPDATES: "nc_mock_official_updates_v3",
  EMERGENCY_ALERTS: "nc_mock_emergency_alerts_v3",
  FORUM_POSTS: "nc_mock_forum_posts_v4",
  FORUM_COMMENTS: "nc_mock_forum_comments_v4",
  FORUM_REPORTS: "nc_mock_forum_reports_v4",
  MODERATION_AUDIT_LOGS: "nc_mock_moderation_audit_logs_v4",
  PRIORITY_OVERRIDES: "nc_mock_priority_overrides_v4",
  PARTNERS: "nc_mock_partners_v5",
  PARTNER_ASSIGNMENTS: "nc_mock_partner_assignments_v5",
  FIELD_TASKS: "nc_mock_field_tasks_v5",
  ADMIN_USERS: "nc_mock_admin_users_v5",
  ADMIN_OFFICERS: "nc_mock_admin_officers_v5",
  MASTER_DATA: "nc_mock_master_data_v5",
  AUDIT_LOGS: "nc_mock_audit_logs_v5",
  SYSTEM_SETTINGS: "nc_mock_system_settings_v5",
  SECURITY_POLICY: "nc_mock_security_policy_v5",
};

export type AppNotification = NotificationItem;

export function getDefaultDisasterImage(disasterType?: string, seedHint?: string): string {
  const combined = `${disasterType || ""} ${seedHint || ""}`.toLowerCase();
  if (combined.includes("longsor") || combined.includes("medis") || combined.includes("camp-02")) {
    return "/images/covers/landslide-bnpb.jpg";
  }
  if (combined.includes("relawan") || combined.includes("dapur") || combined.includes("vcamp")) {
    return "/images/covers/volunteer-action.jpg";
  }
  if (combined.includes("bandang") || combined.includes("pangan") || combined.includes("gempa") || combined.includes("camp-03")) {
    return "/images/covers/community-relief.jpg";
  }
  if (combined.includes("banjir") || combined.includes("camp-01")) {
    return "/images/covers/flood-relief.jpg";
  }
  const pool = [
    "/images/covers/flood-relief.jpg",
    "/images/covers/landslide-bnpb.jpg",
    "/images/covers/community-relief.jpg",
    "/images/covers/volunteer-action.jpg",
  ];
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length];
}

// Initial Seed Data
const initialReports: DisasterReport[] = [
  {
    id: "REP-2026-001",
    reporter: {
      id: "user-1",
      name: "Sabrina Azzahra",
      email: "user@nusacare.id",
      phone: "081234567890",
    },
    disasterType: "Banjir",
    occurredAt: "2026-09-23T06:30:00.000Z",
    address: "Jl. Terusan Bojongsoang, Desa Dayeuhkolot, Kec. Dayeuhkolot, Kabupaten Bandung, Jawa Barat",
    description: "Luapan Sungai Citarum merendam pemukiman warga setinggi 80-150 cm akibat hujan deras semalaman.",
    impacts: ["Rumah rusak", "Jalan rusak", "Listrik terganggu", "Fasilitas umum rusak"],
    media: [
      {
        id: "ev-001",
        reportId: "REP-2026-001",
        type: "PRIMARY",
        source: "Sabrina Azzahra",
        mediaUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
        fileName: "banjir_dayeuhkolot_1.jpg",
        fileSize: 1450000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-23T06:35:00.000Z",
        visibility: "PUBLIC",
        caption: "Genangan air setinggi pinggang di jalan utama",
      },
    ],
    status: "UNDER_VERIFICATION",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    screening: {
      addressValidation: {
        isRecognized: true,
        standardizedAddress: "Desa Dayeuhkolot, Kec. Dayeuhkolot, Kab. Bandung, Jawa Barat",
        province: "Jawa Barat",
        regency: "Kabupaten Bandung",
        district: "Dayeuhkolot",
        village: "Dayeuhkolot",
      },
      evidenceCompleteness: "COMPLETE",
      potentialDuplicateCount: 1,
      relatedReportCount: 1,
      relatedIncidentCount: 0,
      confidenceScore: 88,
      signalNotes: [
        "Alamat terverifikasi dengan data spasial",
        "Foto memuat karakteristik visual banjir valid",
      ],
    },
    matching: [
      {
        id: "match-001",
        type: "POTENTIAL_DUPLICATE",
        targetId: "REP-2026-002",
        targetTitle: "Laporan Banjir Dayeuhkolot (Andi)",
        disasterType: "Banjir",
        location: "Kec. Dayeuhkolot, Kab. Bandung",
        similarityScore: 92,
        explanation: "Lokasi dan waktu kejadian identik dalam radius 300 meter.",
      },
      {
        id: "match-002",
        type: "RELATED_REPORT",
        targetId: "REP-2026-003",
        targetTitle: "Banjir Luapan Citarum Baleendah",
        disasterType: "Banjir",
        location: "Kec. Baleendah, Kab. Bandung",
        similarityScore: 78,
        explanation: "DAS Citarum yang sama di kecamatan bersebelahan.",
      },
    ],
    verificationCase: {
      id: "VC-2026-001",
      reportId: "REP-2026-001",
      status: "UNDER_VERIFICATION",
      assignedOfficerId: "officer-1",
      assignedOfficerName: "Budi Santoso (Officer)",
      evidenceSummary: "1 foto primer, 1 laporan duplikat pendukung, 1 laporan terkait",
    },
    timeline: [
      {
        id: "tl-001",
        timestamp: "2026-09-23T06:35:00.000Z",
        title: "Laporan Diterima",
        description: "Laporan berhasil dibuat oleh warga",
        actor: "Sabrina Azzahra",
        status: "SUBMITTED",
      },
      {
        id: "tl-002",
        timestamp: "2026-09-23T06:36:00.000Z",
        title: "Screening Otomatis Selesai",
        description: "Alamat tervalidasi dan matching engine menemukan 1 potensi duplikat",
        actor: "Smart Engine",
        status: "SCREENING",
      },
      {
        id: "tl-003",
        timestamp: "2026-09-23T06:40:00.000Z",
        title: "Masuk Antrean Verifikasi",
        description: "Kasus verifikasi dialokasikan ke Officer Jawa Barat",
        actor: "Sistem",
        status: "UNDER_VERIFICATION",
      },
    ],
    createdAt: "2026-09-23T06:35:00.000Z",
    updatedAt: "2026-09-23T06:40:00.000Z",
  },
  {
    id: "REP-2026-002",
    reporter: {
      id: "user-2",
      name: "Andi Wijaya",
      email: "andi@gmail.com",
      phone: "081298765432",
    },
    disasterType: "Banjir",
    occurredAt: "2026-09-23T06:45:00.000Z",
    address: "Kampung Cilisung, Desa Dayeuhkolot, Kabupaten Bandung, Jawa Barat",
    description: "Air naik cepat di Dayeuhkolot, jalan terputus tidak bisa dilewati motor.",
    impacts: ["Jalan rusak", "Rumah rusak"],
    media: [
      {
        id: "ev-002",
        reportId: "REP-2026-002",
        type: "DUPLICATE",
        source: "Andi Wijaya",
        mediaUrl: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80",
        fileName: "dayeuhkolot_cilisung.jpg",
        fileSize: 1200000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-23T06:50:00.000Z",
        visibility: "PUBLIC",
        caption: "Kondisi jalan kampung tergenang",
      },
    ],
    status: "UNDER_VERIFICATION",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    screening: {
      addressValidation: {
        isRecognized: true,
        province: "Jawa Barat",
        regency: "Kabupaten Bandung",
      },
      evidenceCompleteness: "COMPLETE",
      potentialDuplicateCount: 1,
      relatedReportCount: 0,
      relatedIncidentCount: 0,
      confidenceScore: 90,
    },
    matching: [
      {
        id: "match-003",
        type: "POTENTIAL_DUPLICATE",
        targetId: "REP-2026-001",
        targetTitle: "Banjir Citarum Dayeuhkolot",
        disasterType: "Banjir",
        location: "Kec. Dayeuhkolot, Kab. Bandung",
        similarityScore: 92,
        explanation: "Kejadian yang sama dilaporkan warga lain. Tetap disimpan sebagai evidence.",
      },
    ],
    timeline: [
      {
        id: "tl-004",
        timestamp: "2026-09-23T06:50:00.000Z",
        title: "Laporan Diterima",
        description: "Laporan warga masuk ke sistem",
        actor: "Andi Wijaya",
        status: "SUBMITTED",
      },
    ],
    createdAt: "2026-09-23T06:50:00.000Z",
    updatedAt: "2026-09-23T06:50:00.000Z",
  },
  {
    id: "REP-2026-003",
    reporter: {
      id: "user-3",
      name: "Rina Kusuma",
      email: "rina@gmail.com",
      phone: "081311223344",
    },
    disasterType: "Banjir",
    occurredAt: "2026-09-23T07:00:00.000Z",
    address: "Kelurahan Andir, Kec. Baleendah, Kabupaten Bandung, Jawa Barat",
    description: "Genangan banjir kiriman dari hulu meluas ke kawasan Andir Baleendah.",
    impacts: ["Rumah rusak", "Listrik terganggu"],
    media: [
      {
        id: "ev-003",
        reportId: "REP-2026-003",
        type: "RELATED",
        source: "Rina Kusuma",
        mediaUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
        fileName: "andir_baleendah.jpg",
        fileSize: 1100000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-23T07:05:00.000Z",
        visibility: "PUBLIC",
      },
    ],
    status: "UNDER_VERIFICATION",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    screening: {
      addressValidation: { isRecognized: true, province: "Jawa Barat", regency: "Kabupaten Bandung" },
      evidenceCompleteness: "COMPLETE",
      potentialDuplicateCount: 0,
      relatedReportCount: 2,
      relatedIncidentCount: 0,
      confidenceScore: 84,
    },
    matching: [
      {
        id: "match-004",
        type: "RELATED_REPORT",
        targetId: "REP-2026-001",
        targetTitle: "Banjir Dayeuhkolot",
        disasterType: "Banjir",
        location: "Kec. Dayeuhkolot",
        similarityScore: 78,
        explanation: "Laporan terkait wilayah sekitar aliran sungai.",
      },
    ],
    timeline: [
      {
        id: "tl-005",
        timestamp: "2026-09-23T07:05:00.000Z",
        title: "Laporan Diterima",
        description: "Laporan warga masuk",
        actor: "Rina Kusuma",
        status: "SUBMITTED",
      },
    ],
    createdAt: "2026-09-23T07:05:00.000Z",
    updatedAt: "2026-09-23T07:05:00.000Z",
  },
  {
    id: "REP-2026-004",
    reporter: {
      id: "user-1",
      name: "Sabrina Azzahra",
      email: "user@nusacare.id",
      phone: "081234567890",
    },
    disasterType: "Tanah Longsor",
    occurredAt: "2026-09-22T14:15:00.000Z",
    address: "Desa Pasirbaru, Kec. Cisolok, Kabupaten Sukabumi, Jawa Barat",
    description: "Tebing setinggi 15 meter longsor menutup sebagian badan jalan desa.",
    impacts: ["Jalan rusak", "Lahan pertanian rusak"],
    media: [
      {
        id: "ev-004",
        reportId: "REP-2026-004",
        type: "PRIMARY",
        source: "Sabrina Azzahra",
        mediaUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
        fileName: "longsor_cisolok.jpg",
        fileSize: 1800000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-22T14:20:00.000Z",
        visibility: "PUBLIC",
      },
    ],
    status: "NEEDS_MORE_INFORMATION",
    scope: { type: "regency", name: "Kabupaten Sukabumi" },
    screening: {
      addressValidation: { isRecognized: true, province: "Jawa Barat", regency: "Kabupaten Sukabumi" },
      evidenceCompleteness: "PARTIAL",
      potentialDuplicateCount: 0,
      relatedReportCount: 0,
      relatedIncidentCount: 1,
      confidenceScore: 65,
    },
    matching: [
      {
        id: "match-004",
        type: "RELATED_INCIDENT",
        targetId: "INC-2026-001",
        targetTitle: "Gempa Bumi di Kabupaten Garut",
        disasterType: "Gempa Bumi",
        location: "Jawa Barat",
        similarityScore: 60,
        explanation: "Terhubung dengan konteks bencana resmi regional yang sedang berlangsung.",
      },
    ],
    verificationCase: {
      id: "VC-2026-004",
      reportId: "REP-2026-004",
      status: "NEEDS_MORE_INFORMATION",
      assignedOfficerId: "officer-1",
      assignedOfficerName: "Budi Santoso (Officer)",
      evidenceSummary: "Bukti visual awal kurang jelas memperlihatkan apakah akses jalan putus total atau masih bisa dilewati roda dua.",
      requestedEvidence: "Mohon kirimkan foto tambahan dari sudut pandang yang memperlihatkan lebar jalan yang tertutup material longsor dan apakah ada rumah terancam.",
      deadline: "2026-09-24T23:59:00.000Z",
    },
    timeline: [
      {
        id: "tl-006",
        timestamp: "2026-09-22T14:20:00.000Z",
        title: "Laporan Diterima",
        description: "Laporan masuk ke sistem",
        actor: "Sabrina Azzahra",
        status: "SUBMITTED",
      },
      {
        id: "tl-007",
        timestamp: "2026-09-22T16:00:00.000Z",
        title: "Verifikator Meminta Bukti Tambahan",
        description: "Mohon upload foto sudut pandang akses jalan tertutup material longsor",
        actor: "Budi Santoso (Officer)",
        status: "NEEDS_MORE_INFORMATION",
      },
    ],
    createdAt: "2026-09-22T14:20:00.000Z",
    updatedAt: "2026-09-22T16:00:00.000Z",
  },
  {
    id: "REP-2026-005",
    reporter: {
      id: "user-4",
      name: "Dedi Supardi",
      email: "dedi@gmail.com",
    },
    disasterType: "Gempa Bumi",
    occurredAt: "2026-09-20T08:10:00.000Z",
    address: "Kecamatan Pasirwangi, Kabupaten Garut, Jawa Barat",
    description: "Gempa terasa kuat 10 detik menyebabkan dinding rumah retak dan genteng berjatuhan.",
    impacts: ["Rumah rusak", "Fasilitas umum rusak"],
    media: [
      {
        id: "ev-005",
        reportId: "REP-2026-005",
        type: "PRIMARY",
        source: "Dedi Supardi",
        mediaUrl: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
        fileName: "gempa_pasirwangi.jpg",
        fileSize: 1600000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-20T08:20:00.000Z",
        visibility: "PUBLIC",
      },
    ],
    status: "VERIFIED",
    scope: { type: "regency", name: "Kabupaten Garut" },
    screening: {
      addressValidation: { isRecognized: true, province: "Jawa Barat", regency: "Kabupaten Garut" },
      evidenceCompleteness: "COMPLETE",
      potentialDuplicateCount: 0,
      relatedReportCount: 0,
      relatedIncidentCount: 0,
      confidenceScore: 95,
    },
    matching: [],
    verificationCase: {
      id: "VC-2026-005",
      reportId: "REP-2026-005",
      status: "VERIFIED",
      evidenceSummary: "Laporan BMKG dan verifikasi lapangan BPBD Garut",
      decision: "VERIFIED",
      decisionReason: "Laporan sesuai dengan data gempa BMKG dan bukti kerusakan rumah terkonfirmasi oleh BPBD Garut.",
      decidedAt: "2026-09-20T09:00:00.000Z",
      createdIncidentId: "INC-2026-001",
    },
    timeline: [
      {
        id: "tl-008",
        timestamp: "2026-09-20T08:20:00.000Z",
        title: "Laporan Diterima",
        description: "Laporan masuk ke sistem",
        actor: "Dedi Supardi",
        status: "SUBMITTED",
      },
      {
        id: "tl-009",
        timestamp: "2026-09-20T09:00:00.000Z",
        title: "Laporan Terverifikasi",
        description: "Petugas memverifikasi laporan menjadi Kasus Bencana Resmi",
        actor: "Budi Santoso (Officer)",
        status: "VERIFIED",
      },
    ],
    createdAt: "2026-09-20T08:20:00.000Z",
    updatedAt: "2026-09-20T09:00:00.000Z",
  },
  {
    id: "REP-2026-006",
    reporter: {
      id: "user-5",
      name: "Bambang Soepomo",
      email: "bambang@gmail.com",
    },
    disasterType: "Kebakaran Hutan",
    occurredAt: "2026-09-23T05:00:00.000Z",
    address: "Kecamatan Sukolilo, Kota Surabaya, Jawa Timur",
    description: "Kebakaran semak belukar dekat pemukiman akibat terik panas dan angin kencang.",
    impacts: ["Komunikasi terganggu", "Lahan pertanian rusak"],
    media: [
      {
        id: "ev-006",
        reportId: "REP-2026-006",
        type: "PRIMARY",
        source: "Bambang Soepomo",
        mediaUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
        fileName: "kebakaran_sukolilo.jpg",
        fileSize: 1300000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-23T05:10:00.000Z",
        visibility: "PUBLIC",
      },
    ],
    status: "UNDER_VERIFICATION",
    scope: { type: "regency", name: "Kota Surabaya" },
    screening: {
      addressValidation: { isRecognized: true, province: "Jawa Timur", regency: "Kota Surabaya" },
      evidenceCompleteness: "COMPLETE",
      potentialDuplicateCount: 0,
      relatedReportCount: 0,
      relatedIncidentCount: 0,
      confidenceScore: 82,
    },
    matching: [],
    timeline: [
      {
        id: "tl-010",
        timestamp: "2026-09-23T05:10:00.000Z",
        title: "Laporan Diterima",
        description: "Laporan masuk ke sistem",
        actor: "Bambang Soepomo",
        status: "SUBMITTED",
      },
    ],
    createdAt: "2026-09-23T05:10:00.000Z",
    updatedAt: "2026-09-23T05:10:00.000Z",
  },
];

const initialIncidents: Incident[] = [
  {
    id: "INC-2026-001",
    title: "Gempa Bumi M 5.2 Pasirwangi Garut",
    disasterType: "Gempa Bumi",
    address: "Kecamatan Pasirwangi, Kabupaten Garut, Jawa Barat",
    occurredAt: "2026-09-20T08:10:00.000Z",
    description: "Gempa bumi tektonik dangkal berpusat di darat mengakibatkan kerusakan puluhan bangunan tempat tinggal di Pasirwangi dan sekitarnya.",
    impacts: ["Rumah rusak", "Fasilitas umum rusak"],
    imageUrl: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
    status: "VERIFIED",
    priority: "High",
    responsibleOfficer: {
      id: "officer-1",
      name: "Budi Santoso",
      email: "officer@nusacare.id",
    },
    scope: { type: "regency", name: "Kabupaten Garut" },
    sourceReportId: "REP-2026-005",
    evidenceSummary: {
      totalPhotos: 3,
      totalVideos: 0,
      evidencePoolCount: 3,
    },
    evidencePool: [
      {
        id: "ev-005",
        reportId: "REP-2026-005",
        type: "PRIMARY",
        source: "Dedi Supardi (Pelapor Utama)",
        mediaUrl: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
        fileName: "gempa_pasirwangi.jpg",
        fileSize: 1600000,
        mimeType: "image/jpeg",
        createdAt: "2026-09-20T08:20:00.000Z",
        visibility: "PUBLIC",
      },
    ],
    assessmentStatus: "PENDING",
    timeline: [
      {
        id: "tl-inc-001",
        timestamp: "2026-09-20T09:00:00.000Z",
        title: "Kasus Bencana Dibuat",
        description: "Incident resmi terbentuk dari laporan terverifikasi REP-2026-005",
        actor: "Budi Santoso (Officer)",
        status: "VERIFIED",
      },
    ],
    createdAt: "2026-09-20T09:00:00.000Z",
    updatedAt: "2026-09-20T09:00:00.000Z",
  },
  {
    id: "INC-2026-002",
    title: "Banjir Bandang Pamengpeuk Garut Selatan",
    disasterType: "Banjir",
    address: "Kecamatan Pameungpeuk, Kabupaten Garut, Jawa Barat",
    occurredAt: "2026-09-18T19:30:00.000Z",
    description: "Luapan Sungai Cipalebuh merendam ratusan rumah di 4 desa di Pameungpeuk.",
    impacts: ["Rumah hancur", "Rumah rusak", "Jembatan rusak", "Listrik terganggu"],
    imageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    status: "ASSESSMENT",
    priority: "Critical",
    responsibleOfficer: {
      id: "officer-1",
      name: "Budi Santoso",
      email: "officer@nusacare.id",
    },
    scope: { type: "regency", name: "Kabupaten Garut" },
    sourceReportId: "REP-2026-000",
    evidenceSummary: {
      totalPhotos: 5,
      totalVideos: 1,
      evidencePoolCount: 6,
    },
    evidencePool: [],
    assessmentStatus: "IN_PROGRESS",
    timeline: [
      {
        id: "tl-inc-002",
        timestamp: "2026-09-18T20:00:00.000Z",
        title: "Kasus Bencana Dibuat",
        description: "Incident resmi terverifikasi",
        actor: "Budi Santoso (Officer)",
        status: "VERIFIED",
      },
      {
        id: "tl-inc-003",
        timestamp: "2026-09-19T08:00:00.000Z",
        title: "Assessment Dimulai",
        description: "Tim asesmen lapangan mulai mengumpulkan data dampak dan kebutuhan",
        actor: "Budi Santoso (Officer)",
        status: "ASSESSMENT",
      },
    ],
    createdAt: "2026-09-18T20:00:00.000Z",
    updatedAt: "2026-09-19T08:00:00.000Z",
  },
  {
    id: "INC-2026-004",
    title: "Banjir di Jl. Terusan Bojongsoang",
    disasterType: "Banjir",
    address: "Jl. Terusan Bojongsoang, Desa Dayeuhkolot, Kec. Dayeuhkolot, Kabupaten Bandung, Jawa Barat",
    occurredAt: "2026-09-23T06:30:00.000Z",
    description: "Luapan Sungai Citarum merendam pemukiman warga setinggi 80–150 cm akibat hujan deras semalaman.",
    impacts: ["Rumah rusak", "Jalan rusak", "Listrik terganggu", "Fasilitas umum rusak"],
    imageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    status: "VERIFIED",
    priority: "High",
    responsibleOfficer: {
      id: "officer-1",
      name: "Budi Santoso",
      email: "officer@nusacare.id",
    },
    scope: { type: "regency", name: "Kabupaten Bandung" },
    sourceReportId: "REP-2026-BDG-004",
    evidenceSummary: {
      totalPhotos: 1,
      totalVideos: 0,
      evidencePoolCount: 1,
    },
    evidencePool: [],
    assessmentStatus: "IN_PROGRESS",
    timeline: [
      {
        id: "tl-inc-004",
        timestamp: "2026-09-23T07:00:00.000Z",
        title: "Kasus Bencana Dibuat",
        description: "Incident resmi terverifikasi",
        actor: "Budi Santoso (Officer)",
        status: "VERIFIED",
      },
    ],
    createdAt: "2026-09-23T07:00:00.000Z",
    updatedAt: "2026-09-23T07:00:00.000Z",
  },
  {
    id: "INC-2026-005",
    title: "Cuaca Ekstrim di jl. pembangunan",
    disasterType: "Cuaca Ekstrim",
    address: "jl. pembangunan, GG.swadaya 2, Sanggau Kalimantan Barat",
    occurredAt: "2026-10-06T03:58:00.000Z",
    description: "angin kencang mengakibatkan bnyak atap rumah yang lepas",
    impacts: ["Rumah rusak", "Fasilitas umum rusak", "Listrik terganggu"],
    imageUrl: "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=800&q=80",
    status: "VERIFIED",
    priority: "High",
    responsibleOfficer: {
      id: "officer-1",
      name: "Budi Santoso",
      email: "officer@nusacare.id",
    },
    scope: { type: "regency", name: "Sanggau" },
    sourceReportId: "REP-2026-KB-005",
    evidenceSummary: {
      totalPhotos: 1,
      totalVideos: 0,
      evidencePoolCount: 1,
    },
    evidencePool: [],
    assessmentStatus: "IN_PROGRESS",
    timeline: [
      {
        id: "tl-inc-005",
        timestamp: "2026-10-06T04:00:00.000Z",
        title: "Kasus Bencana Dibuat",
        description: "Incident resmi terverifikasi",
        actor: "Budi Santoso (Officer)",
        status: "VERIFIED",
      },
    ],
    createdAt: "2026-10-06T04:00:00.000Z",
    updatedAt: "2026-10-06T04:00:00.000Z",
  },
];

const initialAssessments: NeedsAssessment[] = [
  {
    id: "ASM-2026-002",
    incidentId: "INC-2026-002",
    status: "IN_PROGRESS",
    version: 1,
    impact: {
      affectedPeople: 1450,
      displacedPeople: 380,
      infrastructureImpact: "2 Jembatan gantung antar desa putus, tanggul sungai jebol 12 meter",
      housingImpact: "32 rumah rusak berat hanyut, 115 rumah rusak sedang terendam lumpur",
      publicFacilityImpact: "1 Puskesmas pembantu terendam lumpur setinggi 40 cm, 1 SD terisolir",
      observations: "Akses logistik utama masih lumpuh, membutuhkan perahu karet dan kendaraan 4x4.",
    },
    needs: [
      { category: "food", label: "Makanan Siap Saji & Sembako", quantity: 1500, unit: "Paket", urgency: "HIGH" },
      { category: "clean_water", label: "Air Bersih Minum", quantity: 5000, unit: "Liter", urgency: "HIGH" },
      { category: "medicine", label: "Obat-obatan Dasar & P3K", quantity: 300, unit: "Kit", urgency: "HIGH" },
      { category: "shelter", label: "Tenda Pengungsi & Matras", quantity: 150, unit: "Unit", urgency: "MEDIUM" },
      { category: "logistics", label: "Perahu Karet Evakuasi", quantity: 4, unit: "Unit", urgency: "HIGH" },
    ],
    priority: "Critical",
    responseFlags: {
      donation: true,
      volunteer: true,
      aidRequest: true,
      emergencyAlert: false,
    },
    createdBy: { id: "officer-1", name: "Budi Santoso", role: "officer" },
    updatedBy: { id: "officer-1", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-19T08:30:00.000Z",
    updatedAt: "2026-09-19T08:30:00.000Z",
    history: [],
  },
];

const initialNotifications: NotificationItem[] = [
  {
    id: "notif-001",
    userId: "user-1",
    category: "Verification",
    title: "Permintaan Bukti Tambahan",
    message: "Verifikator meminta bukti tambahan untuk laporan longsor Cisolok (REP-2026-004).",
    status: "UNREAD",
    createdAt: "2026-09-22T16:00:00.000Z",
    sourceType: "report",
    sourceId: "REP-2026-004",
    deepLink: "/app/reports/REP-2026-004",
  },
  {
    id: "notif-002",
    userId: "user-1",
    category: "Report",
    title: "Laporan Sedang Discreening",
    message: "Laporan banjir Dayeuhkolot (REP-2026-001) sedang melalui automated screening.",
    status: "READ",
    createdAt: "2026-09-23T06:36:00.000Z",
    sourceType: "report",
    sourceId: "REP-2026-001",
    deepLink: "/app/reports/REP-2026-001",
  },
  {
    id: "notif-003",
    userId: "user-1",
    category: "Donation",
    title: "Laporan Penggunaan Dana Kampanye Tersedia",
    message: "Laporan transparansi penyaluran Rp 16.500.000 untuk Banjir Dayeuhkolot telah dipublikasikan.",
    status: "UNREAD",
    createdAt: "2026-09-23T08:15:00.000Z",
    sourceType: "donation",
    sourceId: "CAMP-DON-001",
    deepLink: "/app/donations/CAMP-DON-001",
  },
  {
    id: "notif-004",
    userId: "user-1",
    category: "Volunteer",
    title: "Pendaftaran Relawan Diterima",
    message: "Selamat! Pendaftaran relawan Anda untuk Dapur Umum Dayeuhkolot telah disetujui.",
    status: "UNREAD",
    createdAt: "2026-09-23T09:30:00.000Z",
    sourceType: "volunteer_application",
    sourceId: "APP-VOL-001",
    deepLink: "/app/volunteer/APP-VOL-001",
  },
  {
    id: "notif-005",
    userId: "user-1",
    category: "Assignment",
    title: "Penugasan Relawan Baru",
    message: "Anda telah ditugaskan di Posko Utama Dayeuhkolot mulai 24 September 2026.",
    status: "UNREAD",
    createdAt: "2026-09-23T10:00:00.000Z",
    sourceType: "volunteer_assignment",
    sourceId: "ASG-VOL-001",
    deepLink: "/app/volunteer/ASG-VOL-001",
  },
];

const initialDonationCampaigns: DonationCampaign[] = [
  {
    id: "CAMP-DON-001",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
    disasterType: "Banjir",
    category: "LOGISTIK & MEDIS",
    location: "Dayeuhkolot, Kab. Bandung, Jawa Barat",
    imageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    organizer: "NusaCare Peduli & BPBD Kab. Bandung",
    title: "Bantuan Tanggap Darurat Banjir Dayeuhkolot",
    description: "Informasi penggalangan dana resmi penyediaan paket sembako, makanan siap santap, selimut, dan obat-obatan bagi warga terdampak luapan Sungai Citarum.",
    targetAmount: 100000000,
    collectedAmount: 42500000,
    donorCount: 128,
    purpose: "Logistik pangan, sanitasi darurat, dan kebutuhan perlengkapan balita/lansia terdampak banjir.",
    beneficiaryDescription: "450 jiwa (120 KK) warga RW 05 dan RW 08 Desa Dayeuhkolot yang mengungsi.",
    startDate: "2026-09-23T08:00:00.000Z",
    endDate: "2026-10-23T23:59:59.000Z",
    status: "ACTIVE",
    transparencySummary: "Penyaluran diawasi langsung oleh BPBD Kab. Bandung dan relawan posko terpadu.",
    fundProgressSource: "Rekapitulasi Dana Terverifikasi BPBD & Posko Terpadu Dayeuhkolot",
    needsBreakdown: [
      { id: "need-1", item: "Paket Sembako & Makanan Siap Santap", quantity: "500 paket", estimatedCost: 50000000, status: "PARTIAL" },
      { id: "need-2", item: "Obat-obatan & Sanitasi Posko Medis", quantity: "250 paket", estimatedCost: 25000000, status: "PARTIAL" },
      { id: "need-3", item: "Selimut & Perlengkapan Balita/Lansia", quantity: "300 set", estimatedCost: 25000000, status: "NEEDED" },
    ],
    updates: [
      {
        id: "upd-camp-001-1",
        title: "Penyaluran Tahap 1: 500 Paket Sembako & Obat Kulit",
        content: "Sebanyak 500 paket sembako dan logistik medis darurat telah diterima di Posko Pengungsian RW 05 & RW 08 Dayeuhkolot.",
        authorName: "Budi Santoso (NusaCare Officer)",
        createdAt: "2026-09-23T16:00:00.000Z",
      },
    ],
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-23T08:00:00.000Z",
    updatedAt: "2026-09-23T16:00:00.000Z",
  },
  {
    id: "CAMP-DON-002",
    incidentId: "INC-2026-003",
    incidentTitle: "Gempa Bumi Cianjur",
    disasterType: "Gempa Bumi",
    category: "SHELTER & AIR BERSIH",
    location: "Desa Cibulakan, Cugenang, Kab. Cianjur",
    imageUrl: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
    organizer: "NusaCare Peduli & BPBD Kab. Cianjur",
    title: "Dana Rekonstruksi & Logistik Gempa Cianjur",
    description: "Informasi penghimpunan dan penyaluran bantuan darurat tenda serta air bersih untuk warga pengungsian gempa darat Cianjur.",
    targetAmount: 250000000,
    collectedAmount: 85000000,
    donorCount: 310,
    purpose: "Tenda darurat keluarga, sanitasi darurat, dan logistik dapur mandiri.",
    beneficiaryDescription: "650 pengungsi di posko darurat Desa Cibulakan.",
    startDate: "2026-09-21T10:00:00.000Z",
    endDate: "2026-10-31T23:59:59.000Z",
    status: "ACTIVE",
    transparencySummary: "Penyaluran dilaporkan berkala setiap hari Jumat.",
    fundProgressSource: "Catatan Rekap Posko Darurat Cianjur Terverifikasi",
    needsBreakdown: [
      { id: "need-c2-1", item: "Tenda Keluarga Tahan Cuaca", quantity: "45 unit", estimatedCost: 135000000, status: "NEEDED" },
      { id: "need-c2-2", item: "Instalasi Air Bersih & MCK Portabel", quantity: "6 titik", estimatedCost: 65000000, status: "NEEDED" },
      { id: "need-c2-3", item: "Logistik Dapur Mandiri Pengungsi", quantity: "14 hari", estimatedCost: 50000000, status: "NEEDED" },
    ],
    updates: [
      {
        id: "upd-camp-002-1",
        title: "Validasi Kebutuhan Tenda Darurat Desa Cibulakan",
        content: "Tim asesmen telah mencatat kebutuhan mendesak 45 tenda keluarga di titik pengungsian utama.",
        authorName: "Budi Santoso (NusaCare Officer)",
        createdAt: "2026-09-22T09:00:00.000Z",
      },
    ],
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-21T10:00:00.000Z",
    updatedAt: "2026-09-22T09:00:00.000Z",
  },
  {
    id: "CAMP-DON-003",
    incidentId: "INC-2026-005",
    incidentTitle: "Cuaca Ekstrim di jl. pembangunan",
    disasterType: "Cuaca Ekstrim",
    category: "REHABILITASI & LOGISTIK",
    location: "Jl. Pembangunan, Kab. Sanggau, Kalimantan Barat",
    imageUrl: "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=800&q=80",
    organizer: "NusaCare Wilayah Kalimantan Barat",
    title: "Bantuan Tanggap Darurat Cuaca Ekstrim Sanggau",
    description: "Informasi penggalangan dana tanggap darurat untuk perbaikan atap rumah warga dan bantuan logistik korban cuaca ekstrim di Sanggau, Kalimantan Barat.",
    targetAmount: 75000000,
    collectedAmount: 32000000,
    donorCount: 94,
    purpose: "Perbaikan darurat atap pemukiman warga, bantuan terpal seng, sembako, dan genset darurat.",
    beneficiaryDescription: "180 warga terdampak angin kencang di jl. pembangunan, GG.swadaya 2, Sanggau.",
    startDate: "2026-10-06T04:00:00.000Z",
    endDate: "2026-11-06T23:59:59.000Z",
    status: "ACTIVE",
    transparencySummary: "Penyaluran diawasi langsung oleh relawan posko tanggap bencana Sanggau.",
    fundProgressSource: "Rekap Laporan Posko Tanggap Bencana Sanggau",
    needsBreakdown: [
      { id: "need-c3-1", item: "Terpal & Seng Perbaikan Atap Darurat", quantity: "90 unit", estimatedCost: 45000000, status: "NEEDED" },
      { id: "need-c3-2", item: "Paket Sembako & Genset Posko", quantity: "180 paket", estimatedCost: 30000000, status: "NEEDED" },
    ],
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-10-06T04:00:00.000Z",
    updatedAt: "2026-10-06T04:00:00.000Z",
  },
  {
    id: "CAMP-DON-004",
    incidentId: "INC-2026-001",
    incidentTitle: "Gempa Bumi M 5.2 Pasirwangi Garut",
    disasterType: "Gempa Bumi",
    category: "REHABILITASI & LOGISTIK",
    location: "Pasirwangi, Kab. Garut, Jawa Barat",
    imageUrl: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
    organizer: "NusaCare Peduli & BPBD Kab. Garut",
    title: "Dana Tanggap Darurat Gempa Pasirwangi Garut",
    description: "Informasi penggalangan dana bantuan tanggap darurat rehabilitasi bangunan rusak dan logistik pengungsian bagi warga terdampak gempa bumi di Pasirwangi Garut.",
    targetAmount: 120000000,
    collectedAmount: 54000000,
    donorCount: 165,
    purpose: "Bantuan material semen/genteng, tenda keluarga, sanitasi, dan sembako dapur umum.",
    beneficiaryDescription: "340 jiwa warga Desa Pasirwangi dan sekitarnya.",
    startDate: "2026-09-20T09:00:00.000Z",
    endDate: "2026-10-30T23:59:59.000Z",
    status: "ACTIVE",
    transparencySummary: "Penyaluran dikoordinasikan bersama BPBD Kabupaten Garut.",
    fundProgressSource: "Rekap Resmi BPBD Kab. Garut & Posko Pasirwangi",
    needsBreakdown: [
      { id: "need-c4-1", item: "Material Perbaikan Rumah Warga (Semen & Genteng)", quantity: "60 rumah", estimatedCost: 80000000, status: "NEEDED" },
      { id: "need-c4-2", item: "Kebutuhan Dapur Umum & Tenda", quantity: "120 KK", estimatedCost: 40000000, status: "NEEDED" },
    ],
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-20T09:00:00.000Z",
    updatedAt: "2026-09-20T09:00:00.000Z",
  },
  {
    id: "CAMP-DON-005",
    incidentId: "INC-2026-004",
    incidentTitle: "Banjir di Jl. Terusan Bojongsoang",
    disasterType: "Banjir",
    category: "EVAKUASI & LOGISTIK",
    location: "Bojongsoang, Kab. Bandung, Jawa Barat",
    imageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    organizer: "NusaCare Peduli & Posko Bojongsoang",
    title: "Bantuan Logistik Banjir Bojongsoang Dayeuhkolot",
    description: "Informasi penggalangan dana bantuan darurat sembako, air bersih, dan perahu karet evakuasi banjir luapan Sungai Cipalebuh.",
    targetAmount: 150000000,
    collectedAmount: 68500000,
    donorCount: 220,
    purpose: "Logistik pangan, pakaian darurat, selimut, air bersih, dan obat-obatan warga terdampak banjir.",
    beneficiaryDescription: "1.450 jiwa warga di 4 desa terdampak luapan Sungai Cipalebuh Pameungpeuk.",
    startDate: "2026-09-18T20:00:00.000Z",
    endDate: "2026-10-31T23:59:59.000Z",
    status: "ACTIVE",
    transparencySummary: "Penyaluran dilaporkan secara berkala bersama posko utama Pameungpeuk.",
    fundProgressSource: "Laporan Terhimpun Posko Utama Bojongsoang",
    needsBreakdown: [
      { id: "need-c5-1", item: "Paket Pangan & Air Bersih", quantity: "700 paket", estimatedCost: 85000000, status: "NEEDED" },
      { id: "need-c5-2", item: "Operasional Perahu Karet & Evakuasi", quantity: "4 unit", estimatedCost: 65000000, status: "NEEDED" },
    ],
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-18T20:00:00.000Z",
    updatedAt: "2026-09-18T20:00:00.000Z",
  },
];

const initialDonationTransactions: DonationTransaction[] = [
  {
    id: "trx-001",
    reference: "NC-DON-20260923-0001",
    campaignId: "CAMP-DON-001",
    campaignTitle: "Bantuan Tanggap Darurat Banjir Dayeuhkolot",
    incidentId: "INC-2026-001",
    donorId: "user-1",
    donorName: "Sabrina Azzahra",
    donorEmail: "user@nusacare.id",
    donorPhone: "081234567890",
    isAnonymous: false,
    amount: 500000,
    paymentMethod: "QRIS",
    status: "PAID",
    prayerNotes: "Semoga saudara kita di Dayeuhkolot segera pulih dan tabah.",
    paidAt: "2026-09-23T08:15:00.000Z",
    createdAt: "2026-09-23T08:10:00.000Z",
    updatedAt: "2026-09-23T08:15:00.000Z",
  },
  {
    id: "trx-002",
    reference: "NC-DON-20260923-0002",
    campaignId: "CAMP-DON-001",
    campaignTitle: "Bantuan Tanggap Darurat Banjir Dayeuhkolot",
    incidentId: "INC-2026-001",
    donorId: "user-1",
    donorName: "Sabrina Azzahra",
    donorEmail: "user@nusacare.id",
    isAnonymous: true,
    amount: 250000,
    paymentMethod: "BCA_VA",
    paymentDetails: { vaNumber: "8001230812345678", expiryTime: "2026-09-25T09:00:00.000Z" },
    status: "PENDING",
    createdAt: "2026-09-23T09:00:00.000Z",
    updatedAt: "2026-09-23T09:00:00.000Z",
  },
  {
    id: "trx-003",
    reference: "NC-DON-20260923-0003",
    campaignId: "CAMP-DON-001",
    campaignTitle: "Bantuan Tanggap Darurat Banjir Dayeuhkolot",
    incidentId: "INC-2026-001",
    donorId: "user-1",
    donorName: "Sabrina Azzahra",
    donorEmail: "user@nusacare.id",
    isAnonymous: false,
    amount: 100000,
    paymentMethod: "QRIS",
    status: "FAILED",
    createdAt: "2026-09-23T07:45:00.000Z",
    updatedAt: "2026-09-23T07:50:00.000Z",
  },
];

const initialFundAllocations: FundAllocation[] = [
  {
    id: "alloc-001",
    campaignId: "CAMP-DON-001",
    incidentId: "INC-2026-001",
    category: "Pangan & Air",
    allocatedAmount: 20000000,
    description: "Alokasi bahan pangan mentah dan air galon siap minum untuk posko 1 dan posko 2.",
    allocatedBy: { id: "off-01", name: "Budi Santoso" },
    allocatedAt: "2026-09-23T10:00:00.000Z",
  },
  {
    id: "alloc-002",
    campaignId: "CAMP-DON-001",
    incidentId: "INC-2026-001",
    category: "Medis & Sanitasi",
    allocatedAmount: 10000000,
    description: "Alokasi pembelian obat kulit, diare, salep, dan vitamin anak di Puskesmas Dayeuhkolot.",
    allocatedBy: { id: "off-01", name: "Budi Santoso" },
    allocatedAt: "2026-09-23T11:00:00.000Z",
  },
];

const initialFundUsages: FundUsage[] = [
  {
    id: "use-001",
    campaignId: "CAMP-DON-001",
    incidentId: "INC-2026-001",
    allocationId: "alloc-001",
    category: "Pangan & Air",
    amount: 12500000,
    description: "Pembelian 500 paket sembako posko pengungsian Dayeuhkolot dari grosir lokal.",
    transactionDate: "2026-09-23T13:30:00.000Z",
    responsibleOfficer: { id: "off-01", name: "Budi Santoso" },
    receiptUrl: "/receipts/sembako_posko_dayeuhkolot.pdf",
    createdAt: "2026-09-23T14:00:00.000Z",
  },
  {
    id: "use-002",
    campaignId: "CAMP-DON-001",
    incidentId: "INC-2026-001",
    allocationId: "alloc-002",
    category: "Medis & Sanitasi",
    amount: 4000000,
    description: "Pengadaan obat topikal kulit dan perban posko medis darurat.",
    transactionDate: "2026-09-23T15:00:00.000Z",
    responsibleOfficer: { id: "off-01", name: "Budi Santoso" },
    receiptUrl: "/receipts/medis_puskesmas_dayeuhkolot.pdf",
    createdAt: "2026-09-23T15:30:00.000Z",
  },
];

const initialVolunteerCampaigns: VolunteerCampaign[] = [
  {
    id: "CAMP-VOL-001",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
    disasterType: "Banjir",
    location: "Dayeuhkolot, Kab. Bandung, Jawa Barat",
    imageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    title: "Relawan Penanganan Banjir Dayeuhkolot",
    description: "Kegiatan pemantauan dan mobilisasi relawan terlatih untuk dapur umum, evakuasi perahu karet, dan pemulihan fasilitas umum di Dayeuhkolot.",
    status: "ACTIVE",
    activityResultSummary: "1.200 porsi makanan siap santap dan 35 warga rentan telah dievakuasi ke Posko Kantor Desa.",
    documentationUrls: [
      "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
    ],
    opportunities: [
      {
        id: "OPP-001",
        campaignId: "CAMP-VOL-001",
        incidentId: "INC-2026-001",
        incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
        taskTitle: "Dapur Umum & Distribusi Makanan",
        taskCategory: "Dapur Umum",
        description: "Membantu memasak, membungkus nasi, dan mendistribusikan ransum ke tenda-tenda pengungsian.",
        requiredSkills: ["Memasak", "Manajemen Logistik Makanan", "Ketahanan Fisik"],
        quantityNeeded: 15,
        quantityApplied: 8,
        quantityApproved: 5,
        scheduleStartDate: "2026-09-24T07:00:00.000Z",
        scheduleEndDate: "2026-09-30T18:00:00.000Z",
        location: "Posko Pengungsian Kantor Desa Dayeuhkolot",
        instructions: "Bawa pakaian ganti, celemek, dan sepatu bot anti-air.",
        safetyGuidelines: "Wajib menggunakan masker, sarung tangan higienis, dan menjaga protokol sanitasi.",
        status: "OPEN",
        createdAt: "2026-09-23T08:30:00.000Z",
      },
      {
        id: "OPP-002",
        campaignId: "CAMP-VOL-001",
        incidentId: "INC-2026-001",
        incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
        taskTitle: "Evakuasi & Pertolongan Pertama",
        taskCategory: "Medis & P3K",
        description: "Membantu evakuasi warga rentan lansia/anak dan penanganan pertolongan pertama di perahu karet.",
        requiredSkills: ["P3K", "Bisa Berenang", "Water Rescue"],
        quantityNeeded: 10,
        quantityApplied: 6,
        quantityApproved: 4,
        scheduleStartDate: "2026-09-24T06:00:00.000Z",
        scheduleEndDate: "2026-09-28T18:00:00.000Z",
        location: "Dermaga Evakuasi Jembatan Dayeuhkolot",
        instructions: "Bawa pelampung pribadi jika ada, pakaian selam/anti-air.",
        safetyGuidelines: "Selalu berpasangan (buddy system) dan patuhi arahan komandan SAR BPBD.",
        status: "OPEN",
        createdAt: "2026-09-23T08:30:00.000Z",
      },
      {
        id: "OPP-003",
        campaignId: "CAMP-VOL-001",
        incidentId: "INC-2026-001",
        incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
        taskTitle: "Pembersihan Fasilitas Umum Pasca Banjir",
        taskCategory: "Distribusi Logistik",
        description: "Pembersihan lumpur di gedung SD Dayeuhkolot 01 dan Puskesmas Pembantu.",
        requiredSkills: ["Ketahanan Fisik", "Kerja Tim"],
        quantityNeeded: 20,
        quantityApplied: 12,
        quantityApproved: 8,
        scheduleStartDate: "2026-09-25T08:00:00.000Z",
        scheduleEndDate: "2026-10-02T16:00:00.000Z",
        location: "SD Dayeuhkolot 01 & Puskesmas Pembantu",
        instructions: "Bawa sekop atau sapu lidi jika ada.",
        safetyGuidelines: "Gunakan sepatu boots karet tebal untuk mencegah luka dari benda tajam.",
        status: "OPEN",
        createdAt: "2026-09-23T08:30:00.000Z",
      },
    ],
    totalNeeded: 45,
    totalApplied: 26,
    totalApproved: 17,
    startDate: "2026-09-24T06:00:00.000Z",
    endDate: "2026-10-05T20:00:00.000Z",
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-23T08:30:00.000Z",
    updatedAt: "2026-09-23T08:30:00.000Z",
  },
  {
    id: "CAMP-VOL-002",
    incidentId: "INC-2026-002",
    incidentTitle: "Tanah Longsor Cisolok",
    disasterType: "Tanah Longsor",
    location: "Cisolok, Kab. Sukabumi, Jawa Barat",
    imageUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
    title: "Relawan Penanganan Longsor Cisolok",
    description: "Kegiatan distribusi logistik dan pendampingan warga terdampak tanah longsor di wilayah perbukitan Cisolok.",
    status: "ACTIVE",
    activityResultSummary: "3 kloter logistik sembako dan obat-obatan telah menembus 2 dusun terisolir.",
    opportunities: [
      {
        id: "OPP-004",
        campaignId: "CAMP-VOL-002",
        incidentId: "INC-2026-002",
        incidentTitle: "Tanah Longsor Cisolok",
        taskTitle: "Distribusi Logistik Perbukitan",
        taskCategory: "Distribusi Logistik",
        description: "Membawa ransum dan obat ke dusun terisolir via jalan setapak motor trail atau jalan kaki.",
        requiredSkills: ["Navigasi Darat", "Fisik Tangguh", "Bisa Mengendarai Motor Trail"],
        quantityNeeded: 12,
        quantityApplied: 4,
        quantityApproved: 3,
        scheduleStartDate: "2026-09-24T08:00:00.000Z",
        scheduleEndDate: "2026-09-30T17:00:00.000Z",
        location: "Posko Darurat Cisolok Sukabumi",
        instructions: "Bawa ransel waterproof dan sepatu tracking.",
        safetyGuidelines: "Waspadai tanah gembur dan cuaca hujan lebat.",
        status: "OPEN",
        createdAt: "2026-09-23T09:00:00.000Z",
      },
    ],
    totalNeeded: 12,
    totalApplied: 4,
    totalApproved: 3,
    startDate: "2026-09-24T08:00:00.000Z",
    endDate: "2026-09-30T20:00:00.000Z",
    createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
    createdAt: "2026-09-23T09:00:00.000Z",
    updatedAt: "2026-09-23T09:00:00.000Z",
  },
];

const initialVolunteerApplications: VolunteerApplication[] = [
  {
    id: "APP-VOL-001",
    userId: "user-1",
    userName: "Sabrina Azzahra",
    userEmail: "user@nusacare.id",
    userPhone: "081234567890",
    opportunityId: "OPP-001",
    opportunityTitle: "Dapur Umum & Distribusi Makanan",
    campaignId: "CAMP-VOL-001",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
    profileSnapshot: {
      skills: ["Memasak", "Manajemen Logistik Makanan", "Kerja Tim"],
      experience: "Berpengalaman 2 tahun relawan PMI posko bencana banjir tahun 2024.",
      availability: "Hari kerja sore dan akhir pekan penuh",
      preferredTasks: ["Dapur Umum", "Distribusi Logistik"],
    },
    motivation: "Ingin berkontribusi nyata membantu saudara-saudara kita yang kehilangan tempat berteduh di Dayeuhkolot.",
    status: "APPROVED",
    reviewedBy: { id: "off-01", name: "Budi Santoso" },
    reviewNotes: "Profil dan pengalaman sangat cocok untuk tim dapur umum.",
    reviewedAt: "2026-09-23T09:30:00.000Z",
    submittedAt: "2026-09-23T09:00:00.000Z",
  },
];

const initialVolunteerAssignments: VolunteerAssignment[] = [
  {
    id: "ASG-VOL-001",
    applicationId: "APP-VOL-001",
    opportunityId: "OPP-001",
    campaignId: "CAMP-VOL-001",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
    volunteerId: "user-1",
    volunteerName: "Sabrina Azzahra",
    volunteerPhone: "081234567890",
    taskTitle: "Dapur Umum & Distribusi Makanan",
    location: "Posko Pengungsian Kantor Desa Dayeuhkolot",
    startDate: "2026-09-24T07:00:00.000Z",
    endDate: "2026-09-30T18:00:00.000Z",
    coordinator: { id: "off-01", name: "Budi Santoso", phone: "081122334455" },
    teamName: "Tim Dapur Umum Alpha",
    safetyInstructions: "Gunakan masker, sarung tangan, dan sepatu tahan air. Lapor ke koordinator saat tiba.",
    status: "ASSIGNED",
    assignedBy: { id: "off-01", name: "Budi Santoso" },
    assignedAt: "2026-09-23T10:00:00.000Z",
  },
];

const initialAidRequests: AidRequest[] = [
  {
    id: "AID-2026-001",
    incidentId: "INC-2026-001",
    requesterId: "user-1",
    requesterName: "Sabrina Azzahra",
    requesterRole: "User",
    category: "Air Bersih & Minum",
    quantity: 50,
    unit: "Liter",
    location: "Posko Pengungsian RW 07, Baleendah, Bandung",
    urgency: "HIGH",
    description: "Kebutuhan air minum higienis mendesak untuk warga dan balita pengungsi terdampak luapan Citarum.",
    status: "VERIFIED",
    submittedAt: "2026-09-24T08:00:00.000Z",
    reviewedAt: "2026-09-24T08:30:00.000Z",
    verifiedAt: "2026-09-24T08:45:00.000Z",
  },
  {
    id: "AID-2026-002",
    incidentId: "INC-2026-001",
    requesterId: "user-1",
    requesterName: "Sabrina Azzahra",
    requesterRole: "User",
    category: "Tenda & Terpal",
    quantity: 10,
    unit: "Unit",
    location: "Posko Darurat Lapangan RW 03, Dayeuhkolot",
    urgency: "MEDIUM",
    description: "Tenda keluarga untuk penampungan sementara warga yang rumahnya terendam lebih dari 1 meter.",
    status: "SUBMITTED",
    submittedAt: "2026-09-24T09:15:00.000Z",
  },
];

const initialAidTracking: AidTrackingEvent[] = [
  {
    id: "TRK-001",
    aidRequestId: "AID-2026-001",
    incidentId: "INC-2026-001",
    eventLabel: "Permohonan Disetujui & Masuk Perencanaan",
    status: "PLANNED",
    timestamp: "2026-09-24T08:50:00.000Z",
    actor: "Officer Budi Santoso",
    location: "Posko Induk Baleendah",
    note: "Kebutuhan 50 Liter air bersih disetujui untuk dipenuhi dari Gudang Logistik Dayeuhkolot.",
  },
  {
    id: "TRK-002",
    aidRequestId: "AID-2026-001",
    incidentId: "INC-2026-001",
    eventLabel: "Pengemasan di Gudang Logistik",
    status: "PREPARING",
    timestamp: "2026-09-24T09:20:00.000Z",
    actor: "Tim Logistik NusaCare",
    location: "Gudang Logistik Dayeuhkolot",
    note: "Paket galon air dan jeriken higienis telah dikemas dan siap diantar.",
  },
];

const initialOfficialUpdates: OfficialIncidentUpdate[] = [
  {
    id: "UPD-2026-001",
    incidentId: "INC-2026-001",
    title: "Update Operasional Posko Baleendah: 300 Paket Makanan Siap Saji Didistribusikan",
    content: "Tim gabungan posko tanggap darurat NusaCare bersama BPBD Jawa Barat telah mengoperasikan dapur umum dan menyalurkan 300 paket makanan siap saji serta air bersih kepada warga terdampak di 3 titik posko pengungsian Baleendah. Pemantauan debit sungai dilakukan berkala.",
    mediaUrl: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800&auto=format&fit=crop",
    status: "PUBLISHED",
    authorId: "off-01",
    authorName: "Budi Santoso",
    authorRole: "Koordinator Lapangan NusaCare",
    createdAt: "2026-09-24T09:00:00.000Z",
    publishedAt: "2026-09-24T09:15:00.000Z",
    history: [
      {
        timestamp: "2026-09-24T09:15:00.000Z",
        action: "Dipublikasikan resmi",
        actorName: "Budi Santoso",
        actorRole: "Koordinator Lapangan NusaCare",
      },
    ],
  },
];

const initialEmergencyAlerts: EmergencyAlert[] = [
  {
    id: "ALT-2026-001",
    incidentId: "INC-2026-001",
    incidentTitle: "Peringatan Dini Resmi BMKG",
    title: "PERINGATAN DARURAT: Sinkronisasi Peringatan Dini Resmi BMKG",
    message:
      "Sistem sedang menyinkronkan informasi cuaca ekstrem dan gempa bumi terkini langsung dari kanal resmi BMKG. Tetap ikuti arahan keselamatan petugas BPBD setempat.",
    targetArea: "Seluruh Wilayah Indonesia (Feed Resmi BMKG)",
    urgency: "HIGH",
    status: "SENT",
    alertLevel: "WASPADA",
    actionLabel: "Instruksi Evakuasi",
    actionUrl: "/app/evacuation",
    authorId: "bmkg-official",
    authorName: "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)",
    isBmkg: true,
    source: "BMKG",
    validPeriod: "Menunggu sinkronisasi pembaruan BMKG terbaru",
    sourceUrl: "https://www.bmkg.go.id",
    createdAt: "2026-01-01T00:00:00.000Z",
    sentAt: "2026-01-01T00:00:00.000Z",
    seenCount: 0,
    seenBy: [],
  },
];

const initialForumPosts: ForumPost[] = [
  {
    id: "POST-2026-001",
    authorId: "user-1",
    authorName: "Sabrina Azzahra",
    authorRole: "user",
    title: "Panduan Kesiapsiagaan Menghadapi Puncak Musim Hujan di Jawa Barat",
    content: "Halo rekan-rekan warga, BMKG memprediksi curah hujan ekstrem dalam sepekan ke depan. Mari pastikan tas siaga bencana (dokumen penting, obat P3K, senter, powerbank) telah siap di dekat pintu keluar. Selalu pantau kanal peringatan resmi NusaCare!",
    category: "KESIAPSIAGAAN",
    commentsCount: 2,
    upvotesCount: 18,
    status: "PUBLISHED",
    createdAt: "2026-09-23T10:00:00.000Z",
    updatedAt: "2026-09-23T10:00:00.000Z",
  },
  {
    id: "POST-2026-002",
    authorId: "user-2",
    authorName: "Ahmad Rizky",
    authorRole: "user",
    title: "Kondisi Akses Jalan Masuk Menuju Posko Desa Sukamaju Pasca Banjir",
    content: "Apakah ada relawan atau rekan yang baru saja melintasi jembatan penghubung Dayeuhkolot - Sukamaju? Motor roda dua apakah sudah bisa melintas dengan aman atau masih tertutup lumpur tebal?",
    category: "LAPORAN_WARGA",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
    commentsCount: 2,
    upvotesCount: 9,
    status: "PUBLISHED",
    createdAt: "2026-09-24T08:15:00.000Z",
    updatedAt: "2026-09-24T08:15:00.000Z",
  },
  {
    id: "POST-2026-003",
    authorId: "user-3",
    authorName: "Siti Rahma",
    authorRole: "user",
    title: "Penyaluran Makanan Siap Saji dan Kebutuhan Bayi di Balai Desa",
    content: "Dapur umum mandiri warga di Balai RW 04 saat ini membutuhkan tambahan beras, minyak goreng, dan popok bayi ukuran M dan L untuk sekitar 45 balita yang mengungsi.",
    category: "DISKUSI_UMUM",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Citarum Dayeuhkolot",
    commentsCount: 1,
    upvotesCount: 12,
    status: "PUBLISHED",
    createdAt: "2026-09-24T09:30:00.000Z",
    updatedAt: "2026-09-24T09:30:00.000Z",
  },
  {
    id: "POST-2026-004",
    authorId: "user-4",
    authorName: "Dr. Hendra Gunawan",
    authorRole: "user",
    title: "Tips Menjaga Kualitas Air Bersih dan Mencegah Penyakit Kulit Pasca Banjir",
    content: "Bagi warga yang kembali membersihkan rumah dari lumpur, pastikan selalu menggunakan sepatu bot karet dan sarung tangan. Rebus air minum hingga mendidih minimal 3 menit untuk mematikan bakteri E. coli.",
    category: "EDUKASI",
    commentsCount: 0,
    upvotesCount: 24,
    status: "PUBLISHED",
    createdAt: "2026-09-24T11:00:00.000Z",
    updatedAt: "2026-09-24T11:00:00.000Z",
  },
  {
    id: "POST-2026-005",
    authorId: "user-99",
    authorName: "Anonim123",
    authorRole: "user",
    title: "Donasi Kilat Transfer Langsung ke Rekening Pribadi Tanpa Verifikasi",
    content: "Kirimkan sumbangan dana langsung ke rekening bank BCA 123456789 an pribadi sekarang juga untuk bantuan darurat bencana.",
    category: "DISKUSI_UMUM",
    commentsCount: 0,
    upvotesCount: 0,
    status: "HIDDEN",
    createdAt: "2026-09-24T12:00:00.000Z",
    updatedAt: "2026-09-24T12:10:00.000Z",
  },
];

const initialForumComments: ForumComment[] = [
  {
    id: "COMM-2026-001",
    postId: "POST-2026-001",
    authorId: "user-2",
    authorName: "Ahmad Rizky",
    authorRole: "user",
    content: "Sangat bermanfaat informasinya. Di daerah kami listrik sering padam saat hujan lebat, jadi lilin dan senter sangat penting.",
    status: "PUBLISHED",
    createdAt: "2026-09-23T11:20:00.000Z",
  },
  {
    id: "COMM-2026-002",
    postId: "POST-2026-001",
    authorId: "user-3",
    authorName: "Siti Rahma",
    authorRole: "user",
    content: "Terima kasih reminder-nya min! Dokumen akta dan ijazah sudah dimasukkan ke map plastik kedap air.",
    status: "PUBLISHED",
    createdAt: "2026-09-23T12:05:00.000Z",
  },
  {
    id: "COMM-2026-003",
    postId: "POST-2026-002",
    authorId: "off-01",
    authorName: "Budi Santoso",
    authorRole: "officer",
    content: "Informasi lapangan: Alat berat BPBD dan relawan sedang membersihkan endapan lumpur di jembatan. Roda dua diperkirakan baru bisa melintas sore nanti sekitar pukul 16.00 WIB.",
    status: "PUBLISHED",
    createdAt: "2026-09-24T08:45:00.000Z",
  },
  {
    id: "COMM-2026-004",
    postId: "POST-2026-002",
    authorId: "user-4",
    authorName: "Dr. Hendra Gunawan",
    authorRole: "user",
    content: "Jalur alternatif via perbukitan Bojongsoang masih bisa dilalui mobil logistik pick-up, namun kondisi jalan sempit dan licin.",
    status: "PUBLISHED",
    createdAt: "2026-09-24T09:10:00.000Z",
  },
  {
    id: "COMM-2026-005",
    postId: "POST-2026-003",
    authorId: "user-1",
    authorName: "Sabrina Azzahra",
    authorRole: "user",
    content: "Kami sudah meneruskan permohonan logistik balita ini ke posko logistik utama NusaCare di Baleendah.",
    status: "PUBLISHED",
    createdAt: "2026-09-24T10:15:00.000Z",
  },
  {
    id: "COMM-2026-006",
    postId: "POST-2026-002",
    authorId: "user-spammer",
    authorName: "PinjolCepat99",
    authorRole: "user",
    content: "Butuh dana darurat tanpa jaminan bunga rendah hubungi WA 0812999888 proses 5 menit cair!",
    status: "HIDDEN",
    createdAt: "2026-09-24T09:30:00.000Z",
  },
];

const initialForumReports: ForumReport[] = [
  {
    id: "FRP-2026-001",
    targetType: "POST",
    targetId: "POST-2026-005",
    postId: "POST-2026-005",
    reportedContent: "Donasi Kilat Transfer Langsung ke Rekening Pribadi Tanpa Verifikasi...",
    targetAuthorName: "Anonim123",
    reporterId: "user-1",
    reporterName: "Sabrina Azzahra",
    reason: "MISINFORMATION",
    reasonDetail: "Mengarahkan donasi bencana ke rekening bank pribadi tanpa akuntabilitas",
    status: "HIDDEN",
    moderatorId: "off-01",
    moderatorName: "Budi Santoso",
    moderatedAt: "2026-09-24T12:10:00.000Z",
    moderationNote: "Konten disembunyikan karena indikasi potensi penipuan donasi ilegal.",
    createdAt: "2026-09-24T12:05:00.000Z",
  },
  {
    id: "FRP-2026-002",
    targetType: "COMMENT",
    targetId: "COMM-2026-006",
    postId: "POST-2026-002",
    reportedContent: "Butuh dana darurat tanpa jaminan bunga rendah hubungi WA 0812999888 proses 5 menit cair!",
    targetAuthorName: "PinjolCepat99",
    reporterId: "user-2",
    reporterName: "Ahmad Rizky",
    reason: "SPAM",
    reasonDetail: "Iklan spam pinjaman ilegal di kolom diskusi bencana",
    status: "PENDING_REVIEW",
    createdAt: "2026-09-24T09:35:00.000Z",
  },
  {
    id: "FRP-2026-003",
    targetType: "POST",
    targetId: "POST-2026-002",
    postId: "POST-2026-002",
    reportedContent: "Kondisi Akses Jalan Masuk Menuju Posko Desa Sukamaju Pasca Banjir",
    targetAuthorName: "Ahmad Rizky",
    reporterId: "user-99",
    reporterName: "Warga Penasaran",
    reason: "OTHER",
    reasonDetail: "Apakah jalan sudah dibuka sepenuhnya?",
    status: "KEPT",
    moderatorId: "off-01",
    moderatorName: "Budi Santoso",
    moderatedAt: "2026-09-24T09:00:00.000Z",
    moderationNote: "Konten adalah pertanyaan informasi lapangan yang sah dari warga, bukan pelanggaran komunitas.",
    createdAt: "2026-09-24T08:30:00.000Z",
  },
];

const initialModerationAuditLogs: ModerationAuditLog[] = [
  {
    id: "MOD-AUD-001",
    reportId: "FRP-2026-001",
    targetType: "POST",
    targetId: "POST-2026-005",
    moderatorId: "off-01",
    moderatorName: "Budi Santoso",
    action: "HIDE",
    reason: "Indikasi penipuan penggalangan dana ilegal",
    timestamp: "2026-09-24T12:10:00.000Z",
    previousStatus: "PENDING_REVIEW",
    newStatus: "HIDDEN",
  },
  {
    id: "MOD-AUD-002",
    reportId: "FRP-2026-003",
    targetType: "POST",
    targetId: "POST-2026-002",
    moderatorId: "off-01",
    moderatorName: "Budi Santoso",
    action: "KEEP",
    reason: "Pertanyaan lapangan sah",
    timestamp: "2026-09-24T09:00:00.000Z",
    previousStatus: "PENDING_REVIEW",
    newStatus: "KEPT",
  },
];

const initialPartners: PartnerOrganization[] = [
  {
    id: "partner-1",
    name: "PMI Kota Bandung",
    type: "NGO",
    registrationNumber: "PMI-BDG-2024",
    contactPerson: "Dr. Bambang Sutrisno",
    email: "pmi.bandung@nusacare.id",
    phone: "081234560001",
    address: "Jl. Aceh No. 79, Kota Bandung",
    province: "Jawa Barat",
    regency: "Kota Bandung",
    status: "ACTIVE",
    verifiedAt: "2026-08-15T10:00:00.000Z",
    verifiedBy: "Super Admin NusaCare",
    verificationNotes: "Organisasi kemanusiaan terdaftar resmi dan terverifikasi di wilayah Jawa Barat.",
    documents: [
      {
        id: "doc-pmi-1",
        name: "SK_Kemenkumham_PMI.pdf",
        type: "LEGAL_SK",
        url: "/docs/pmi_sk.pdf",
        uploadedAt: "2026-08-10T09:00:00.000Z",
      },
    ],
    permissions: [
      "partner.verification",
      "partner.assessment",
      "partner.distribution",
      "partner.volunteer",
      "partner.update",
      "partner.aid_fulfillment",
    ],
    scopes: [
      { type: "regency", name: "Kabupaten Bandung" },
      { type: "province", name: "Jawa Barat" },
      { type: "incident", id: "INC-2026-001", name: "Banjir Luapan Sungai Citarum Dayeuhkolot" },
    ],
    activeAssignmentsCount: 2,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-09-23T10:00:00.000Z",
  },
  {
    id: "partner-2",
    name: "Relawan Siaga Bencana Indonesia (RSBI)",
    type: "NGO",
    registrationNumber: "RSBI-JKT-2025",
    contactPerson: "Ahmad Maulana",
    email: "rsbi@nusacare.id",
    phone: "081234560002",
    address: "Jl. Tebet Barat Raya No. 12, Jakarta Selatan",
    province: "DKI Jakarta",
    regency: "Kota Jakarta Selatan",
    status: "PENDING_VERIFICATION",
    documents: [
      {
        id: "doc-rsbi-1",
        name: "Akta_Pendirian_RSBI.pdf",
        type: "LEGAL_AKTA",
        url: "/docs/rsbi_akta.pdf",
        uploadedAt: "2026-09-22T14:30:00.000Z",
      },
    ],
    permissions: ["partner.volunteer", "partner.update"],
    scopes: [{ type: "province", name: "Jawa Barat" }],
    activeAssignmentsCount: 0,
    createdAt: "2026-09-22T14:00:00.000Z",
    updatedAt: "2026-09-22T14:00:00.000Z",
  },
  {
    id: "partner-3",
    name: "Yayasan Medis Tanggap Bencana",
    type: "MEDICAL",
    registrationNumber: "YMTB-ID-2023",
    contactPerson: "dr. Nurul Hidayah",
    email: "medis@nusacare.id",
    phone: "081234560003",
    address: "Jl. Diponegoro No. 45, Jakarta Pusat",
    province: "DKI Jakarta",
    status: "ACTIVE",
    verifiedAt: "2026-07-20T11:00:00.000Z",
    verifiedBy: "Super Admin NusaCare",
    verificationNotes: "Memiliki akreditasi tim respon medis darurat bencana tipe II.",
    documents: [
      {
        id: "doc-ymtb-1",
        name: "Sertifikasi_Medis_Darurat.pdf",
        type: "CERTIFICATION",
        url: "/docs/ymtb_cert.pdf",
        uploadedAt: "2026-07-15T08:00:00.000Z",
      },
    ],
    permissions: ["partner.assessment", "partner.distribution", "partner.aid_fulfillment"],
    scopes: [{ type: "national", name: "Indonesia" }],
    activeAssignmentsCount: 1,
    createdAt: "2026-07-01T09:00:00.000Z",
    updatedAt: "2026-09-21T14:00:00.000Z",
  },
  {
    id: "partner-4",
    name: "Logistik Nusantara Peduli",
    type: "LOGISTICS",
    registrationNumber: "LNP-2022",
    contactPerson: "Budi Santoso",
    email: "logistik@nusacare.id",
    phone: "081234560004",
    address: "Kawasan Industri MM2100, Cikarang Barat",
    province: "Jawa Barat",
    regency: "Kabupaten Bekasi",
    status: "SUSPENDED",
    verifiedAt: "2026-06-10T10:00:00.000Z",
    verifiedBy: "Super Admin NusaCare",
    verificationNotes: "Ditangguhkan sementara untuk audit kepatuhan protokol armada darurat.",
    documents: [],
    permissions: ["partner.distribution"],
    scopes: [{ type: "province", name: "Jawa Barat" }],
    activeAssignmentsCount: 0,
    createdAt: "2026-05-10T08:00:00.000Z",
    updatedAt: "2026-09-18T16:00:00.000Z",
  },
];

const initialPartnerAssignments: PartnerAssignment[] = [
  {
    id: "PAS-2026-001",
    partnerId: "partner-1",
    partnerName: "PMI Kota Bandung",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Sungai Citarum Dayeuhkolot",
    taskType: "VERIFICATION",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    status: "IN_PROGRESS",
    assignedAt: "2026-09-23T08:00:00.000Z",
    dueAt: "2026-09-24T18:00:00.000Z",
    notes: "Lakukan verifikasi ketinggian genangan air dan kesiapan tanggul Dayeuhkolot RW 05.",
  },
  {
    id: "PAS-2026-002",
    partnerId: "partner-1",
    partnerName: "PMI Kota Bandung",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Sungai Citarum Dayeuhkolot",
    taskType: "DISTRIBUTION",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    status: "ASSIGNED",
    assignedAt: "2026-09-23T10:00:00.000Z",
    dueAt: "2026-09-25T12:00:00.000Z",
    notes: "Koordinasi penyaluran 200 paket hygiene kit dan selimut.",
  },
  {
    id: "PAS-2026-003",
    partnerId: "partner-3",
    partnerName: "Yayasan Medis Tanggap Bencana",
    incidentId: "INC-2026-002",
    incidentTitle: "Gempa Bumi Tektonik M5.6 Cianjur",
    taskType: "ASSESSMENT",
    scope: { type: "regency", name: "Kabupaten Cianjur" },
    status: "COMPLETED",
    assignedAt: "2026-09-20T09:00:00.000Z",
    completedAt: "2026-09-21T14:00:00.000Z",
    notes: "Asesmen kesiapan IGD darurat Puskesmas Cugenang.",
  },
];

const initialFieldTasks: FieldTask[] = [
  {
    id: "FT-2026-001",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Sungai Citarum Dayeuhkolot",
    taskType: "VERIFICATION",
    title: "Verifikasi Titik Tanggul Kritis RW 05",
    description: "Periksa kondisi tanggul dan ketinggian genangan air di RT 02/RW 05 Dayeuhkolot.",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    assignedActorType: "PARTNER",
    assignedToId: "partner-1",
    assignedToName: "PMI Kota Bandung",
    organizationName: "PMI Kota Bandung",
    status: "ACCEPTED",
    priority: "HIGH",
    evidence: [],
    createdAt: "2026-09-23T08:30:00.000Z",
    acceptedAt: "2026-09-23T09:00:00.000Z",
  },
  {
    id: "FT-2026-002",
    incidentId: "INC-2026-001",
    incidentTitle: "Banjir Luapan Sungai Citarum Dayeuhkolot",
    taskType: "DISTRIBUTION",
    title: "Penyaluran Paket Pangan Pengungsi GOR Dayeuhkolot",
    description: "Distribusi 200 paket sembako ke posko pengungsian GOR Desa Dayeuhkolot.",
    scope: { type: "regency", name: "Kabupaten Bandung" },
    assignedActorType: "OFFICER",
    assignedToId: "officer-1",
    assignedToName: "Rian Hidayat",
    status: "SUBMITTED",
    priority: "URGENT",
    evidence: [
      {
        id: "ev-ft-1",
        url: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
        caption: "Serah terima paket pangan di GOR",
        uploadedAt: "2026-09-23T12:00:00.000Z",
        mimeType: "image/jpeg",
      },
    ],
    findings: "200 paket telah diserahkan langsung kepada koordinator posko pengungsian Bapak Dedi.",
    createdAt: "2026-09-23T09:00:00.000Z",
    submittedAt: "2026-09-23T12:15:00.000Z",
  },
  {
    id: "FT-2026-003",
    incidentId: "INC-2026-002",
    incidentTitle: "Gempa Bumi Tektonik M5.6 Cianjur",
    taskType: "ASSESSMENT",
    title: "Asesmen Kerusakan Fasilitas Medis Puskesmas",
    description: "Lakukan asesmen struktur gedung dan stok obat darurat.",
    scope: { type: "regency", name: "Kabupaten Cianjur" },
    assignedActorType: "PARTNER",
    assignedToId: "partner-3",
    assignedToName: "Yayasan Medis Tanggap Bencana",
    organizationName: "Yayasan Medis Tanggap Bencana",
    status: "REVIEWED",
    priority: "HIGH",
    evidence: [
      {
        id: "ev-ft-2",
        url: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80",
        caption: "Struktur retak dinding samping IGD",
        uploadedAt: "2026-09-21T10:00:00.000Z",
        mimeType: "image/jpeg",
      },
    ],
    findings: "IGD mengalami retak struktural ringan, layanan dialihkan ke tenda darurat BPBD.",
    reviewNotes: "Data asesmen diverifikasi valid dan telah dimasukkan ke matriks kebutuhan darurat.",
    reviewedBy: "officer-admin",
    createdAt: "2026-09-20T10:00:00.000Z",
    acceptedAt: "2026-09-20T10:30:00.000Z",
    submittedAt: "2026-09-21T11:00:00.000Z",
    reviewedAt: "2026-09-21T13:00:00.000Z",
  },
];

const initialAdminUsers: AdminUser[] = [
  {
    id: "user-1",
    name: "Sabrina Azzahra",
    email: "user@nusacare.id",
    phone: "081234567890",
    role: "user",
    isActive: true,
    status: "ACTIVE",
    joinedAt: "2026-01-15T08:00:00.000Z",
    lastActiveAt: "2026-09-24T10:00:00.000Z",
  },
  {
    id: "user-2",
    name: "Dimas Pratama",
    email: "dimas@example.com",
    phone: "081298765432",
    role: "user",
    isActive: true,
    status: "ACTIVE",
    joinedAt: "2026-02-10T11:30:00.000Z",
    lastActiveAt: "2026-09-23T15:20:00.000Z",
  },
  {
    id: "user-3",
    name: "Spam Bot Account",
    email: "suspicious@spammer.net",
    phone: "089900112233",
    role: "user",
    isActive: false,
    status: "SUSPENDED",
    joinedAt: "2026-03-01T02:00:00.000Z",
    lastActiveAt: "2026-03-02T09:45:00.000Z",
    suspendedAt: "2026-03-02T10:00:00.000Z",
    suspensionReason: "Pelanggaran berulang pembuatan laporan palsu (spam laporan bencana)",
  },
];

const initialAdminOfficers: AdminOfficer[] = [
  {
    id: "officer-1",
    name: "Rian Hidayat",
    email: "officer@nusacare.id",
    phone: "081122334455",
    role: "officer",
    status: "ACTIVE",
    permissions: [
      "report.review",
      "report.verify",
      "evidence.request",
      "incident.create",
      "incident.manage",
      "assessment.manage",
      "donation_campaign.create",
      "donation_campaign.manage",
      "volunteer.manage",
      "aid.manage",
      "field_task.manage",
      "analytics.operational.view",
    ],
    scopes: [{ type: "province", name: "Jawa Barat" }],
    assignedFunctions: ["Verifikasi Lapangan", "Manajemen Bantuan Logistik"],
    joinedAt: "2026-01-01T09:00:00.000Z",
    updatedAt: "2026-09-20T10:00:00.000Z",
  },
  {
    id: "officer-2",
    name: "Siti Rahmawati",
    email: "siti.rahma@nusacare.id",
    phone: "081155667788",
    role: "officer",
    status: "ACTIVE",
    permissions: [
      "report.review",
      "report.verify",
      "assessment.manage",
      "forum.moderate",
      "emergency_alert.create",
    ],
    scopes: [{ type: "province", name: "DKI Jakarta" }],
    assignedFunctions: ["Peringatan Dini", "Moderasi Forum Warga"],
    joinedAt: "2026-02-01T09:00:00.000Z",
    updatedAt: "2026-09-15T14:00:00.000Z",
  },
  {
    id: "officer-3",
    name: "Fajar Nugraha",
    email: "fajar.nugraha@nusacare.id",
    phone: "081199887766",
    role: "officer",
    status: "SUSPENDED",
    permissions: ["report.review"],
    scopes: [{ type: "province", name: "Jawa Tengah" }],
    assignedFunctions: ["Verifikasi Laporan"],
    joinedAt: "2026-03-01T09:00:00.000Z",
    updatedAt: "2026-09-01T10:00:00.000Z",
  },
];

const initialMasterData: MasterDataItem[] = [
  // DISASTER_TYPE
  { id: "md-dt-1", category: "DISASTER_TYPE", code: "BANJIR", name: "Banjir", description: "Genangan air akibat luapan sungai atau curah hujan ekstrem", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-dt-2", category: "DISASTER_TYPE", code: "GEMPA", name: "Gempa Bumi", description: "Guncangan tektonik atau vulkanik pada kerak bumi", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-dt-3", category: "DISASTER_TYPE", code: "LONGSOR", name: "Tanah Longsor", description: "Pergerakan massa batuan atau tanah pada lereng curam", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-dt-4", category: "DISASTER_TYPE", code: "ERUPSI", name: "Erupsi Gunung Api", description: "Letusan material vulkanik awan panas dan lahar", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-dt-5", category: "DISASTER_TYPE", code: "TSUNAMI", name: "Tsunami", description: "Gelombang laut akibat dislokasi dasar laut", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-dt-6", category: "DISASTER_TYPE", code: "KARHUTLA", name: "Kebakaran Hutan dan Lahan", description: "Kebakaran vegetasi pada lahan gambut dan hutan", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  // IMPACT_TYPE
  { id: "md-it-1", category: "IMPACT_TYPE", code: "RUMAH_RUSAK", name: "Rumah rusak", description: "Kerusakan struktur hunian warga", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-it-2", category: "IMPACT_TYPE", code: "JALAN_RUSAK", name: "Jalan rusak", description: "Akses mobilitas dan transportasi terputus", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-it-3", category: "IMPACT_TYPE", code: "LISTRIK_PUTUS", name: "Listrik terganggu", description: "Pemadaman jaringan kelistrikan umum", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-it-4", category: "IMPACT_TYPE", code: "FASUM_RUSAK", name: "Fasilitas umum rusak", description: "Fasilitas ibadah, sekolah, atau kantor desa", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  // AID_CATEGORY
  { id: "md-ac-1", category: "AID_CATEGORY", code: "PANGAN", name: "Pangan & Sembako", description: "Beras, makanan siap saji, air minum", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-ac-2", category: "AID_CATEGORY", code: "MEDIS", name: "Obat & Medis", description: "Obat-obatan darurat dan perban antiseptik", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-ac-3", category: "AID_CATEGORY", code: "TENDA", name: "Tenda & Perlindungan", description: "Terpal, tenda pengungsian, dan matras tidur", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  // VOLUNTEER_SKILL
  { id: "md-vs-1", category: "VOLUNTEER_SKILL", code: "MEDIS", name: "Pertolongan Pertama / Medis", description: "Kualifikasi perawat, dokter, paramedis", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-vs-2", category: "VOLUNTEER_SKILL", code: "LOGISTIK", name: "Dapur Umum & Logistik", description: "Pengelolaan bahan makanan dan pengemasan bantuan", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-vs-3", category: "VOLUNTEER_SKILL", code: "SAR", name: "Search and Rescue (SAR)", description: "Keahlian evakuasi air, darat, dan reruntuhan", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  // REGION
  { id: "md-rg-1", category: "REGION", code: "JAWA_BARAT", name: "Jawa Barat", description: "Provinsi Jawa Barat", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-rg-2", category: "REGION", code: "DKI_JAKARTA", name: "DKI Jakarta", description: "Provinsi Daerah Khusus Ibukota Jakarta", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-rg-3", category: "REGION", code: "JAWA_TENGAH", name: "Jawa Tengah", description: "Provinsi Jawa Tengah", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  // CAMPAIGN_CATEGORY
  { id: "md-cc-1", category: "CAMPAIGN_CATEGORY", code: "TANGGAP_DARURAT", name: "Tanggap Darurat Medis", description: "Penggalangan bantuan operasional medis cepat", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { id: "md-cc-2", category: "CAMPAIGN_CATEGORY", code: "PANGAN_WARGA", name: "Logistik & Pangan Warga", description: "Penyediaan sembako dan makanan hangat", isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
];

const initialAuditLogs: AuditLogEntry[] = [
  {
    id: "AUD-2026-001",
    timestamp: "2026-09-23T07:15:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "VERIFY_REPORT",
    objectType: "REPORT",
    objectId: "REP-2026-001",
    oldValue: "UNDER_VERIFICATION",
    newValue: "VERIFIED",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", userAgent: "Mozilla/5.0 (Macintosh)", notes: "Verifikasi lapangan memenuhi kriteria bukti valid" },
  },
  {
    id: "AUD-2026-002",
    timestamp: "2026-09-23T07:30:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "CREATE_INCIDENT",
    objectType: "INCIDENT",
    objectId: "INC-2026-001",
    newValue: "ACTIVE",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", notes: "Eskalasi laporan banjir Dayeuhkolot menjadi insiden aktif nasional" },
  },
  {
    id: "AUD-2026-003",
    timestamp: "2026-09-23T08:00:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "ASSESSMENT_UPDATE",
    objectType: "ASSESSMENT",
    objectId: "ASM-2026-001",
    newValue: "IN_ASSESSMENT",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", notes: "Penetapan 3 kebutuhan mendesak awal: Perahu Karet, Makanan Siap Saji, Tenda" },
  },
  {
    id: "AUD-2026-004",
    timestamp: "2026-09-23T08:30:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "CAMPAIGN_ACTIVATION",
    objectType: "DONATION_CAMPAIGN",
    objectId: "DON-2026-001",
    oldValue: "DRAFT",
    newValue: "ACTIVE",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", notes: "Aktivasi penggalangan dana darurat target Rp 250.000.000" },
  },
  {
    id: "AUD-2026-005",
    timestamp: "2026-09-23T11:00:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "FUND_USAGE_RECORDED",
    objectType: "FUND_USAGE",
    objectId: "FUS-2026-001",
    newValue: "Rp 75.000.000",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", notes: "Penyaluran dana belanja bahan sembako dan perahu karet" },
  },
  {
    id: "AUD-2026-006",
    timestamp: "2026-09-23T11:30:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "VOLUNTEER_ACCEPTANCE",
    objectType: "VOLUNTEER_APPLICATION",
    objectId: "VAP-2026-001",
    oldValue: "PENDING",
    newValue: "ACCEPTED",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", notes: "Persetujuan relawan medis kloter 1 Dayeuhkolot" },
  },
  {
    id: "AUD-2026-007",
    timestamp: "2026-09-23T12:00:00.000Z",
    actorId: "officer-1",
    actorName: "Rian Hidayat",
    actorRole: "officer",
    action: "AID_STATUS_UPDATE",
    objectType: "AID_REQUEST",
    objectId: "AID-2026-001",
    oldValue: "VERIFIED",
    newValue: "IN_DELIVERY",
    result: "SUCCESS",
    metadata: { ip: "182.253.12.44", notes: "Distribusi armada logistik diberangkatkan dari posko BPBD" },
  },
  {
    id: "AUD-2026-008",
    timestamp: "2026-09-23T13:00:00.000Z",
    actorId: "officer-2",
    actorName: "Siti Rahmawati",
    actorRole: "officer",
    action: "SEND_EMERGENCY_ALERT",
    objectType: "EMERGENCY_ALERT",
    objectId: "ALT-2026-001",
    newValue: "SENT",
    result: "SUCCESS",
    metadata: { ip: "180.252.88.19", notes: "Siaran darurat evakuasi genangan luapan air DAS Citarum" },
  },
  {
    id: "AUD-2026-009",
    timestamp: "2026-09-23T14:00:00.000Z",
    actorId: "officer-2",
    actorName: "Siti Rahmawati",
    actorRole: "officer",
    action: "FORUM_MODERATION",
    objectType: "FORUM_POST",
    objectId: "POST-2026-001",
    oldValue: "VISIBLE",
    newValue: "HIDDEN",
    result: "SUCCESS",
    metadata: { ip: "180.252.88.19", notes: "Penyembunyian postingan terindikasi informasi palsu" },
  },
  {
    id: "AUD-2026-010",
    timestamp: "2026-09-24T09:00:00.000Z",
    actorId: "admin-super",
    actorName: "Super Admin NusaCare",
    actorRole: "admin",
    action: "GRANT_PERMISSION",
    objectType: "OFFICER",
    objectId: "officer-1",
    oldValue: "DENIED: analytics.operational.view",
    newValue: "ALLOWED: analytics.operational.view",
    result: "SUCCESS",
    metadata: { ip: "10.0.1.5", notes: "Pemberian wewenang akses analitik operasional" },
  },
  {
    id: "AUD-2026-011",
    timestamp: "2026-09-24T09:15:00.000Z",
    actorId: "admin-super",
    actorName: "Super Admin NusaCare",
    actorRole: "admin",
    action: "UPDATE_SCOPE",
    objectType: "OFFICER",
    objectId: "officer-1",
    oldValue: "Province: DKI Jakarta",
    newValue: "Province: Jawa Barat",
    result: "SUCCESS",
    metadata: { ip: "10.0.1.5", notes: "Perpindahan penugasan wilayah operasional" },
  },
  {
    id: "AUD-2026-012",
    timestamp: "2026-09-24T09:30:00.000Z",
    actorId: "admin-super",
    actorName: "Super Admin NusaCare",
    actorRole: "admin",
    action: "SUSPEND_ACCOUNT",
    objectType: "USER",
    objectId: "user-3",
    oldValue: "ACTIVE",
    newValue: "SUSPENDED",
    result: "SUCCESS",
    metadata: { ip: "10.0.1.5", notes: "Penangguhan akun terdeteksi bot/spam laporan palsu" },
  },
];

const initialSystemSettings: SystemSettings = {
  general: {
    platformName: "NusaCare National Disaster Super App",
    platformEnvironment: "PRODUCTION",
    supportEmail: "support@nusacare.id",
    emergencyHotline: "119 / 0800-NUSACARE",
    maintenanceMode: false,
  },
  notification: {
    emailNotifications: true,
    smsAlerts: true,
    pushBroadcasts: true,
    dailyDigest: true,
  },
  security: {
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    sessionTimeoutMinutes: 120,
    requireMfaForOfficers: true,
    passwordMinLength: 8,
  },
  fileUpload: {
    maxFileSizeMb: 10,
    allowedMimeTypes: ["image/jpeg", "image/png", "application/pdf"],
  },
  verificationRules: {
    autoFlagDuplicates: true,
    minEvidenceCount: 1,
    requireLocationMatch: true,
  },
  campaignRules: {
    requireOfficerApproval: true,
    maxDurationDays: 60,
  },
  maintenance: {
    scheduledMaintenance: false,
    noticeMessage: "Platform beroperasi normal tanpa jadwal pemeliharaan terencana.",
  },
};

const initialSecurityPolicy: SecurityPolicy = {
  status: "OPTIMAL",
  activeSessionsCount: 48,
  lockedAccounts: [
    {
      userId: "user-3",
      email: "suspicious@spammer.net",
      lockedAt: "2026-03-02T10:00:00.000Z",
      reason: "Pelanggaran berulang batas frekuensi pelaporan (Rate-Limit Breach)",
    },
  ],
  rateLimitConfig: {
    apiRequestsPerMin: 120,
    reportRateLimitPerHour: 5,
  },
  recentSecurityEvents: [
    {
      id: "sec-001",
      timestamp: "2026-09-24T08:12:00.000Z",
      type: "RATE_LIMIT_EXCEEDED",
      description: "IP 192.168.1.100 melebihi kuota 5 laporan per jam",
      severity: "MEDIUM",
    },
    {
      id: "sec-002",
      timestamp: "2026-09-24T09:00:00.000Z",
      type: "ROLE_PERMISSION_EVALUATION",
      description: "Pengecekan permission Super Admin berhasil diverifikasi",
      severity: "LOW",
    },
  ],
};

/**
 * In-browser mock store for development and automated testing.
 * Implements persistent state in localStorage when available.
 */
const globalForMockStore = globalThis as unknown as {
  __ncServerMockStore?: Map<string, string>;
};

class MockStore {
  private getServerMap(): Map<string, string> {
    if (!globalForMockStore.__ncServerMockStore) {
      globalForMockStore.__ncServerMockStore = new Map<string, string>();
    }
    return globalForMockStore.__ncServerMockStore;
  }

  public get<T>(key: string, defaultVal: T): T {
    const clone = (val: T): T => JSON.parse(JSON.stringify(val));
    if (typeof window === "undefined") {
      try {
        const stored = this.getServerMap().get(key);
        return stored ? JSON.parse(stored) : clone(defaultVal);
      } catch {
        return clone(defaultVal);
      }
    }
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : clone(defaultVal);
    } catch {
      return clone(defaultVal);
    }
  }

  public set<T>(key: string, value: T): void {
    if (typeof window === "undefined") {
      try {
        this.getServerMap().set(key, JSON.stringify(value));
      } catch {
        // ignore serialization issues
      }
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable or quota exceeded
    }
  }

  reset(): void {
    this.getServerMap().clear();
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(STORAGE_KEYS.REPORTS);
        localStorage.removeItem(STORAGE_KEYS.INCIDENTS);
        localStorage.removeItem(STORAGE_KEYS.ASSESSMENTS);
        localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
        localStorage.removeItem(STORAGE_KEYS.NOTIFICATION_PREFERENCES);
        localStorage.removeItem(STORAGE_KEYS.NOTIFICATION_LOGS);
        localStorage.removeItem(STORAGE_KEYS.EXTERNAL_SOURCE_LOGS);
        localStorage.removeItem(STORAGE_KEYS.DONATION_CAMPAIGNS);
        localStorage.removeItem(STORAGE_KEYS.DONATION_TRANSACTIONS);
        localStorage.removeItem(STORAGE_KEYS.FUND_ALLOCATIONS);
        localStorage.removeItem(STORAGE_KEYS.FUND_USAGES);
        localStorage.removeItem(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS);
        localStorage.removeItem(STORAGE_KEYS.VOLUNTEER_UPDATES);
        localStorage.removeItem(STORAGE_KEYS.VOLUNTEER_APPLICATIONS);
        localStorage.removeItem(STORAGE_KEYS.VOLUNTEER_ASSIGNMENTS);
        localStorage.removeItem(STORAGE_KEYS.AID_REQUESTS);
        localStorage.removeItem(STORAGE_KEYS.AID_TRACKING);
        localStorage.removeItem(STORAGE_KEYS.OFFICIAL_UPDATES);
        localStorage.removeItem(STORAGE_KEYS.EMERGENCY_ALERTS);
        localStorage.removeItem(STORAGE_KEYS.FORUM_POSTS);
        localStorage.removeItem(STORAGE_KEYS.FORUM_COMMENTS);
        localStorage.removeItem(STORAGE_KEYS.FORUM_REPORTS);
        localStorage.removeItem(STORAGE_KEYS.MODERATION_AUDIT_LOGS);
        localStorage.removeItem(STORAGE_KEYS.PRIORITY_OVERRIDES);
        localStorage.removeItem(STORAGE_KEYS.PARTNERS);
        localStorage.removeItem(STORAGE_KEYS.PARTNER_ASSIGNMENTS);
        localStorage.removeItem(STORAGE_KEYS.FIELD_TASKS);
        localStorage.removeItem(STORAGE_KEYS.ADMIN_USERS);
        localStorage.removeItem(STORAGE_KEYS.ADMIN_OFFICERS);
        localStorage.removeItem(STORAGE_KEYS.MASTER_DATA);
        localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
        localStorage.removeItem(STORAGE_KEYS.SYSTEM_SETTINGS);
        localStorage.removeItem(STORAGE_KEYS.SECURITY_POLICY);
      } catch {
        // ignore
      }
    }
  }

  // Reports
  getReports(): DisasterReport[] {
    const list = this.get<DisasterReport[]>(STORAGE_KEYS.REPORTS, initialReports);
    let modified = false;
    const sanitized = list.map((rep) => {
      const addr = (rep.address || "").toLowerCase();
      if (
        (addr.includes("sanggau") || addr.includes("pontianak") || addr.includes("singkawang") || addr.includes("sambas") || addr.includes("kalimantan barat") || addr.includes("kalbar")) &&
        rep.scope?.name !== "Kalimantan Barat"
      ) {
        modified = true;
        return {
          ...rep,
          scope: { type: "province" as const, name: "Kalimantan Barat" },
        };
      }
      return rep;
    });
    if (modified) {
      this.set(STORAGE_KEYS.REPORTS, sanitized);
    }
    return sanitized;
  }

  getReportById(id: string): DisasterReport | null {
    const list = this.getReports();
    return list.find((r) => r.id === id) || null;
  }

  createReport(dto: CreateReportDTO, user: { id: string; name: string; email: string; phone?: string }): DisasterReport {
    const list = this.getReports();
    const count = list.length + 1;
    const newId = `REP-2026-${String(count).padStart(3, "0")}`;

    // Extract Province / Regency heuristic from address string
    let province = "Jawa Barat";
    const addrLower = dto.address.toLowerCase();
    if (addrLower.includes("jawa timur") || addrLower.includes("surabaya")) {
      province = "Jawa Timur";
    } else if (addrLower.includes("dki") || addrLower.includes("jakarta")) {
      province = "DKI Jakarta";
    } else if (addrLower.includes("jawa tengah") || addrLower.includes("semarang") || addrLower.includes("solo")) {
      province = "Jawa Tengah";
    } else if (addrLower.includes("kalimantan barat") || addrLower.includes("pontianak")) {
      province = "Kalimantan Barat";
    } else if (addrLower.includes("kalimantan selatan") || addrLower.includes("banjarmasin")) {
      province = "Kalimantan Selatan";
    } else if (addrLower.includes("kalimantan timur") || addrLower.includes("samarinda") || addrLower.includes("balikpapan")) {
      province = "Kalimantan Timur";
    } else if (addrLower.includes("kalimantan")) {
      province = "Kalimantan";
    } else if (addrLower.includes("sumatera barat") || addrLower.includes("padang")) {
      province = "Sumatera Barat";
    } else if (addrLower.includes("sumatera utara") || addrLower.includes("medan")) {
      province = "Sumatera Utara";
    } else if (addrLower.includes("sumatera")) {
      province = "Sumatera";
    } else if (addrLower.includes("sulawesi")) {
      province = "Sulawesi";
    } else if (addrLower.includes("bali")) {
      province = "Bali";
    } else if (addrLower.includes("papua")) {
      province = "Papua";
    }

    const scope: Scope = { type: "province", name: province };

    // Automated Screening & Matching Simulation
    const existingMatches = list.filter(
      (r) => r.disasterType === dto.disasterType && r.status !== "REJECTED"
    );

    const matches: DisasterReport["matching"] = [];
    let potentialDupCount = 0;
    let relatedCount = 0;

    existingMatches.forEach((existing) => {
      // Check for potential duplicate if address shares location words
      const currentWords = dto.address.toLowerCase().split(/\s+/);
      const existingWords = existing.address.toLowerCase().split(/\s+/);
      const commonWords = currentWords.filter((w) => w.length > 3 && existingWords.includes(w));

      if (commonWords.length >= 2) {
        potentialDupCount++;
        matches.push({
          id: `match-${Date.now()}-${existing.id}`,
          type: "POTENTIAL_DUPLICATE",
          targetId: existing.id,
          targetTitle: `${existing.disasterType} di ${existing.address.substring(0, 30)}...`,
          disasterType: existing.disasterType,
          location: existing.address,
          similarityScore: 88,
          explanation: "Lokasi dan jenis bencana memiliki kemiripan tinggi. Laporan tetap disimpan sebagai bukti pendukung.",
        });
      } else if (existing.scope.name === scope.name) {
        relatedCount++;
        matches.push({
          id: `match-${Date.now()}-${existing.id}`,
          type: "RELATED_REPORT",
          targetId: existing.id,
          targetTitle: `${existing.disasterType} di wilayah ${existing.scope.name}`,
          disasterType: existing.disasterType,
          location: existing.address,
          similarityScore: 65,
          explanation: "Bencana jenis serupa dilaporkan di provinsi/wilayah yang sama.",
        });
      }
    });

    const mediaList = dto.mediaFiles || ("media" in dto ? (dto as { media: { mediaUrl: string; fileName: string; fileSize: number; mimeType: string }[] }).media : []);
    const isRecognized = dto.address.trim().length > 10;
    const completeness = mediaList.length > 0 ? "COMPLETE" : "PARTIAL";

    const newReport: DisasterReport = {
      id: newId,
      reporter: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      disasterType: dto.disasterType,
      occurredAt: dto.occurredAt,
      address: dto.address,
      description: dto.description,
      impacts: dto.impacts,
      media: mediaList.map((m, idx) => ({
        id: `ev-${newId}-${idx}`,
        reportId: newId,
        type: "PRIMARY",
        source: user.name,
        mediaUrl: m.mediaUrl,
        fileName: m.fileName,
        fileSize: m.fileSize,
        mimeType: m.mimeType,
        createdAt: new Date().toISOString(),
        visibility: "PUBLIC",
      })),
      status: "SCREENING",
      scope,
      screening: {
        addressValidation: {
          isRecognized,
          standardizedAddress: dto.address,
          province,
        },
        evidenceCompleteness: completeness,
        potentialDuplicateCount: potentialDupCount,
        relatedReportCount: relatedCount,
        relatedIncidentCount: 0,
        confidenceScore: 80,
      },
      matching: matches,
      verificationCase: {
        id: `VC-2026-${String(count).padStart(3, "0")}`,
        reportId: newId,
        status: "UNDER_VERIFICATION",
        evidenceSummary: `${mediaList.length} berkas foto/video, ${potentialDupCount} duplikat, ${relatedCount} terkait`,
      },
      timeline: [
        {
          id: `tl-${Date.now()}-1`,
          timestamp: new Date().toISOString(),
          title: "Laporan Diterima",
          description: "Laporan berhasil dibuat dan masuk antrean screening otomatis.",
          actor: user.name,
          status: "SUBMITTED",
        },
        {
          id: `tl-${Date.now()}-2`,
          timestamp: new Date().toISOString(),
          title: "Screening Otomatis Berjalan",
          description: "Sistem memeriksa kelengkapan alamat dan matching signal.",
          actor: "Smart Engine",
          status: "SCREENING",
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Transition to UNDER_VERIFICATION shortly
    newReport.status = "UNDER_VERIFICATION";
    newReport.timeline.push({
      id: `tl-${Date.now()}-3`,
      timestamp: new Date().toISOString(),
      title: "Menunggu Verifikasi",
      description: "Kasus verifikasi siap ditinjau oleh petugas operasional.",
      actor: "Sistem",
      status: "UNDER_VERIFICATION",
    });

    list.unshift(newReport);
    this.set(STORAGE_KEYS.REPORTS, list);

    this.createNotification({
      userId: user.id,
      recipientRole: "user",
      title: "Laporan Terkirim",
      message: `Laporan bencana Anda (${newId}) sedang melalui proses screening dan verifikasi.`,
      category: "Citizen Report",
      priority: "MEDIUM",
      source: "Laporan Masyarakat NusaCare",
      externalId: `citizen-report-self:${newId}:${user.id}`,
      scope,
      sourceType: "report",
      sourceId: newId,
      deepLink: `/app/reports/${newId}`,
    });

    // Notify scoped Officers authorized to verify citizen reports
    const officers = this.getAdminOfficers();
    for (const officer of officers) {
      if (officer.status !== "ACTIVE" || !officer.permissions.includes("report.verify")) continue;
      const inScope = officer.scopes.some(
        (s) =>
          s.type === "national" ||
          s.name.toLowerCase() === scope.name.toLowerCase() ||
          dto.address.toLowerCase().includes(s.name.toLowerCase())
      );
      if (!inScope) continue;
      this.createNotification({
        userId: officer.id,
        recipientRole: "officer",
        category: "Citizen Report",
        priority: "HIGH",
        source: "Laporan Masyarakat NusaCare",
        externalId: `citizen-report:${newId}:${officer.id}`,
        scope,
        title: `Laporan Baru ${newId}: ${dto.disasterType}`,
        message: `Laporan warga di ${dto.address} menunggu screening & verifikasi petugas.`,
        sourceType: "report",
        sourceId: newId,
        deepLink: `/officer/reports/${newId}`,
      });
    }

    return newReport;
  }

  // Verification Actions
  verifyReport(
    reportId: string,
    officerOrOptions?:
      | { id?: string; name?: string }
      | {
          id?: string;
          name?: string;
          level?: "RENDAH" | "TINGGI" | "WASPADA";
          reason?: string;
          evacuationInstruction?: string;
          targetArea?: string;
        }
      | string,
    maybeOptions?:
      | string
      | {
          level?: "RENDAH" | "TINGGI" | "WASPADA";
          reason?: string;
          evacuationInstruction?: string;
          targetArea?: string;
        }
  ): { report: DisasterReport; incident: Incident; alert?: EmergencyAlert } {
    const list = this.getReports();
    const index = list.findIndex((r) => r.id === reportId);
    if (index === -1) throw new Error("Laporan tidak ditemukan");

    const report = list[index];
    if (report.status === "VERIFIED") throw new Error("Laporan sudah diverifikasi sebelumnya.");
    if (report.status === "REJECTED" || report.status === "EXPIRED" || report.status === "CLOSED_PENDING_EVIDENCE") {
      throw new Error(`Transisi tidak valid: Laporan berstatus ${report.status} tidak dapat diverifikasi.`);
    }

    let officer = { id: "officer-01", name: "Petugas Verifikasi" };
    let rawOptions: {
      level?: "RENDAH" | "TINGGI" | "WASPADA";
      reason?: string;
      evacuationInstruction?: string;
      targetArea?: string;
    } | undefined = undefined;

    if (typeof officerOrOptions === "string") {
      rawOptions = { reason: officerOrOptions };
    } else if (officerOrOptions && typeof officerOrOptions === "object") {
      if ("level" in officerOrOptions || "evacuationInstruction" in officerOrOptions || "targetArea" in officerOrOptions) {
        rawOptions = {
          level: officerOrOptions.level,
          reason: officerOrOptions.reason,
          evacuationInstruction: officerOrOptions.evacuationInstruction,
          targetArea: officerOrOptions.targetArea,
        };
      }
      if (officerOrOptions.id && officerOrOptions.name) {
        officer = { id: officerOrOptions.id, name: officerOrOptions.name };
      }
    }

    if (maybeOptions) {
      if (typeof maybeOptions === "string") {
        rawOptions = { ...rawOptions, reason: maybeOptions };
      } else if (typeof maybeOptions === "object") {
        rawOptions = { ...rawOptions, ...maybeOptions };
      }
    }

    const opts = rawOptions || {};
    const level: "RENDAH" | "TINGGI" | "WASPADA" = opts.level || "RENDAH";
    const reason = opts.reason || (level === "WASPADA" ? "Ditetapkan sebagai Peringatan Darurat Waspada" : "Laporan dan bukti lapangan terkonfirmasi valid.");

    const incidents = this.getIncidents();
    const campaigns = this.getDonationCampaigns();
    const allIncidentIds = [
      ...incidents.map((i) => i.id),
      ...campaigns.map((c) => c.incidentId),
    ];
    const existingNums = allIncidentIds.map((id) => {
      const match = id.match(/^INC-2026-(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    });
    const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1;
    const incidentId = `INC-2026-${String(nextNum).padStart(3, "0")}`;

    report.status = "VERIFIED";
    report.verifiedLevel = level === "WASPADA" ? "TINGGI" : level;
    report.publishedTo = "ACTIVE_INCIDENT";
    report.incidentId = incidentId;

    const addressStr = report.address || (report.location ? `${report.location.address || ""}, ${report.location.city || ""}` : "Lokasi Kejadian");

    if (report.verificationCase) {
      report.verificationCase.status = "VERIFIED";
      report.verificationCase.decision = "VERIFIED";
      report.verificationCase.decisionReason = reason;
      report.verificationCase.decidedAt = new Date().toISOString();
      report.verificationCase.createdIncidentId = incidentId;
      report.verificationCase.verifiedLevel = report.verifiedLevel;
      report.verificationCase.publishedTo = "ACTIVE_INCIDENT";
    }

    if (!report.timeline) {
      report.timeline = [];
    }

    report.timeline.unshift({
      id: `tl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Laporan Diverifikasi ke Kasus Bencana Aktif",
      description: `Laporan dinyatakan valid oleh ${officer.name} dengan tingkat ${report.verifiedLevel}. Kasus Bencana Resmi ${incidentId} berhasil dibuat.`,
      actor: officer.name,
      status: "VERIFIED",
    });

    report.updatedAt = new Date().toISOString();
    list[index] = report;
    this.set(STORAGE_KEYS.REPORTS, list);

    // Create Incident
    const incidentPriority: "Critical" | "High" | "Medium" | "Low" =
      level === "WASPADA" ? "Critical" : level === "TINGGI" ? "High" : "Low";

    const mediaList = report.media || [];
    const reportScope = report.scope || {
      province: report.location?.province || "Jawa Barat",
      regency: report.location?.city || "Kota Bandung",
    };
    const reporterInfo = report.reporter || {
      id: report.reporterId || "usr-anon",
      name: report.reporterName || "Warga",
      email: report.reporterEmail || "warga@nusacare.id",
    };

    const photoUrl =
      mediaList[0]?.mediaUrl ||
      report.photos?.[0] ||
      getDefaultDisasterImage(report.disasterType);

    const incident: Incident = {
      id: incidentId,
      title: report.title || `${report.disasterType || "Bencana"} di ${addressStr.split(",")[0] || addressStr}`,
      disasterType: report.disasterType,
      address: addressStr,
      occurredAt: report.occurredAt || new Date().toISOString(),
      description: report.description,
      impacts: report.impacts || [],
      imageUrl: photoUrl,
      photos: report.photos || (mediaList.length > 0 ? mediaList.map((m) => m.mediaUrl) : [photoUrl]),
      status: "VERIFIED",
      priority: incidentPriority,
      isEmergencyAlert: false,
      emergencyAlertId: undefined,
      verifiedLevel: report.verifiedLevel || level,
      responsibleOfficer: {
        id: officer.id,
        name: officer.name,
        email: `${officer.id}@nusacare.id`,
      },
      scope: reportScope,
      sourceReportId: report.id,
      evidenceSummary: {
        totalPhotos: mediaList.filter((m) => m.mimeType?.startsWith("image")).length,
        totalVideos: mediaList.filter((m) => m.mimeType?.startsWith("video")).length,
        evidencePoolCount: mediaList.length,
      },
      evidencePool: [...mediaList],
      assessmentStatus: "NOT_STARTED",
      timeline: [
        {
          id: `tl-inc-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: "Incident Dibuat",
          description: `Kasus bencana resmi dibentuk berdasarkan verifikasi laporan ${report.id} dengan tingkat ${level}.`,
          actor: officer.name,
          status: "VERIFIED",
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    incidents.unshift(incident);
    this.set(STORAGE_KEYS.INCIDENTS, incidents);

    this.addNotification({
      userId: reporterInfo.id,
      title: "Laporan Terverifikasi",
      message: `Laporan Anda (${report.id}) telah diverifikasi menjadi Kasus Bencana Resmi (${incidentId}) dengan prioritas ${report.verifiedLevel}.`,
      category: "Verification",
      sourceType: "incident",
      sourceId: incidentId,
      deepLink: `/app/reports/${report.id}`,
    });

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: "officer",
      action: "VERIFY_REPORT",
      objectType: "REPORT",
      objectId: report.id,
      oldValue: "UNDER_VERIFICATION",
      newValue: `VERIFIED (${report.verifiedLevel}) -> ${incidentId}`,
      result: "SUCCESS",
    });

    return { report, incident, alert: undefined };
  }

  requestMoreInformation(reportId: string, requestedEvidence: string, deadline?: string, officerName?: string): DisasterReport {
    const list = this.getReports();
    const index = list.findIndex((r) => r.id === reportId);
    if (index === -1) throw new Error("Laporan tidak ditemukan");

    const report = list[index];
    if (report.status === "VERIFIED" || report.status === "REJECTED" || report.status === "EXPIRED" || report.status === "CLOSED_PENDING_EVIDENCE") {
      throw new Error(`Transisi tidak valid: Laporan berstatus terminal '${report.status}' tidak dapat diminta bukti tambahan.`);
    }

    report.status = "NEEDS_MORE_INFORMATION";

    if (report.verificationCase) {
      report.verificationCase.status = "NEEDS_MORE_INFORMATION";
      report.verificationCase.requestedEvidence = requestedEvidence;
      report.verificationCase.deadline = deadline;
    }

    report.timeline.unshift({
      id: `tl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Bukti Tambahan Diminta",
      description: requestedEvidence,
      actor: officerName || "Petugas Verifikasi",
      status: "NEEDS_MORE_INFORMATION",
    });

    report.updatedAt = new Date().toISOString();
    list[index] = report;
    this.set(STORAGE_KEYS.REPORTS, list);

    this.addNotification({
      userId: report.reporter.id,
      title: "Permintaan Bukti Tambahan",
      message: `Petugas meminta bukti tambahan untuk laporan ${report.id}: "${requestedEvidence}"`,
      category: "Verification",
      sourceType: "verification",
      sourceId: report.id,
      deepLink: `/app/reports/${report.id}`,
    });

    return report;
  }

  submitAdditionalEvidence(reportId: string, files: { fileName: string; fileSize: number; mimeType: string; mediaUrl: string; notes?: string }[], reporterName: string): DisasterReport {
    const list = this.getReports();
    const index = list.findIndex((r) => r.id === reportId);
    if (index === -1) throw new Error("Laporan tidak ditemukan");

    const report = list[index];

    files.forEach((f, idx) => {
      report.media.push({
        id: `ev-add-${Date.now()}-${idx}`,
        reportId: report.id,
        type: "ADDITIONAL",
        source: reporterName,
        mediaUrl: f.mediaUrl,
        fileName: f.fileName,
        fileSize: f.fileSize,
        mimeType: f.mimeType,
        createdAt: new Date().toISOString(),
        visibility: "PUBLIC",
        caption: f.notes,
      });
    });

    // Lifecycle transition: NEEDS_MORE_INFORMATION -> EVIDENCE_SUBMITTED -> UNDER_VERIFICATION
    report.status = "UNDER_VERIFICATION";

    report.timeline.unshift({
      id: `tl-${Date.now()}-1`,
      timestamp: new Date().toISOString(),
      title: "Bukti Tambahan Dikirim",
      description: `${files.length} berkas bukti tambahan berhasil dikirim oleh pelapor.`,
      actor: reporterName,
      status: "EVIDENCE_SUBMITTED",
    });

    report.timeline.unshift({
      id: `tl-${Date.now()}-2`,
      timestamp: new Date().toISOString(),
      title: "Verifikasi Dibuka Kembali",
      description: "Kasus verifikasi dibuka kembali untuk ditinjau oleh petugas operasional.",
      actor: "Sistem",
      status: "UNDER_VERIFICATION",
    });

    report.updatedAt = new Date().toISOString();
    list[index] = report;
    this.set(STORAGE_KEYS.REPORTS, list);

    return report;
  }

  rejectReport(reportId: string, reason: string, officerName: string): DisasterReport {
    const list = this.getReports();
    const index = list.findIndex((r) => r.id === reportId);
    if (index === -1) throw new Error("Laporan tidak ditemukan");

    const report = list[index];
    if (report.status === "VERIFIED") {
      throw new Error("Transisi tidak valid: Laporan yang telah diverifikasi tidak dapat ditolak.");
    }
    if (report.status === "REJECTED" || report.status === "EXPIRED" || report.status === "CLOSED_PENDING_EVIDENCE") {
      throw new Error(`Laporan sudah berstatus terminal '${report.status}'.`);
    }

    report.status = "REJECTED";

    if (!report.verificationCase) {
      report.verificationCase = {
        id: `ver-${report.id}`,
        reportId: report.id,
        status: "REJECTED",
        evidenceSummary: `${report.media.length} berkas bukti diperiksa`,
        decision: "REJECTED",
        decisionReason: reason,
        decidedAt: new Date().toISOString(),
      };
    } else {
      report.verificationCase.status = "REJECTED";
      report.verificationCase.decision = "REJECTED";
      report.verificationCase.decisionReason = reason;
      report.verificationCase.decidedAt = new Date().toISOString();
    }

    report.timeline.unshift({
      id: `tl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Laporan Ditolak",
      description: `Alasan penolakan: ${reason}`,
      actor: officerName,
      status: "REJECTED",
    });

    report.updatedAt = new Date().toISOString();
    list[index] = report;
    this.set(STORAGE_KEYS.REPORTS, list);

    this.addNotification({
      userId: report.reporter.id,
      title: "Laporan Ditolak",
      message: `Laporan Anda (${report.id}) tidak dapat diverifikasi menjadi kasus bencana. Alasan: ${reason}`,
      category: "Verification",
      sourceType: "report",
      sourceId: report.id,
      deepLink: `/app/reports/${report.id}`,
    });

    return report;
  }

  expireReport(reportId: string, reason?: string): DisasterReport {
    const list = this.getReports();
    const index = list.findIndex((r) => r.id === reportId);
    if (index === -1) throw new Error("Laporan tidak ditemukan");

    const report = list[index];
    if (report.status === "VERIFIED" || report.status === "REJECTED" || report.status === "EXPIRED" || report.status === "CLOSED_PENDING_EVIDENCE") {
      throw new Error(`Laporan sudah berada pada status akhir '${report.status}'.`);
    }

    report.status = "EXPIRED";
    report.timeline.unshift({
      id: `tl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: "Laporan Kedaluwarsa",
      description: reason || "Batas waktu pemenuhan informasi laporan telah terlewati.",
      actor: "Sistem",
      status: "EXPIRED",
    });
    report.updatedAt = new Date().toISOString();
    list[index] = report;
    this.set(STORAGE_KEYS.REPORTS, list);
    return report;
  }

  // Incidents
  getIncidents(): Incident[] {
    const list = this.get<Incident[]>(STORAGE_KEYS.INCIDENTS, initialIncidents);
    let modified = false;
    const sanitized = list.map((inc) => {
      const addr = (inc.address || "").toLowerCase();
      if (
        (addr.includes("sanggau") || addr.includes("pontianak") || addr.includes("singkawang") || addr.includes("sambas") || addr.includes("kalimantan barat") || addr.includes("kalbar")) &&
        inc.scope?.name !== "Kalimantan Barat"
      ) {
        modified = true;
        return {
          ...inc,
          scope: { type: "province" as const, name: "Kalimantan Barat" },
        };
      }
      return inc;
    });
    // Auto-sync initial incidents if missing from stored list
    initialIncidents.forEach((initInc) => {
      if (!sanitized.some((i) => i.id === initInc.id)) {
        sanitized.push(initInc);
        modified = true;
      }
    });

    if (modified) {
      this.set(STORAGE_KEYS.INCIDENTS, sanitized);
    }
    return sanitized;
  }

  getIncidentById(id: string): Incident | null {
    const list = this.getIncidents();
    return list.find((inc) => inc.id === id) || null;
  }

  updateIncidentStatus(id: string, status: IncidentStatus): Incident {
    const list = this.getIncidents();
    const index = list.findIndex((i) => i.id === id);
    if (index === -1) throw new Error("Incident tidak ditemukan");

    const oldStatus = list[index].status;
    if (oldStatus === "CLOSED") {
      throw new Error("Insiden telah berstatus CLOSED dan tidak dapat diubah lagi.");
    }
    if (status === "CLOSED" && oldStatus !== "CLOSURE_REVIEW") {
      throw new Error(`Transisi tidak valid: Insiden dalam status ${oldStatus} wajib melalui tahap peninjauan (CLOSURE_REVIEW) terlebih dahulu.`);
    }
    if (oldStatus === "VERIFIED" && (status === "ACTIVE_RESPONSE" || status === "RECOVERY" || status === "CLOSURE_REVIEW")) {
      throw new Error(`Transisi tidak valid: Insiden berstatus VERIFIED tidak dapat langsung melompat ke ${status}.`);
    }
    if (oldStatus === "ASSESSMENT" && (status === "ACTIVE_RESPONSE" || status === "RECOVERY" || status === "CLOSURE_REVIEW")) {
      throw new Error(`Transisi tidak valid: Insiden dalam tahap asesmen harus beralih ke RESPONSE_READY terlebih dahulu.`);
    }
    if (oldStatus === "RESPONSE_READY" && (status === "RECOVERY" || status === "CLOSURE_REVIEW")) {
      throw new Error(`Transisi tidak valid: Insiden berstatus RESPONSE_READY harus melalui fase ACTIVE_RESPONSE terlebih dahulu.`);
    }
    if (oldStatus === "ACTIVE_RESPONSE" && status === "CLOSURE_REVIEW") {
      throw new Error(`Transisi tidak valid: Tanggap darurat aktif harus melalui fase RECOVERY sebelum CLOSURE_REVIEW.`);
    }

    list[index].status = status;
    list[index].updatedAt = new Date().toISOString();
    list[index].timeline.unshift({
      id: `tl-inc-${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: `Status Operasional: ${status}`,
      description: `Status insiden dialihkan dari ${oldStatus} menjadi ${status}.`,
      actor: "Petugas Operasional",
      status: status,
    });
    this.set(STORAGE_KEYS.INCIDENTS, list);

    this.logAudit({
      actorId: "officer-op",
      actorName: "Petugas Operasional",
      actorRole: "officer",
      action: "UPDATE_INCIDENT_STATUS",
      objectType: "INCIDENT",
      objectId: id,
      oldValue: oldStatus,
      newValue: status,
      result: "SUCCESS",
    });

    return list[index];
  }

  // Assessments
  getAssessments(): NeedsAssessment[] {
    return this.get<NeedsAssessment[]>(STORAGE_KEYS.ASSESSMENTS, initialAssessments);
  }

  getAssessmentByIncidentId(incidentId: string): NeedsAssessment | null {
    const list = this.getAssessments();
    return list.find((a) => a.incidentId === incidentId) || null;
  }

  saveAssessment(dto: {
    incidentId: string;
    impact: AssessmentImpact;
    needs: NeedItem[];
    priority: AssessmentPriority;
    responseFlags: ResponseFlags;
    officer: { id: string; name: string; role: string };
    isCompleted?: boolean;
  }): NeedsAssessment {
    const list = this.getAssessments();
    const existingIndex = list.findIndex((a) => a.incidentId === dto.incidentId);

    const now = new Date().toISOString();
    const status = dto.isCompleted ? "COMPLETED" : "IN_PROGRESS";

    let assessment: NeedsAssessment;

    if (existingIndex >= 0) {
      const current = list[existingIndex];
      // Save current into history version
      const historyEntry = {
        version: current.version,
        updatedAt: current.updatedAt,
        updatedBy: current.updatedBy,
        impact: current.impact,
        needs: current.needs,
        priority: current.priority,
        responseFlags: current.responseFlags,
      };

      assessment = {
        ...current,
        version: current.version + 1,
        status,
        impact: dto.impact,
        needs: dto.needs,
        priority: dto.priority,
        responseFlags: dto.responseFlags, // Response Flags are stored, NOT auto-creating Phase 2 campaigns
        updatedBy: dto.officer,
        updatedAt: now,
        history: [historyEntry, ...(current.history || [])],
      };

      list[existingIndex] = assessment;
    } else {
      assessment = {
        id: `ASM-${Date.now()}`,
        incidentId: dto.incidentId,
        status,
        version: 1,
        impact: dto.impact,
        needs: dto.needs,
        priority: dto.priority,
        responseFlags: dto.responseFlags,
        createdBy: dto.officer,
        updatedBy: dto.officer,
        createdAt: now,
        updatedAt: now,
        history: [],
      };
      list.push(assessment);
    }

    this.set(STORAGE_KEYS.ASSESSMENTS, list);

    // Update Incident assessmentStatus
    const incidents = this.getIncidents();
    const incIndex = incidents.findIndex((i) => i.id === dto.incidentId);
    if (incIndex >= 0) {
      incidents[incIndex].assessmentStatus = status;
      if (incidents[incIndex].status === "VERIFIED") {
        incidents[incIndex].status = "ASSESSMENT";
      }
      incidents[incIndex].updatedAt = now;
      this.set(STORAGE_KEYS.INCIDENTS, incidents);
    }

    this.logAudit({
      actorId: dto.officer?.id || "officer-cmd",
      actorName: dto.officer?.name || "Petugas Lapangan",
      actorRole: "officer",
      action: "SAVE_ASSESSMENT",
      objectType: "ASSESSMENT",
      objectId: assessment.id,
      newValue: `v${assessment.version}`,
      result: "SUCCESS",
    });

    return assessment;
  }

  // ==========================================
  // PHASE 2: DONATION CAMPAIGNS
  // ==========================================
  getDonationCampaigns(filters?: { status?: DonationCampaignStatus; incidentId?: string }): DonationCampaign[] {
    let list = this.get<DonationCampaign[]>(STORAGE_KEYS.DONATION_CAMPAIGNS, initialDonationCampaigns);

    // Auto-sync initial disaster campaigns if missing from stored list
    let hasAdded = false;
    initialDonationCampaigns.forEach((initCamp) => {
      if (!list.some((c) => c.id === initCamp.id || c.incidentId === initCamp.incidentId)) {
        list.push(initCamp);
        hasAdded = true;
      }
    });

    if (hasAdded) {
      this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, list);
    }

    list = list.map((camp) => {
      if (camp.disasterType && camp.location && camp.imageUrl) return camp;
      const inc = this.getIncidentById(camp.incidentId);
      const disasterType = camp.disasterType || inc?.disasterType || "Bencana Alam";
      return {
        ...camp,
        disasterType,
        location: camp.location || inc?.address || "Wilayah Terdampak Indonesia",
        imageUrl: camp.imageUrl || inc?.imageUrl || getDefaultDisasterImage(disasterType),
        organizer: camp.organizer || "NusaCare Peduli & BPBD",
      };
    });

    if (filters?.status) {
      list = list.filter((c) => c.status === filters.status);
    }
    if (filters?.incidentId) {
      list = list.filter((c) => c.incidentId === filters.incidentId);
    }
    return list;
  }

  getDonationCampaignById(id: string): DonationCampaign | null {
    return this.getDonationCampaigns().find((c) => c.id === id) || null;
  }

  getDonationCampaignByIncidentId(incidentId: string): DonationCampaign | null {
    return this.getDonationCampaigns().find((c) => c.incidentId === incidentId) || null;
  }

  createDonationCampaign(
    dto: CreateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): DonationCampaign {
    // Critical Rule: Campaign MUST belong to a verified incident
    const incident = this.getIncidentById(dto.incidentId);
    if (!incident) {
      throw new Error(`Validasi gagal: Insiden dengan ID '${dto.incidentId}' tidak ditemukan.`);
    }
    const validStatuses = ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE", "RECOVERY"];
    if (!validStatuses.includes(incident.status)) {
      throw new Error(`Validasi gagal: Campaign donasi hanya dapat dibuka untuk insiden yang telah terverifikasi dan aktif (status saat ini: ${incident.status}).`);
    }

    const list = this.getDonationCampaigns();
    const now = new Date().toISOString();
    const campaignId = `CAMP-DON-${String(list.length + 1).padStart(3, "0")}`;
    const disasterType = dto.disasterType || incident.disasterType || "Bencana Alam";

    const newCampaign: DonationCampaign = {
      id: campaignId,
      incidentId: incident.id,
      incidentTitle: incident.title,
      disasterType,
      category: dto.category || "TANGGAP DARURAT",
      location: dto.location || incident.address,
      imageUrl: dto.imageUrl || incident.imageUrl || getDefaultDisasterImage(disasterType),
      organizer: "NusaCare Peduli & BPBD",
      title: dto.title,
      description: dto.description,
      targetAmount: dto.targetAmount,
      collectedAmount: 0,
      donorCount: 0,
      purpose: dto.purpose,
      beneficiaryDescription: dto.beneficiaryDescription,
      startDate: dto.startDate,
      endDate: dto.endDate,
      status: dto.status || "DRAFT",
      transparencySummary:
        dto.transparencySummary ||
        "Penyaluran dana dipantau dan diaudit secara berkala oleh tim operasional NusaCare.",
      fundProgressSource: "Rekapitulasi Sumber Dana Terverifikasi",
      needsBreakdown: dto.needsBreakdown || [],
      updates: [],
      createdBy: officer,
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(newCampaign);
    this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, list);

    // Create operational notification
    this.createNotification({
      userId: "all",
      category: "Donation",
      title: "Informasi Kampanye Donasi Baru",
      message: `Informasi penggalangan dana '${newCampaign.title}' untuk ${incident.title} telah dipublikasikan.`,
      sourceType: "donation",
      sourceId: newCampaign.id,
      deepLink: `/app/donations/${newCampaign.id}`,
    });

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: (officer.role as Role) || "officer",
      action: "CREATE_DONATION_CAMPAIGN",
      objectType: "DONATION_CAMPAIGN",
      objectId: newCampaign.id,
      newValue: `${newCampaign.title} (Target Rp ${newCampaign.targetAmount.toLocaleString("id-ID")})`,
      result: "SUCCESS",
    });

    return newCampaign;
  }

  updateDonationCampaign(
    id: string,
    dto: UpdateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): DonationCampaign {
    const list = this.get<DonationCampaign[]>(STORAGE_KEYS.DONATION_CAMPAIGNS, initialDonationCampaigns);
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Campaign dengan ID '${id}' tidak ditemukan.`);
    }

    const current = list[index];
    if (dto.targetAmount !== undefined && dto.targetAmount < 1000000) {
      throw new Error("Target dana kampanye minimal adalah Rp 1.000.000.");
    }

    const updated: DonationCampaign = {
      ...current,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.disasterType !== undefined ? { disasterType: dto.disasterType } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.location !== undefined ? { location: dto.location } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
      ...(dto.targetAmount !== undefined ? { targetAmount: dto.targetAmount } : {}),
      ...(dto.purpose !== undefined ? { purpose: dto.purpose } : {}),
      ...(dto.beneficiaryDescription !== undefined ? { beneficiaryDescription: dto.beneficiaryDescription } : {}),
      ...(dto.startDate !== undefined ? { startDate: dto.startDate } : {}),
      ...(dto.endDate !== undefined ? { endDate: dto.endDate } : {}),
      ...(dto.transparencySummary !== undefined ? { transparencySummary: dto.transparencySummary } : {}),
      ...(dto.needsBreakdown !== undefined ? { needsBreakdown: dto.needsBreakdown } : {}),
      updatedAt: new Date().toISOString(),
    };

    list[index] = updated;
    this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, list);

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: (officer.role as Role) || "officer",
      action: "UPDATE_DONATION_CAMPAIGN",
      objectType: "DONATION_CAMPAIGN",
      objectId: id,
      oldValue: current.title,
      newValue: updated.title,
      result: "SUCCESS",
    });

    return updated;
  }

  addDonationCampaignUpdate(
    id: string,
    dto: CreateCampaignUpdateDTO,
    officer: { id: string; name: string; role: string }
  ): DonationCampaign {
    if (!dto.title.trim() || !dto.content.trim()) {
      throw new Error("Judul dan isi pembaruan kampanye wajib diisi.");
    }
    const list = this.get<DonationCampaign[]>(STORAGE_KEYS.DONATION_CAMPAIGNS, initialDonationCampaigns);
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Campaign dengan ID '${id}' tidak ditemukan.`);
    }

    const now = new Date().toISOString();
    const updateEntry: CampaignUpdateItem = {
      id: `upd-${Date.now()}`,
      title: dto.title.trim(),
      content: dto.content.trim(),
      authorName: `${officer.name} (NusaCare Officer)`,
      createdAt: now,
      ...(dto.imageUrl ? { imageUrl: dto.imageUrl } : {}),
    };

    const existingUpdates = list[index].updates || [];
    list[index] = {
      ...list[index],
      updates: [updateEntry, ...existingUpdates],
      updatedAt: now,
    };
    this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, list);

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: (officer.role as Role) || "officer",
      action: "ADD_DONATION_CAMPAIGN_UPDATE",
      objectType: "DONATION_CAMPAIGN",
      objectId: id,
      newValue: updateEntry.title,
      result: "SUCCESS",
    });

    return list[index];
  }

  recordVerifiedFundReceipt(
    dto: RecordVerifiedFundReceiptDTO,
    officer: { id: string; name: string; role: string }
  ): DonationCampaign {
    if (!dto.sourceName.trim() || !dto.referenceNumber.trim()) {
      throw new Error("Nama sumber resmi dan nomor referensi dokumen wajib diisi untuk validasi audit.");
    }
    if (!dto.amount || dto.amount < 1000) {
      throw new Error("Nominal dana masuk terverifikasi minimal Rp 1.000.");
    }
    if (!dto.donorCountIncrement || dto.donorCountIncrement < 1) {
      throw new Error("Penambahan jumlah donatur minimal 1.");
    }

    const list = this.get<DonationCampaign[]>(STORAGE_KEYS.DONATION_CAMPAIGNS, initialDonationCampaigns);
    const index = list.findIndex((c) => c.id === dto.campaignId);
    if (index === -1) {
      throw new Error(`Campaign dengan ID '${dto.campaignId}' tidak ditemukan.`);
    }

    const camp = list[index];
    const prevCollected = camp.collectedAmount;
    const now = new Date().toISOString();

    const ledgerList = this.get<DonationTransaction[]>(STORAGE_KEYS.DONATION_TRANSACTIONS, initialDonationTransactions);
    const ledgerEntry: DonationTransaction = {
      id: `rec-${Date.now()}`,
      reference: dto.referenceNumber.trim(),
      campaignId: camp.id,
      campaignTitle: camp.title,
      incidentId: camp.incidentId,
      incidentTitle: camp.incidentTitle,
      donorId: `audit-${officer.id}`,
      donorName: dto.sourceName.trim(),
      donorEmail: "audit@nusacare.id",
      isAnonymous: false,
      amount: dto.amount,
      paymentMethod: "BCA_VA",
      status: "PAID",
      notes: dto.notes?.trim() || `Pencatatan resmi oleh ${officer.name}`,
      paidAt: now,
      createdAt: now,
      updatedAt: now,
    };
    ledgerList.unshift(ledgerEntry);
    this.set(STORAGE_KEYS.DONATION_TRANSACTIONS, ledgerList);

    camp.collectedAmount += dto.amount;
    camp.donorCount += dto.donorCountIncrement;
    camp.fundProgressSource = `${dto.sourceName.trim()} (Ref: ${dto.referenceNumber.trim()})`;
    camp.updatedAt = now;
    list[index] = camp;
    this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, list);

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: (officer.role as Role) || "officer",
      action: "RECORD_VERIFIED_FUND_RECEIPT",
      objectType: "DONATION_CAMPAIGN",
      objectId: camp.id,
      oldValue: `Rp ${prevCollected.toLocaleString("id-ID")}`,
      newValue: `Rp ${camp.collectedAmount.toLocaleString("id-ID")} (Ref: ${dto.referenceNumber.trim()})`,
      result: "SUCCESS",
    });

    return camp;
  }

  updateDonationCampaignStatus(
    id: string,
    status: DonationCampaignStatus,
    officer?: { id: string; name: string; role: string }
  ): DonationCampaign {
    const list = this.getDonationCampaigns();
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Campaign dengan ID '${id}' tidak ditemukan.`);
    }

    const current = list[index];
    const oldStatus = current.status;

    if (oldStatus === "CLOSED") {
      throw new Error("Campaign donasi telah berstatus CLOSED dan tidak dapat diubah lagi.");
    }
    if (oldStatus === "DRAFT" && status !== "PENDING_APPROVAL") {
      throw new Error(`Transisi tidak valid: Campaign DRAFT hanya dapat diajukan ke PENDING_APPROVAL (tidak dapat langsung ke ${status}).`);
    }
    if (oldStatus === "PENDING_APPROVAL" && (status === "CLOSING" || status === "CLOSED")) {
      throw new Error("Transisi tidak valid: Campaign yang masih menunggu persetujuan tidak dapat langsung ditutup.");
    }
    if (status === "DRAFT" && oldStatus !== "PENDING_APPROVAL") {
      throw new Error("Transisi tidak valid: Campaign yang sudah aktif tidak dapat dikembalikan ke status DRAFT.");
    }

    current.status = status;
    current.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, list);

    this.logAudit({
      actorId: officer?.id || "officer-don",
      actorName: officer?.name || "Petugas Donasi",
      actorRole: (officer?.role as Role) || "officer",
      action: "UPDATE_DONATION_CAMPAIGN_STATUS",
      objectType: "DONATION_CAMPAIGN",
      objectId: id,
      oldValue: oldStatus,
      newValue: status,
      result: "SUCCESS",
    });

    return current;
  }

  // ==========================================
  // PHASE 2: DONATION TRANSACTIONS
  // ==========================================
  getDonationTransactions(
    filtersOrUserId?: string | { campaignId?: string; donorId?: string; status?: DonationTransactionStatus },
    campaignId?: string
  ): DonationTransaction[] {
    let list = this.get<DonationTransaction[]>(STORAGE_KEYS.DONATION_TRANSACTIONS, initialDonationTransactions);
    if (typeof filtersOrUserId === "string") {
      list = list.filter((t) => t.donorId === filtersOrUserId);
      if (campaignId) {
        list = list.filter((t) => t.campaignId === campaignId);
      }
    } else if (filtersOrUserId && typeof filtersOrUserId === "object") {
      if (filtersOrUserId.donorId) {
        list = list.filter((t) => t.donorId === filtersOrUserId.donorId);
      }
      if (filtersOrUserId.campaignId) {
        list = list.filter((t) => t.campaignId === filtersOrUserId.campaignId);
      }
      if (filtersOrUserId.status) {
        list = list.filter((t) => t.status === filtersOrUserId.status);
      }
    }
    return list;
  }

  getDonationTransactionById(id: string): DonationTransaction | null {
    return this.getDonationTransactions().find((t) => t.id === id) || null;
  }

  createDonationTransaction(
    dto: CreateDonationTransactionDTO,
    user?: { id: string; name: string; email: string; phone?: string }
  ): DonationTransaction {
    const campaign = this.getDonationCampaignById(dto.campaignId);
    if (!campaign) {
      throw new Error(`Campaign dengan ID '${dto.campaignId}' tidak ditemukan.`);
    }
    if (campaign.status === "CLOSED" || campaign.status === "CLOSING") {
      throw new Error("Campaign donasi ini telah ditutup dan tidak menerima donasi baru.");
    }
    if (campaign.status !== "ACTIVE") {
      throw new Error(`Donasi ditolak: Campaign berstatus '${campaign.status}' belum aktif dan tidak dapat menerima donasi.`);
    }
    if (dto.amount < 10000) {
      throw new Error("Nominal donasi minimal adalah Rp 10.000.");
    }

    const list = this.get<DonationTransaction[]>(STORAGE_KEYS.DONATION_TRANSACTIONS, initialDonationTransactions);
    const now = new Date().toISOString();
    const count = list.length + 1;
    const ref = `NC-DON-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(count).padStart(4, "0")}`;
    const id = `trx-${Date.now()}`;

    const newTransaction: DonationTransaction = {
      id,
      reference: ref,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      incidentId: campaign.incidentId,
      donorId: user?.id || dto.donorId || "guest-donor",
      donorName: dto.isAnonymous ? "Hamba Allah" : (dto.donorName || user?.name || "Donatur NusaCare"),
      donorEmail: dto.donorEmail || user?.email || "donor@nusacare.id",
      donorPhone: dto.donorPhone || user?.phone,
      isAnonymous: !!dto.isAnonymous,
      amount: dto.amount,
      paymentMethod: dto.paymentMethod,
      paymentDetails: {
        qrCodeUrl: dto.paymentMethod === "QRIS" ? "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=NusaCareDonation" : undefined,
        vaNumber: dto.paymentMethod.includes("VA") ? `800123${(user?.phone || "081234567890").slice(-8)}` : undefined,
        expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
      status: "PENDING",
      prayerNotes: dto.prayerNotes,
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(newTransaction);
    this.set(STORAGE_KEYS.DONATION_TRANSACTIONS, list);
    return newTransaction;
  }

  processPayment(
    transactionId: string,
    simulateResult: DonationTransactionStatus = "PAID"
  ): DonationTransaction {
    const list = this.get<DonationTransaction[]>(STORAGE_KEYS.DONATION_TRANSACTIONS, initialDonationTransactions);
    const index = list.findIndex((t) => t.id === transactionId);
    if (index === -1) {
      throw new Error(`Transaksi dengan ID '${transactionId}' tidak ditemukan.`);
    }

    const tx = list[index];
    const previousStatus = tx.status;
    const now = new Date().toISOString();

    tx.status = simulateResult;
    tx.updatedAt = now;

    // Strict Rule: FAILED / EXPIRED transactions MUST NOT increase collected funds!
    if (simulateResult === "PAID" && previousStatus !== "PAID") {
      tx.paidAt = now;

      // Update Campaign balances
      const campaigns = this.getDonationCampaigns();
      const campIndex = campaigns.findIndex((c) => c.id === tx.campaignId);
      if (campIndex >= 0) {
        campaigns[campIndex].collectedAmount += tx.amount;
        campaigns[campIndex].donorCount += 1;
        campaigns[campIndex].updatedAt = now;
        this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, campaigns);
      }

      // Generate transparency update notification referencing campaign
      this.createNotification({
        userId: tx.donorId,
        category: "Donation",
        title: "Catatan Kontribusi Terverifikasi",
        message: `Kontribusi sebesar Rp ${tx.amount.toLocaleString("id-ID")} untuk '${tx.campaignTitle}' telah tercatat pada laporan transparansi kampanye.`,
        sourceType: "donation",
        sourceId: tx.campaignId,
        deepLink: `/app/donations/${tx.campaignId}`,
      });
    } else if (simulateResult === "REFUNDED" && previousStatus === "PAID") {
      // Refund deduction
      const campaigns = this.getDonationCampaigns();
      const campIndex = campaigns.findIndex((c) => c.id === tx.campaignId);
      if (campIndex >= 0) {
        campaigns[campIndex].collectedAmount = Math.max(0, campaigns[campIndex].collectedAmount - tx.amount);
        campaigns[campIndex].updatedAt = now;
        this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, campaigns);
      }
    }

    list[index] = tx;
    this.set(STORAGE_KEYS.DONATION_TRANSACTIONS, list);
    return tx;
  }

  updateDonationTransactionStatus(
    transactionId: string,
    status: DonationTransactionStatus,
    note?: string
  ): DonationTransaction {
    const list = this.get<DonationTransaction[]>(STORAGE_KEYS.DONATION_TRANSACTIONS, initialDonationTransactions);
    const index = list.findIndex((t) => t.id === transactionId);
    if (index === -1) {
      throw new Error(`Transaksi dengan ID '${transactionId}' tidak ditemukan.`);
    }

    const tx = list[index];
    const oldStatus = tx.status;
    const now = new Date().toISOString();

    if (oldStatus === "REPORTED" || oldStatus === "FAILED" || oldStatus === "EXPIRED" || oldStatus === "CANCELLED") {
      throw new Error(`Transaksi telah berada pada status terminal '${oldStatus}' dan tidak dapat diubah.`);
    }

    if (oldStatus === "PENDING" && (status === "ALLOCATED" || status === "USED" || status === "REPORTED")) {
      throw new Error(`Transisi tidak valid: Transaksi berstatus PENDING wajib diverifikasi PAID sebelum dialokasikan.`);
    }

    if (oldStatus === "PAID" && (status === "USED" || status === "REPORTED")) {
      throw new Error(`Transisi tidak valid: Dana donasi wajib dialokasikan (ALLOCATED) sebelum digunakan.`);
    }

    if (oldStatus === "ALLOCATED" && status === "REPORTED") {
      throw new Error(`Transisi tidak valid: Dana donasi wajib digunakan (USED) sebelum dilaporkan.`);
    }

    tx.status = status;
    tx.updatedAt = now;
    if (note) {
      tx.prayerNotes = tx.prayerNotes ? `${tx.prayerNotes} | ${note}` : note;
    }

    if (status === "PAID" && oldStatus !== "PAID") {
      tx.paidAt = now;
      const campaigns = this.getDonationCampaigns();
      const campIndex = campaigns.findIndex((c) => c.id === tx.campaignId);
      if (campIndex >= 0) {
        campaigns[campIndex].collectedAmount += tx.amount;
        campaigns[campIndex].donorCount += 1;
        campaigns[campIndex].updatedAt = now;
        this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, campaigns);
      }
    } else if (status === "REFUNDED" && oldStatus === "PAID") {
      const campaigns = this.getDonationCampaigns();
      const campIndex = campaigns.findIndex((c) => c.id === tx.campaignId);
      if (campIndex >= 0) {
        campaigns[campIndex].collectedAmount = Math.max(0, campaigns[campIndex].collectedAmount - tx.amount);
        campaigns[campIndex].updatedAt = now;
        this.set(STORAGE_KEYS.DONATION_CAMPAIGNS, campaigns);
      }
    }

    list[index] = tx;
    this.set(STORAGE_KEYS.DONATION_TRANSACTIONS, list);
    return tx;
  }

  // ==========================================
  // PHASE 2: FUND MANAGEMENT
  // ==========================================
  getFundSummary(campaignId: string): FundSummary {
    const campaign = this.getDonationCampaignById(campaignId);
    if (!campaign) {
      throw new Error(`Campaign dengan ID '${campaignId}' tidak ditemukan.`);
    }

    const allAllocations = this.get<FundAllocation[]>(STORAGE_KEYS.FUND_ALLOCATIONS, initialFundAllocations);
    const campaignAllocations = allAllocations.filter((a) => a.campaignId === campaignId);

    const allUsages = this.get<FundUsage[]>(STORAGE_KEYS.FUND_USAGES, initialFundUsages);
    const campaignUsages = allUsages.filter((u) => u.campaignId === campaignId);

    const collectedAmount = campaign.collectedAmount;
    const allocatedAmount = campaignAllocations.reduce((sum, a) => sum + a.allocatedAmount, 0);
    const availableAmount = Math.max(0, collectedAmount - allocatedAmount);
    const usedAmount = campaignUsages.reduce((sum, u) => sum + u.amount, 0);
    const remainingAllocatedAmount = Math.max(0, allocatedAmount - usedAmount);

    return {
      campaignId,
      incidentId: campaign.incidentId,
      collectedAmount,
      availableAmount,
      allocatedAmount,
      usedAmount,
      remainingAllocatedAmount,
      allocations: campaignAllocations,
      usages: campaignUsages,
    };
  }

  allocateFunds(
    dto: CreateFundAllocationDTO,
    officer: { id: string; name: string }
  ): FundAllocation {
    const summary = this.getFundSummary(dto.campaignId);

    // Strict Rule: allocatedAmount MUST NOT exceed available collected funds!
    if (dto.allocatedAmount > summary.availableAmount) {
      throw new Error(
        `Alokasi ditolak: Jumlah alokasi (Rp ${dto.allocatedAmount.toLocaleString("id-ID")}) melebihi dana tersedia yang belum dialokasikan (Rp ${summary.availableAmount.toLocaleString("id-ID")}).`
      );
    }

    const list = this.get<FundAllocation[]>(STORAGE_KEYS.FUND_ALLOCATIONS, initialFundAllocations);
    const newAllocation: FundAllocation = {
      id: `alloc-${Date.now()}`,
      campaignId: dto.campaignId,
      incidentId: summary.incidentId,
      category: dto.category,
      allocatedAmount: dto.allocatedAmount,
      description: dto.description,
      allocatedBy: officer,
      allocatedAt: new Date().toISOString(),
    };

    list.unshift(newAllocation);
    this.set(STORAGE_KEYS.FUND_ALLOCATIONS, list);
    return newAllocation;
  }

  recordFundUsage(
    dto: CreateFundUsageDTO,
    officer: { id: string; name: string }
  ): FundUsage {
    const summary = this.getFundSummary(dto.campaignId);

    // Strict Rule: usedAmount MUST NOT exceed allocated funds!
    if (summary.allocatedAmount < dto.amount) {
      throw new Error(
        `Pencatatan penggunaan ditolak: Total alokasi (Rp ${summary.allocatedAmount.toLocaleString("id-ID")}) tidak mencukupi untuk penggunaan sebesar Rp ${dto.amount.toLocaleString("id-ID")}.`
      );
    }

    const list = this.get<FundUsage[]>(STORAGE_KEYS.FUND_USAGES, initialFundUsages);
    const newUsage: FundUsage = {
      id: `use-${Date.now()}`,
      campaignId: dto.campaignId,
      incidentId: summary.incidentId,
      allocationId: dto.allocationId,
      category: dto.category,
      amount: dto.amount,
      description: dto.description,
      transactionDate: dto.transactionDate || new Date().toISOString(),
      responsibleOfficer: officer,
      receiptUrl: dto.receiptUrl,
      createdAt: new Date().toISOString(),
    };

    list.unshift(newUsage);
    this.set(STORAGE_KEYS.FUND_USAGES, list);
    return newUsage;
  }

  getFundAllocations(campaignId?: string): FundAllocation[] {
    const list = this.get<FundAllocation[]>(STORAGE_KEYS.FUND_ALLOCATIONS, initialFundAllocations);
    return campaignId ? list.filter((a) => a.campaignId === campaignId) : list;
  }

  createFundAllocation(
    dto: CreateFundAllocationDTO,
    officer: { id: string; name: string; role?: string }
  ): FundAllocation {
    return this.allocateFunds(dto, officer);
  }

  getFundUsages(campaignId?: string): FundUsage[] {
    const list = this.get<FundUsage[]>(STORAGE_KEYS.FUND_USAGES, initialFundUsages);
    return campaignId ? list.filter((u) => u.campaignId === campaignId) : list;
  }

  createFundUsage(
    dto: CreateFundUsageDTO,
    officer: { id: string; name: string; role?: string }
  ): FundUsage {
    return this.recordFundUsage(dto, officer);
  }

  // ==========================================
  // PHASE 2: VOLUNTEER CAMPAIGNS & OPPORTUNITIES
  // ==========================================
  getVolunteerCampaigns(filters?: { status?: VolunteerCampaignStatus; incidentId?: string }): VolunteerCampaign[] {
    let list = this.get<VolunteerCampaign[]>(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, initialVolunteerCampaigns);
    const allUpdates = this.getVolunteerUpdates();
    list = list.map((camp) => {
      const inc = camp.incidentId ? this.getIncidentById(camp.incidentId) : null;
      const campUpdates =
        camp.updates && camp.updates.length > 0
          ? camp.updates
          : allUpdates.filter((u) => u.campaignId === camp.id);
      const disasterType = camp.disasterType || inc?.disasterType || "Kegiatan Kemanusiaan";
      return {
        ...camp,
        disasterType,
        location: camp.location || inc?.address || camp.opportunities?.[0]?.location || "Indonesia",
        imageUrl: camp.imageUrl || inc?.imageUrl || getDefaultDisasterImage(disasterType),
        updates: campUpdates,
      };
    });
    if (filters?.status) {
      list = list.filter((c) => c.status === filters.status);
    }
    if (filters?.incidentId) {
      list = list.filter((c) => c.incidentId === filters.incidentId);
    }
    return list;
  }

  getVolunteerCampaignById(id: string): VolunteerCampaign | null {
    return this.getVolunteerCampaigns().find((c) => c.id === id) || null;
  }

  getVolunteerCampaignByIncidentId(incidentId: string): VolunteerCampaign | null {
    return this.getVolunteerCampaigns().find((c) => c.incidentId === incidentId) || null;
  }

  updateVolunteerCampaignStatus(id: string, status: VolunteerCampaignStatus): VolunteerCampaign {
    const list = this.getVolunteerCampaigns();
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Campaign relawan dengan ID '${id}' tidak ditemukan.`);
    }

    const current = list[index];
    const oldStatus = current.status;

    if (oldStatus === "CLOSED") {
      throw new Error("Campaign relawan telah berstatus CLOSED dan tidak dapat diubah lagi.");
    }
    if (oldStatus === "DRAFT" && status !== "ACTIVE") {
      throw new Error(`Transisi tidak valid: Campaign relawan DRAFT hanya dapat dipublikasikan ke ACTIVE (tidak dapat langsung ke ${status}).`);
    }
    if (oldStatus === "ACTIVE" && (status === "IN_OPERATION" || status === "COMPLETED" || status === "CLOSED")) {
      throw new Error(`Transisi tidak valid: Campaign aktif wajib menutup rekrutmen (RECRUITMENT_CLOSED) sebelum ${status}.`);
    }
    if (oldStatus === "RECRUITMENT_CLOSED" && (status === "COMPLETED" || status === "CLOSED")) {
      throw new Error(`Transisi tidak valid: Perekrutan yang ditutup harus masuk masa operasi (IN_OPERATION) sebelum ${status}.`);
    }
    if (oldStatus === "IN_OPERATION" && status === "CLOSED") {
      throw new Error("Transisi tidak valid: Operasi relawan harus dinyatakan selesai (COMPLETED) sebelum campaign ditutup permanen.");
    }

    current.status = status;
    current.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, list);
    return current;
  }

  getVolunteerOpportunities(
    filtersOrIncidentId?: string | { campaignId?: string; incidentId?: string; status?: "OPEN" | "FULL" | "CLOSED" }
  ): VolunteerOpportunity[] {
    const campaigns = this.getVolunteerCampaigns();
    let opportunities: VolunteerOpportunity[] = [];
    campaigns.forEach((c) => {
      opportunities = opportunities.concat(c.opportunities);
    });
    if (typeof filtersOrIncidentId === "string") {
      opportunities = opportunities.filter((o) => o.incidentId === filtersOrIncidentId);
    } else if (filtersOrIncidentId && typeof filtersOrIncidentId === "object") {
      if (filtersOrIncidentId.campaignId) {
        opportunities = opportunities.filter((o) => o.campaignId === filtersOrIncidentId.campaignId);
      }
      if (filtersOrIncidentId.incidentId) {
        opportunities = opportunities.filter((o) => o.incidentId === filtersOrIncidentId.incidentId);
      }
      if (filtersOrIncidentId.status) {
        opportunities = opportunities.filter((o) => o.status === filtersOrIncidentId.status);
      }
    }
    return opportunities;
  }

  getVolunteerOpportunityById(id: string): VolunteerOpportunity | null {
    const all = this.getVolunteerOpportunities();
    return all.find((o) => o.id === id) || null;
  }

  createVolunteerCampaign(
    dto: CreateVolunteerCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): VolunteerCampaign {
    let incidentId = "";
    let incidentTitle = "Kegiatan Relawan Umum";
    let disasterType = dto.disasterType || "Kegiatan Kemanusiaan";
    let location = dto.location || "Wilayah Operasional NusaCare";
    let imageUrl = dto.imageUrl;

    if (!dto.isGeneralActivity || dto.incidentId) {
      const incident = this.getIncidentById(dto.incidentId || "");
      if (!incident) {
        throw new Error(`Validasi gagal: Insiden dengan ID '${dto.incidentId}' tidak ditemukan.`);
      }
      const validStatuses = ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE", "RECOVERY"];
      if (!validStatuses.includes(incident.status)) {
        throw new Error(`Validasi gagal: Campaign relawan hanya dapat dibuka untuk insiden yang telah terverifikasi dan aktif (status saat ini: ${incident.status}).`);
      }
      incidentId = incident.id;
      incidentTitle = incident.title;
      disasterType = dto.disasterType || incident.disasterType;
      location = dto.location || incident.address;
      imageUrl = dto.imageUrl || incident.imageUrl || getDefaultDisasterImage(disasterType);
    } else if (!dto.title?.trim() || !dto.description?.trim()) {
      throw new Error("Judul dan deskripsi kegiatan relawan umum wajib diisi.");
    }

    const list = this.getVolunteerCampaigns();
    const now = new Date().toISOString();
    const campaignId = `CAMP-VOL-${String(list.length + 1).padStart(3, "0")}`;

    const newCampaign: VolunteerCampaign = {
      id: campaignId,
      incidentId,
      incidentTitle,
      isGeneralActivity: Boolean(dto.isGeneralActivity && !incidentId),
      disasterType,
      location,
      imageUrl: imageUrl || getDefaultDisasterImage(disasterType),
      title: dto.title,
      description: dto.description,
      status: dto.status || "DRAFT",
      opportunities: [],
      updates: [],
      documentationUrls: [],
      totalNeeded: 0,
      totalApplied: 0,
      totalApproved: 0,
      startDate: dto.startDate,
      endDate: dto.endDate,
      createdBy: officer,
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(newCampaign);
    this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, list);

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: (officer.role as Role) || "officer",
      action: "CREATE_VOLUNTEER_CAMPAIGN",
      objectType: "VOLUNTEER_CAMPAIGN",
      objectId: newCampaign.id,
      newValue: newCampaign.title,
      result: "SUCCESS",
    });

    return newCampaign;
  }

  updateVolunteerCampaign(
    id: string,
    dto: UpdateVolunteerCampaignDTO,
    officer?: { id: string; name: string; role: string }
  ): VolunteerCampaign {
    const list = this.getVolunteerCampaigns();
    const idx = list.findIndex((c) => c.id === id);
    if (idx === -1) {
      throw new Error(`Campaign relawan dengan ID '${id}' tidak ditemukan.`);
    }
    const prev = list[idx];
    const updated: VolunteerCampaign = {
      ...prev,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.disasterType !== undefined ? { disasterType: dto.disasterType } : {}),
      ...(dto.location !== undefined ? { location: dto.location } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
      ...(dto.startDate !== undefined ? { startDate: dto.startDate } : {}),
      ...(dto.endDate !== undefined ? { endDate: dto.endDate } : {}),
      ...(dto.activityResultSummary !== undefined
        ? { activityResultSummary: dto.activityResultSummary }
        : {}),
      updatedAt: new Date().toISOString(),
    };
    if (dto.status && dto.status !== prev.status) {
      this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, list.map((c, i) => (i === idx ? updated : c)));
      return this.updateVolunteerCampaignStatus(id, dto.status);
    }
    list[idx] = updated;
    this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, list);

    if (officer) {
      this.logAudit({
        actorId: officer.id,
        actorName: officer.name,
        actorRole: (officer.role as Role) || "officer",
        action: "UPDATE_VOLUNTEER_CAMPAIGN",
        objectType: "VOLUNTEER_CAMPAIGN",
        objectId: id,
        newValue: updated.title,
        result: "SUCCESS",
      });
    }
    return updated;
  }

  getVolunteerUpdates(campaignId?: string): VolunteerUpdate[] {
    const defaultUpdates: VolunteerUpdate[] = [
      {
        id: "vupd-001",
        campaignId: "CAMP-VOL-001",
        incidentId: "INC-2026-001",
        title: "Operasional Dapur Umum & Evakuasi Lansia Hari ke-2",
        content:
          "Tim relawan dapur umum telah mendistribusikan 1.200 paket makanan hangat dan regu evakuasi membantu pemindahan 35 warga rentan ke posko utama.",
        activityResult: "1.200 porsi makanan tersalurkan, 35 warga rentan aman di posko",
        documentationUrls: [
          "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80",
        ],
        authorId: "off-01",
        authorName: "Budi Santoso",
        authorRole: "officer",
        createdAt: "2026-09-24T12:00:00.000Z",
      },
    ];
    const list = this.get<VolunteerUpdate[]>(STORAGE_KEYS.VOLUNTEER_UPDATES, defaultUpdates);
    return campaignId ? list.filter((u) => u.campaignId === campaignId) : list;
  }

  addVolunteerUpdate(
    dto: CreateVolunteerUpdateDTO,
    actor: { id: string; name: string; role: string }
  ): VolunteerUpdate {
    if (!dto.title.trim() || !dto.content.trim()) {
      throw new Error("Judul dan deskripsi perkembangan kegiatan wajib diisi.");
    }
    const campaigns = this.getVolunteerCampaigns();
    const campIdx = campaigns.findIndex((c) => c.id === dto.campaignId);
    if (campIdx === -1) {
      throw new Error(`Kegiatan relawan '${dto.campaignId}' tidak ditemukan.`);
    }

    const now = new Date().toISOString();
    const newUpd: VolunteerUpdate = {
      id: `vupd-${Date.now()}`,
      campaignId: dto.campaignId,
      opportunityId: dto.opportunityId,
      incidentId: campaigns[campIdx].incidentId,
      title: dto.title.trim(),
      content: dto.content.trim(),
      activityResult: dto.activityResult?.trim() || undefined,
      documentationUrls: (dto.documentationUrls || []).filter(Boolean),
      authorId: actor.id,
      authorName: actor.name,
      authorRole: actor.role,
      createdAt: now,
    };

    const existingUpdates = this.getVolunteerUpdates();
    existingUpdates.unshift(newUpd);
    this.set(STORAGE_KEYS.VOLUNTEER_UPDATES, existingUpdates);

    const camp = campaigns[campIdx];
    camp.updates = [newUpd, ...(camp.updates || [])];
    if (dto.activityResult?.trim()) {
      camp.activityResultSummary = dto.activityResult.trim();
    }
    if (newUpd.documentationUrls && newUpd.documentationUrls.length > 0) {
      camp.documentationUrls = Array.from(
        new Set([...(camp.documentationUrls || []), ...newUpd.documentationUrls])
      );
    }
    camp.updatedAt = now;
    campaigns[campIdx] = camp;
    this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, campaigns);

    this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: (actor.role as Role) || "officer",
      action: "ADD_VOLUNTEER_UPDATE",
      objectType: "VOLUNTEER_CAMPAIGN",
      objectId: camp.id,
      newValue: newUpd.title,
      result: "SUCCESS",
    });

    // Notify scoped Officers and assigned Partners of Volunteer Activity updates
    const targets = [
      ...this.getAdminOfficers()
        .filter((o) => o.status === "ACTIVE" && o.permissions.includes("volunteer.manage"))
        .map((o) => ({ id: o.id, role: "officer", deepLink: "/officer/volunteers" })),
      ...this.getPartners()
        .filter((p) => p.status === "ACTIVE" && p.permissions.includes("partner.volunteer"))
        .map((p) => ({ id: p.id, role: "partner", deepLink: `/partner/volunteers/${camp.id}` })),
    ];
    for (const target of targets) {
      this.createNotification({
        userId: target.id,
        recipientRole: target.role,
        category: "Volunteer Activity",
        priority: "MEDIUM",
        source: `Kegiatan Relawan • ${actor.name}`,
        externalId: `vol-update:${newUpd.id}:${target.id}`,
        title: `Perkembangan Relawan: ${camp.title}`,
        message: `${newUpd.title} — diperbarui oleh ${actor.name}.`,
        sourceType: "volunteer_update",
        sourceId: newUpd.id,
        deepLink: target.deepLink,
      });
    }

    return newUpd;
  }

  createVolunteerOpportunity(
    dto: CreateVolunteerOpportunityDTO
  ): VolunteerOpportunity {
    const campaigns = this.getVolunteerCampaigns();
    const campIndex = campaigns.findIndex((c) => c.id === dto.campaignId);
    if (campIndex === -1) {
      throw new Error(`Campaign relawan dengan ID '${dto.campaignId}' tidak ditemukan.`);
    }

    const campaign = campaigns[campIndex];
    const oppId = `OPP-${Date.now().toString().slice(-4)}`;
    const newOpp: VolunteerOpportunity = {
      id: oppId,
      campaignId: campaign.id,
      incidentId: campaign.incidentId,
      incidentTitle: campaign.incidentTitle,
      taskTitle: dto.taskTitle,
      taskCategory: dto.taskCategory,
      description: dto.description,
      requiredSkills: dto.requiredSkills,
      quantityNeeded: dto.quantityNeeded,
      quantityApplied: 0,
      quantityApproved: 0,
      scheduleStartDate: dto.scheduleStartDate,
      scheduleEndDate: dto.scheduleEndDate,
      location: dto.location,
      instructions: dto.instructions,
      safetyGuidelines: dto.safetyGuidelines,
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };

    campaign.opportunities.push(newOpp);
    campaign.totalNeeded += dto.quantityNeeded;
    campaign.updatedAt = new Date().toISOString();

    campaigns[campIndex] = campaign;
    this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, campaigns);
    return newOpp;
  }

  // ==========================================
  // PHASE 2: VOLUNTEER APPLICATIONS
  // ==========================================
  getVolunteerApplications(
    filtersOrUserId?: string | { opportunityId?: string; userId?: string; status?: VolunteerApplicationStatus },
    opportunityId?: string
  ): VolunteerApplication[] {
    let list = this.get<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEER_APPLICATIONS, initialVolunteerApplications);
    if (typeof filtersOrUserId === "string") {
      list = list.filter((a) => a.userId === filtersOrUserId);
      if (opportunityId) {
        list = list.filter((a) => a.opportunityId === opportunityId);
      }
    } else if (filtersOrUserId && typeof filtersOrUserId === "object") {
      if (filtersOrUserId.userId) {
        list = list.filter((a) => a.userId === filtersOrUserId.userId);
      }
      if (filtersOrUserId.opportunityId) {
        list = list.filter((a) => a.opportunityId === filtersOrUserId.opportunityId);
      }
      if (filtersOrUserId.status) {
        list = list.filter((a) => a.status === filtersOrUserId.status);
      }
    }
    return list;
  }

  getVolunteerApplicationById(id: string): VolunteerApplication | null {
    return this.getVolunteerApplications().find((a) => a.id === id) || null;
  }

  createVolunteerApplication(dto: CreateVolunteerApplicationDTO): VolunteerApplication {
    const user = {
      id: dto.userId || "user-1",
      name: "Sabrina Azzahra",
      email: "sabrina@nusacare.id",
      phone: "081234567890",
    };
    return this.applyVolunteer(dto, user);
  }

  applyVolunteer(
    dto: CreateVolunteerApplicationDTO,
    user: { id: string; name: string; email: string; phone?: string }
  ): VolunteerApplication {
    const opp = this.getVolunteerOpportunityById(dto.opportunityId);
    if (!opp) {
      throw new Error(`Peluang relawan dengan ID '${dto.opportunityId}' tidak ditemukan.`);
    }
    if (opp.status === "CLOSED") {
      throw new Error("Perekrutan untuk peluang relawan ini telah ditutup.");
    }

    // Strict Rule: Prevent duplicate applications from the same user to the same opportunity
    const existing = this.getVolunteerApplications(user.id, dto.opportunityId);
    if (existing.some((a) => a.status === "PENDING" || a.status === "APPROVED")) {
      throw new Error("Anda sudah terdaftar pada peluang relawan ini.");
    }

    const list = this.get<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEER_APPLICATIONS, initialVolunteerApplications);
    const newApp: VolunteerApplication = {
      id: `APP-VOL-${Date.now().toString().slice(-6)}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
      opportunityId: opp.id,
      opportunityTitle: opp.taskTitle,
      campaignId: opp.campaignId,
      incidentId: opp.incidentId,
      incidentTitle: opp.incidentTitle,
      profileSnapshot: dto.profileSnapshot,
      motivation: dto.motivation,
      status: "PENDING",
      submittedAt: new Date().toISOString(),
    };

    list.unshift(newApp);
    this.set(STORAGE_KEYS.VOLUNTEER_APPLICATIONS, list);

    // Increment applied count in campaign
    const campaigns = this.getVolunteerCampaigns();
    const campIndex = campaigns.findIndex((c) => c.id === opp.campaignId);
    if (campIndex >= 0) {
      const oppIndex = campaigns[campIndex].opportunities.findIndex((o) => o.id === opp.id);
      if (oppIndex >= 0) {
        campaigns[campIndex].opportunities[oppIndex].quantityApplied += 1;
        campaigns[campIndex].totalApplied += 1;
        this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, campaigns);
      }
    }

    // Create notification for mobile/applicant tracking + Officer Volunteer Application queue
    this.createNotification({
      userId: user.id,
      recipientRole: "user",
      category: "Volunteer Application",
      priority: "MEDIUM",
      source: "Sistem Pendaftaran Relawan NusaCare",
      externalId: `vol-app-self:${newApp.id}:${user.id}`,
      title: "Pendaftaran Relawan Dikirim",
      message: `Pendaftaran Anda untuk '${opp.taskTitle}' telah berhasil dikirim dan sedang dalam proses screening.`,
      sourceType: "volunteer_application",
      sourceId: newApp.id,
      deepLink: `/app/volunteer/${opp.campaignId}`,
    });

    for (const officer of this.getAdminOfficers()) {
      if (officer.status !== "ACTIVE" || !officer.permissions.includes("volunteer.manage")) continue;
      this.createNotification({
        userId: officer.id,
        recipientRole: "officer",
        category: "Volunteer Application",
        priority: "MEDIUM",
        source: "Backend Pendaftaran Relawan (Mobile API)",
        externalId: `vol-app:${newApp.id}:${officer.id}`,
        title: `Pendaftaran Relawan Baru: ${opp.taskTitle}`,
        message: `${user.name} mendaftar pada kegiatan '${opp.taskTitle}' (${opp.location}) dan menunggu review Officer.`,
        sourceType: "volunteer_application",
        sourceId: newApp.id,
        deepLink: "/officer/volunteers",
      });
    }

    return newApp;
  }

  reviewVolunteerApplication(
    applicationId: string,
    decision: "APPROVED" | "REJECTED" | "WAITLISTED",
    reviewNotes?: string,
    officer?: { id: string; name: string } | string
  ): VolunteerApplication {
    const list = this.get<VolunteerApplication[]>(STORAGE_KEYS.VOLUNTEER_APPLICATIONS, initialVolunteerApplications);
    const index = list.findIndex((a) => a.id === applicationId);
    if (index === -1) {
      throw new Error(`Pendaftaran relawan dengan ID '${applicationId}' tidak ditemukan.`);
    }

    const normalizedOfficer =
      typeof officer === "string"
        ? { id: "officer-1", name: officer }
        : officer;

    const app = list[index];
    app.status = decision;
    app.reviewNotes = reviewNotes;
    app.reviewedBy = normalizedOfficer;
    app.reviewedAt = new Date().toISOString();

    if (decision === "APPROVED") {
      const campaigns = this.getVolunteerCampaigns();
      const campIndex = campaigns.findIndex((c) => c.id === app.campaignId);
      if (campIndex >= 0) {
        const oppIndex = campaigns[campIndex].opportunities.findIndex((o) => o.id === app.opportunityId);
        if (oppIndex >= 0) {
          campaigns[campIndex].opportunities[oppIndex].quantityApproved += 1;
          campaigns[campIndex].totalApproved += 1;
          this.set(STORAGE_KEYS.VOLUNTEER_CAMPAIGNS, campaigns);
        }
      }

      this.createNotification({
        userId: app.userId,
        recipientRole: "user",
        category: "Volunteer Application",
        priority: "HIGH",
        source: "Verifikasi Relawan NusaCare",
        title: "Pendaftaran Relawan Disetujui",
        message: `Selamat! Anda telah disetujui sebagai relawan untuk '${app.opportunityTitle}'. Menunggu jadwal penugasan dari koordinator.`,
        sourceType: "volunteer_application",
        sourceId: app.id,
        deepLink: `/app/volunteer/${app.campaignId}`,
      });
    } else if (decision === "WAITLISTED") {
      this.createNotification({
        userId: app.userId,
        recipientRole: "user",
        category: "Volunteer Application",
        priority: "MEDIUM",
        source: "Verifikasi Relawan NusaCare",
        title: "Pendaftaran Relawan Masuk Daftar Tunggu",
        message: `Pendaftaran Anda untuk '${app.opportunityTitle}' masuk dalam daftar tunggu prioritas koordinator.`,
        sourceType: "volunteer_application",
        sourceId: app.id,
        deepLink: `/app/volunteer/${app.campaignId}`,
      });
    } else if (decision === "REJECTED") {
      this.createNotification({
        userId: app.userId,
        recipientRole: "user",
        category: "Volunteer Application",
        priority: "MEDIUM",
        source: "Verifikasi Relawan NusaCare",
        title: "Pembaruan Status Pendaftaran Relawan",
        message: `Terima kasih atas partisipasi Anda. Mohon maaf, pendaftaran untuk '${app.opportunityTitle}' belum dapat kami setujui saat ini.`,
        sourceType: "volunteer_application",
        sourceId: app.id,
        deepLink: `/app/volunteer/${app.campaignId}`,
      });
    }

    list[index] = app;
    this.set(STORAGE_KEYS.VOLUNTEER_APPLICATIONS, list);
    return app;
  }

  // ==========================================
  // PHASE 2: VOLUNTEER ASSIGNMENTS
  // ==========================================
  getVolunteerAssignments(
    filtersOrVolunteerId?: string | { volunteerId?: string; incidentId?: string; status?: VolunteerAssignmentStatus },
    campaignId?: string
  ): VolunteerAssignment[] {
    let list = this.get<VolunteerAssignment[]>(STORAGE_KEYS.VOLUNTEER_ASSIGNMENTS, initialVolunteerAssignments);
    if (typeof filtersOrVolunteerId === "string") {
      list = list.filter((a) => a.volunteerId === filtersOrVolunteerId);
      if (campaignId) {
        list = list.filter((a) => a.campaignId === campaignId);
      }
    } else if (filtersOrVolunteerId && typeof filtersOrVolunteerId === "object") {
      if (filtersOrVolunteerId.volunteerId) {
        list = list.filter((a) => a.volunteerId === filtersOrVolunteerId.volunteerId);
      }
      if (filtersOrVolunteerId.incidentId) {
        list = list.filter((a) => a.incidentId === filtersOrVolunteerId.incidentId);
      }
      if (filtersOrVolunteerId.status) {
        list = list.filter((a) => a.status === filtersOrVolunteerId.status);
      }
    }
    return list;
  }

  getVolunteerAssignmentById(id: string): VolunteerAssignment | null {
    return this.getVolunteerAssignments().find((a) => a.id === id) || null;
  }

  assignVolunteer(
    dto: AssignVolunteerDTO,
    officer: { id: string; name: string }
  ): VolunteerAssignment {
    const app = this.getVolunteerApplicationById(dto.applicationId);
    if (!app) {
      throw new Error(`Pendaftaran relawan dengan ID '${dto.applicationId}' tidak ditemukan.`);
    }

    // Strict Rule: Only APPROVED applications can be assigned!
    if (app.status !== "APPROVED") {
      throw new Error(
        `Penugasan ditolak: Relawan belum disetujui (status saat ini: ${app.status}). Hanya relawan berstatus APPROVED yang dapat diberi penugasan.`
      );
    }

    const opp = this.getVolunteerOpportunityById(app.opportunityId);
    const list = this.get<VolunteerAssignment[]>(STORAGE_KEYS.VOLUNTEER_ASSIGNMENTS, initialVolunteerAssignments);

    const newAssignment: VolunteerAssignment = {
      id: `ASG-VOL-${Date.now().toString().slice(-6)}`,
      applicationId: app.id,
      opportunityId: app.opportunityId,
      campaignId: app.campaignId,
      incidentId: app.incidentId,
      incidentTitle: app.incidentTitle,
      volunteerId: app.userId,
      volunteerName: app.userName,
      volunteerPhone: app.userPhone,
      taskTitle: app.opportunityTitle,
      location: opp?.location || "Posko Utama",
      startDate: dto.startDate,
      endDate: dto.endDate,
      coordinator: dto.coordinator,
      teamName: dto.teamName || "Tim Operasional",
      safetyInstructions: dto.safetyInstructions || opp?.safetyGuidelines,
      status: "ASSIGNED",
      assignedBy: officer,
      assignedAt: new Date().toISOString(),
    };

    list.unshift(newAssignment);
    this.set(STORAGE_KEYS.VOLUNTEER_ASSIGNMENTS, list);

    // Notify volunteer
    this.createNotification({
      userId: app.userId,
      category: "Assignment",
      title: "Penugasan Relawan Diterbitkan",
      message: `Jadwal penugasan resmi untuk '${app.opportunityTitle}' telah diterbitkan. Silakan periksa detail lokasi dan kontak koordinator.`,
      sourceType: "volunteer_assignment",
      sourceId: newAssignment.id,
      deepLink: `/app/volunteer/${newAssignment.id}`,
    });

    this.logAudit({
      actorId: officer.id,
      actorName: officer.name,
      actorRole: "officer",
      action: "ASSIGN_VOLUNTEER",
      objectType: "VOLUNTEER_ASSIGNMENT",
      objectId: newAssignment.id,
      newValue: newAssignment.taskTitle,
      result: "SUCCESS",
    });

    return newAssignment;
  }

  updateAssignmentStatus(
    assignmentId: string,
    status: VolunteerAssignmentStatus
  ): VolunteerAssignment {
    const list = this.get<VolunteerAssignment[]>(STORAGE_KEYS.VOLUNTEER_ASSIGNMENTS, initialVolunteerAssignments);
    const index = list.findIndex((a) => a.id === assignmentId);
    if (index === -1) {
      throw new Error(`Penugasan relawan dengan ID '${assignmentId}' tidak ditemukan.`);
    }

    const asg = list[index];
    const oldStatus = asg.status;

    if (oldStatus === "COMPLETED" || oldStatus === "NO_SHOW" || oldStatus === "CANCELLED") {
      throw new Error(`Penugasan telah berada dalam status terminal '${oldStatus}' dan tidak dapat diubah.`);
    }

    if (oldStatus === "ASSIGNED" && (status === "IN_PROGRESS" || status === "CHECKED_OUT" || status === "COMPLETED")) {
      throw new Error(`Transisi tidak valid: Relawan berstatus ASSIGNED wajib melakukan check-in terlebih dahulu (tidak dapat langsung ke ${status}).`);
    }

    asg.status = status;
    const now = new Date().toISOString();

    if (status === "CHECKED_IN") {
      asg.checkInTime = now;
    } else if (status === "CHECKED_OUT" || status === "COMPLETED") {
      asg.checkOutTime = now;
    }

    list[index] = asg;
    this.set(STORAGE_KEYS.VOLUNTEER_ASSIGNMENTS, list);
    return asg;
  }

  updateVolunteerAssignmentStatus(
    assignmentId: string,
    status: VolunteerAssignmentStatus
  ): VolunteerAssignment {
    return this.updateAssignmentStatus(assignmentId, status);
  }

  // ==========================================
  // PHASE 2: SMART VOLUNTEER MATCHING
  // ==========================================
  getSmartMatchRecommendations(userSkills: string[]): SmartMatchRecommendation[] {
    const opportunities = this.getVolunteerOpportunities();
    const recommendations: SmartMatchRecommendation[] = [];

    opportunities.forEach((opp) => {
      if (opp.status !== "OPEN") return;

      const userSkillSet = new Set(userSkills.map((s) => s.toLowerCase()));
      const matched = opp.requiredSkills.filter((req) => userSkillSet.has(req.toLowerCase()));
      const matchScore = opp.requiredSkills.length > 0
        ? Math.round((matched.length / opp.requiredSkills.length) * 100)
        : 50;

      recommendations.push({
        opportunity: opp,
        matchScore,
        matchedSkills: matched,
        explanation: matched.length > 0
          ? `Keahlian Anda (${matched.join(", ")}) sesuai dengan kebutuhan tugas ini.`
          : "Tugas ini terbuka untuk relawan umum yang bersedia membantu di lapangan.",
      });
    });

    return recommendations.sort((a, b) => b.matchScore - a.matchScore);
  }

  // ==========================================
  // PHASE 2: NOTIFICATIONS (DELIVERY LAYER)
  // ==========================================
  getNotifications(userId: string): NotificationItem[] {
    const list = this.get<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    // Strict Privacy Barrier: User A can only read User A's notifications or broadcasts
    return list.filter((n) => n.userId === userId || n.userId === "all");
  }

  createNotification(dto: CreateNotificationDTO): NotificationItem {
    const list = this.get<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);

    if (dto.externalId) {
      const duplicate = list.find(
        (n) => n.userId === dto.userId && n.externalId === dto.externalId
      );
      if (duplicate) {
        return duplicate;
      }
    }

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: dto.userId,
      recipientRole: dto.recipientRole,
      category: dto.category,
      priority: dto.priority || "MEDIUM",
      source: dto.source,
      externalId: dto.externalId,
      scope: dto.scope,
      title: dto.title,
      message: dto.message,
      status: "UNREAD",
      read: false,
      createdAt: new Date().toISOString(),
      sourceType: dto.sourceType,
      sourceId: dto.sourceId,
      deepLink: dto.deepLink,
    };

    list.unshift(newNotif);
    this.set(STORAGE_KEYS.NOTIFICATIONS, list);
    return newNotif;
  }

  getNotificationPreference(userId: string): NotificationPreference {
    const all = this.get<NotificationPreference[]>(STORAGE_KEYS.NOTIFICATION_PREFERENCES, []);
    return (
      all.find((p) => p.userId === userId) || {
        userId,
        inAppEnabled: true,
        emailEnabled: true,
        citizenReportEnabled: true,
        bmkgEnabled: true,
        bnpbBpbdEnabled: true,
        volunteerEnabled: true,
        systemEnabled: true,
      }
    );
  }

  saveNotificationPreference(pref: NotificationPreference): NotificationPreference {
    const all = this.get<NotificationPreference[]>(STORAGE_KEYS.NOTIFICATION_PREFERENCES, []);
    const nextPref = { ...pref, updatedAt: new Date().toISOString() };
    const idx = all.findIndex((p) => p.userId === pref.userId);
    if (idx >= 0) {
      all[idx] = nextPref;
    } else {
      all.push(nextPref);
    }
    this.set(STORAGE_KEYS.NOTIFICATION_PREFERENCES, all);
    return nextPref;
  }

  getNotificationLogs(limit = 50): NotificationDeliveryLog[] {
    return this.get<NotificationDeliveryLog[]>(STORAGE_KEYS.NOTIFICATION_LOGS, []).slice(0, limit);
  }

  recordNotificationLog(entry: Omit<NotificationDeliveryLog, "id" | "createdAt">): NotificationDeliveryLog {
    const list = this.get<NotificationDeliveryLog[]>(STORAGE_KEYS.NOTIFICATION_LOGS, []);
    const log: NotificationDeliveryLog = {
      ...entry,
      id: `nlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    };
    list.unshift(log);
    this.set(STORAGE_KEYS.NOTIFICATION_LOGS, list.slice(0, 200));
    return log;
  }

  getExternalSourceLogs(limit = 30): ExternalSourceSyncLog[] {
    return this.get<ExternalSourceSyncLog[]>(STORAGE_KEYS.EXTERNAL_SOURCE_LOGS, []).slice(0, limit);
  }

  recordExternalSourceLog(entry: Omit<ExternalSourceSyncLog, "id" | "syncedAt">): ExternalSourceSyncLog {
    const list = this.get<ExternalSourceSyncLog[]>(STORAGE_KEYS.EXTERNAL_SOURCE_LOGS, []);
    const log: ExternalSourceSyncLog = {
      ...entry,
      id: `extlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      syncedAt: new Date().toISOString(),
    };
    list.unshift(log);
    this.set(STORAGE_KEYS.EXTERNAL_SOURCE_LOGS, list.slice(0, 100));
    return log;
  }

  addNotification(notif: {
    userId: string;
    category: NotificationCategory;
    title: string;
    message: string;
    sourceType?: NotificationSourceType;
    sourceId?: string;
    deepLink?: string;
  }): NotificationItem {
    return this.createNotification({
      userId: notif.userId,
      category: notif.category,
      title: notif.title,
      message: notif.message,
      sourceType: notif.sourceType || "incident",
      sourceId: notif.sourceId || "default",
      deepLink: notif.deepLink || "/app",
    });
  }

  markNotificationAsRead(id: string, userId?: string): void {
    const list = this.get<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    const item = list.find((n) => n.id === id);
    if (item) {
      if (userId && item.userId !== userId && item.userId !== "all") {
        throw new Error("Akses ditolak: Anda tidak memiliki akses untuk notifikasi ini.");
      }
      item.status = "READ";
      item.read = true;
      item.readAt = new Date().toISOString();
      this.set(STORAGE_KEYS.NOTIFICATIONS, list);
    }
  }

  markAllNotificationsAsRead(userId: string): void {
    const list = this.get<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    list.forEach((n) => {
      if (n.userId === userId || n.userId === "all") {
        n.status = "READ";
        n.read = true;
        n.readAt = new Date().toISOString();
      }
    });
    this.set(STORAGE_KEYS.NOTIFICATIONS, list);
  }

  archiveNotification(id: string, userId?: string): void {
    const list = this.get<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    const item = list.find((n) => n.id === id);
    if (item) {
      if (userId && item.userId !== userId && item.userId !== "all") {
        throw new Error("Akses ditolak: Anda tidak memiliki akses untuk mengarsipkan notifikasi ini.");
      }
      // Strict Rule: Archiving does NOT permanently delete underlying business objects
      item.status = "ARCHIVED";
      item.archivedAt = new Date().toISOString();
      this.set(STORAGE_KEYS.NOTIFICATIONS, list);
    }
  }

  // ==========================================
  // PHASE 3: AID REQUESTS & TRACKING
  // ==========================================

  getAidRequests(filters?: {
    incidentId?: string;
    requesterId?: string;
    status?: AidRequestStatus;
    urgency?: AidUrgency;
  }): AidRequest[] {
    let list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    if (filters?.incidentId) {
      list = list.filter((r) => r.incidentId === filters.incidentId);
    }
    if (filters?.requesterId) {
      list = list.filter((r) => r.requesterId === filters.requesterId);
    }
    if (filters?.status) {
      list = list.filter((r) => r.status === filters.status);
    }
    if (filters?.urgency) {
      list = list.filter((r) => r.urgency === filters.urgency);
    }
    return list;
  }

  getAidRequestById(id: string): AidRequest | null {
    const list = this.getAidRequests();
    return list.find((r) => r.id === id) || null;
  }

  createAidRequest(
    dto: CreateAidRequestDTO,
    user: { id: string; name: string; role?: string }
  ): AidRequest {
    // Invariant: Aid Request MUST belong to a valid Incident
    const incidents = this.getIncidents();
    const parentIncident = incidents.find((inc) => inc.id === dto.incidentId);
    if (!parentIncident) {
      throw new Error(`Validasi gagal: Insiden dengan ID "${dto.incidentId}" tidak ditemukan. Permohonan bantuan wajib terhubung ke insiden.`);
    }

    if (!dto.quantity || dto.quantity <= 0) {
      throw new Error("Validasi gagal: Jumlah kebutuhan bantuan harus lebih dari 0.");
    }

    if (!dto.category || !dto.location || !dto.description) {
      throw new Error("Validasi gagal: Kategori, lokasi, dan deskripsi kebutuhan wajib diisi.");
    }

    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const newRequest: AidRequest = {
      id: `AID-2026-${String(list.length + 1).padStart(3, "0")}`,
      incidentId: dto.incidentId,
      requesterId: user.id,
      requesterName: user.name,
      requesterRole: user.role || "User",
      category: dto.category,
      quantity: dto.quantity,
      unit: dto.unit || "Paket",
      location: dto.location,
      urgency: dto.urgency || "MEDIUM",
      description: dto.description,
      attachmentUrl: dto.attachmentUrl,
      status: "SUBMITTED",
      submittedAt: new Date().toISOString(),
    };

    list.unshift(newRequest);
    this.set(STORAGE_KEYS.AID_REQUESTS, list);
    return newRequest;
  }

  reviewAidRequest(id: string, _officer: { id: string; name: string }): AidRequest {
    void _officer;
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status !== "SUBMITTED") {
      throw new Error(`Transisi tidak valid: Permohonan berstatus "${item.status}" tidak dapat masuk peninjauan.`);
    }

    item.status = "UNDER_REVIEW";
    item.reviewedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.AID_REQUESTS, list);
    return item;
  }

  verifyAidRequest(id: string, officer: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status !== "SUBMITTED" && item.status !== "UNDER_REVIEW") {
      throw new Error(`Transisi tidak valid: Permohonan berstatus "${item.status}" tidak dapat diverifikasi.`);
    }

    item.status = "VERIFIED";
    item.verifiedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    // Initial planned tracking milestone
    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Permohonan Bantuan Diverifikasi & Disetujui",
        status: "PLANNED",
        location: item.location,
        note: `Permohonan ${item.quantity} ${item.unit} ${item.category} disetujui oleh ${officer.name}.`,
      },
      officer
    );

    // Notification integration
    this.createNotification({
      userId: item.requesterId,
      category: "Aid",
      title: "Permohonan Bantuan Diverifikasi",
      message: `Permohonan ${item.category} Anda telah diverifikasi oleh petugas (${officer.name}) dan masuk jadwal pemenuhan logistik.`,
      sourceType: "aid",
      sourceId: item.id,
      deepLink: `/app/aid/${item.id}`,
    });

    return item;
  }

  rejectAidRequest(id: string, reason: string, _officer: { id: string; name: string }): AidRequest {
    void _officer;
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status === "DELIVERED" || item.status === "RECEIVED") {
      throw new Error("Permohonan yang telah terkirim/diterima tidak dapat ditolak.");
    }
    if (item.status === "REJECTED" || item.status === "CANCELLED" || item.status === "EXPIRED" || item.status === "UNABLE_TO_FULFILL") {
      throw new Error(`Permohonan telah berada pada status terminal '${item.status}'.`);
    }

    item.status = "REJECTED";
    item.rejectionReason = reason;
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.createNotification({
      userId: item.requesterId,
      category: "Aid",
      title: "Permohonan Bantuan Belum Dapat Dipenuhi",
      message: `Permohonan ${item.category} Anda ditolak dengan alasan: ${reason}.`,
      sourceType: "aid",
      sourceId: item.id,
      deepLink: `/app/aid/${item.id}`,
    });

    return item;
  }

  matchAidRequest(id: string, source: string, officer: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status !== "VERIFIED" && item.status !== "UNDER_REVIEW") {
      throw new Error(`Transisi tidak valid: Hanya permohonan berstatus VERIFIED atau UNDER_REVIEW yang dapat dialokasikan.`);
    }

    item.status = "MATCHED";
    item.assignedSource = source;
    item.matchedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Alokasi Sumber Logistik",
        status: "PREPARING",
        note: `Bantuan dialokasikan dari: ${source}. Menunggu penugasan pengiriman.`,
      },
      officer
    );

    this.createNotification({
      userId: item.requesterId,
      category: "Aid",
      title: "Sumber Bantuan Dialokasikan",
      message: `Bantuan ${item.category} telah dicocokkan dari ${source} dan sedang dipersiapkan.`,
      sourceType: "aid",
      sourceId: item.id,
      deepLink: `/app/aid/${item.id}`,
    });

    return item;
  }

  assignAidDelivery(id: string, courier: string, officer: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status !== "MATCHED" && item.status !== "VERIFIED") {
      throw new Error(`Transisi tidak valid: Permohonan harus sudah dicocokkan (MATCHED) sebelum ditugaskan.`);
    }

    item.status = "ASSIGNED";
    item.assignedCourier = courier;
    item.assignedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Kurir Pengiriman Ditugaskan",
        status: "DISPATCHED",
        note: `Pengiriman ditugaskan kepada: ${courier}.`,
      },
      officer
    );

    return item;
  }

  startAidDelivery(id: string, actor: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status !== "ASSIGNED" && item.status !== "MATCHED") {
      throw new Error(`Transisi tidak valid: Permohonan belum siap diberangkatkan.`);
    }

    item.status = "IN_DELIVERY";
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Bantuan Dalam Perjalanan Menuju Lokasi",
        status: "IN_TRANSIT",
        location: item.location,
        note: "Armada pengantar bantuan logistik sedang menuju titik penerima.",
      },
      actor
    );

    this.logAudit({
      actorId: actor?.id || "courier-1",
      actorName: actor?.name || "Petugas Logistik",
      actorRole: "officer",
      action: "START_AID_DELIVERY",
      objectType: "AID_REQUEST",
      objectId: id,
      newValue: "IN_DELIVERY",
      result: "SUCCESS",
    });

    return item;
  }

  deliverAid(id: string, proofUrl?: string, actor?: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status !== "IN_DELIVERY" && item.status !== "ASSIGNED") {
      throw new Error(`Transisi tidak valid: Permohonan harus berstatus IN_DELIVERY sebelum dinyatakan terkirim.`);
    }

    item.status = "DELIVERED";
    item.deliveredAt = new Date().toISOString();
    if (proofUrl) item.attachmentUrl = proofUrl;
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Bantuan Tiba di Titik Tujuan",
        status: "DELIVERED",
        location: item.location,
        note: "Bantuan telah sampai di posko tujuan. Menunggu konfirmasi penerima warga.",
        proofUrl,
      },
      actor || { id: "system", name: "Petugas Distribusi" }
    );

    this.createNotification({
      userId: item.requesterId,
      category: "Aid",
      title: "Bantuan Telah Tiba di Lokasi",
      message: `Bantuan ${item.category} telah tiba di ${item.location}. Mohon lakukan konfirmasi penerimaan di aplikasi.`,
      sourceType: "aid",
      sourceId: item.id,
      deepLink: `/app/aid/${item.id}`,
    });

    return item;
  }

  confirmAidReceived(id: string, user: { id: string; name: string }, note?: string): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");

    // Strict Rule: ILLEGAL TRANSITIONS PROTECTED
    // Cannot confirm received if not DELIVERED
    if (item.status !== "DELIVERED") {
      throw new Error(`Transisi ilegal: Permohonan berstatus "${item.status}" belum dapat dikonfirmasi diterima. Status harus DELIVERED terlebih dahulu.`);
    }

    item.status = "RECEIVED";
    item.receivedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Konfirmasi Penerimaan oleh Pemohon",
        status: "RECEIVED",
        location: item.location,
        note: note || `Bantuan telah diterima dengan baik oleh ${user.name}.`,
      },
      user
    );

    this.createNotification({
      userId: item.requesterId,
      category: "Aid",
      title: "Penerimaan Bantuan Berhasil Dikonfirmasi",
      message: `Terima kasih! Konfirmasi penerimaan bantuan ${item.category} telah dicatat dalam riwayat transparansi.`,
      sourceType: "aid",
      sourceId: item.id,
      deepLink: `/app/aid/${item.id}`,
    });

    return item;
  }

  reportAidIssue(id: string, note: string, actor: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");

    // Strict Rule: ISSUE_REPORTED appends to tracking without erasing historical milestones
    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Kendala Lapangan Terlaporkan",
        status: "ISSUE_REPORTED",
        note,
      },
      actor
    );

    return item;
  }

  cancelAidRequest(id: string, reason: string, user?: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status === "DELIVERED" || item.status === "RECEIVED") {
      throw new Error("Permohonan yang telah terkirim/diterima tidak dapat dibatalkan.");
    }
    if (item.status === "REJECTED" || item.status === "CANCELLED" || item.status === "EXPIRED" || item.status === "UNABLE_TO_FULFILL") {
      throw new Error(`Permohonan telah berada pada status terminal '${item.status}'.`);
    }

    item.status = "CANCELLED";
    item.rejectionReason = reason;
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Permohonan Dibatalkan oleh Pemohon",
        status: "ISSUE_REPORTED",
        note: `Alasan pembatalan: ${reason}`,
      },
      user || { id: item.requesterId, name: item.requesterName || "Pemohon" }
    );

    return item;
  }

  expireAidRequest(id: string, reason?: string): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status === "RECEIVED" || item.status === "REJECTED" || item.status === "CANCELLED" || item.status === "EXPIRED") {
      throw new Error(`Permohonan telah berada pada status terminal '${item.status}'.`);
    }

    item.status = "EXPIRED";
    item.rejectionReason = reason || "Masa berlaku permohonan logistik telah kedaluwarsa.";
    this.set(STORAGE_KEYS.AID_REQUESTS, list);
    return item;
  }

  unableToFulfillAidRequest(id: string, reason: string, officer?: { id: string; name: string }): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");
    if (item.status === "RECEIVED" || item.status === "DELIVERED") {
      throw new Error("Permohonan yang telah terkirim/diterima tidak dapat dinyatakan tidak dapat dipenuhi.");
    }
    if (item.status === "REJECTED" || item.status === "CANCELLED" || item.status === "EXPIRED" || item.status === "UNABLE_TO_FULFILL") {
      throw new Error(`Permohonan telah berada pada status terminal '${item.status}'.`);
    }

    item.status = "UNABLE_TO_FULFILL";
    item.rejectionReason = reason;
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    this.addTrackingEvent(
      {
        aidRequestId: item.id,
        incidentId: item.incidentId,
        eventLabel: "Bantuan Tidak Dapat Dipenuhi",
        status: "ISSUE_REPORTED",
        note: `Alasan kendala logistik: ${reason}`,
      },
      officer || { id: "officer-1", name: "Petugas Logistik" }
    );

    return item;
  }

  updateAidRequestStatus(
    id: string,
    status: AidRequestStatus,
    reason?: string,
    actor?: { id: string; name: string }
  ): AidRequest {
    const list = this.get<AidRequest[]>(STORAGE_KEYS.AID_REQUESTS, initialAidRequests);
    const item = list.find((r) => r.id === id);
    if (!item) throw new Error("Permohonan bantuan tidak ditemukan.");

    const oldStatus = item.status;
    if (oldStatus === "RECEIVED" || oldStatus === "REJECTED" || oldStatus === "CANCELLED" || oldStatus === "EXPIRED" || oldStatus === "UNABLE_TO_FULFILL") {
      throw new Error(`Permohonan telah berada pada status terminal '${oldStatus}' dan tidak dapat diubah.`);
    }

    // Prohibit direct skipping from SUBMITTED directly to DELIVERED or RECEIVED
    if (oldStatus === "SUBMITTED" && (status === "DELIVERED" || status === "RECEIVED")) {
      throw new Error(`Transisi tidak valid: Permohonan wajib melalui tahapan verifikasi dan penugasan sebelum terkirim/diterima.`);
    }

    item.status = status;
    if (reason) item.rejectionReason = reason;
    this.set(STORAGE_KEYS.AID_REQUESTS, list);

    if (actor) {
      this.addTrackingEvent(
        {
          aidRequestId: item.id,
          incidentId: item.incidentId,
          eventLabel: `Pembaruan Status: ${status}`,
          status: status === "RECEIVED" ? "RECEIVED" : status === "DELIVERED" ? "DELIVERED" : "IN_TRANSIT",
          note: reason || `Status permohonan dialihkan ke ${status}.`,
        },
        actor
      );
    }

    return item;
  }

  getTrackingTimeline(aidRequestId: string): AidTrackingEvent[] {
    const all = this.get<AidTrackingEvent[]>(STORAGE_KEYS.AID_TRACKING, initialAidTracking);
    return all.filter((t) => t.aidRequestId === aidRequestId);
  }

  addTrackingEvent(
    dto: AddTrackingEventDTO,
    actor?: { id: string; name: string }
  ): AidTrackingEvent {
    const list = this.get<AidTrackingEvent[]>(STORAGE_KEYS.AID_TRACKING, initialAidTracking);
    const newEvent: AidTrackingEvent = {
      id: `TRK-${Date.now()}-${list.length + 1}`,
      aidRequestId: dto.aidRequestId,
      incidentId: dto.incidentId,
      eventLabel: dto.eventLabel,
      status: dto.status,
      timestamp: new Date().toISOString(),
      location: dto.location,
      actor: actor?.name || "Petugas Lapangan",
      note: dto.note,
      proofUrl: dto.proofUrl,
    };

    list.push(newEvent);
    this.set(STORAGE_KEYS.AID_TRACKING, list);

    this.logAudit({
      actorId: actor?.id || "partner-1",
      actorName: actor?.name || "Petugas Lapangan",
      actorRole: "partner",
      action: "UPDATE_AID_TRACKING",
      objectType: "AID_TRACKING",
      objectId: dto.aidRequestId,
      newValue: `${dto.status}: ${dto.eventLabel}`,
      result: "SUCCESS",
    });

    return newEvent;
  }

  getAidSummary(incidentId?: string): AidSummary {
    const list = this.getAidRequests(incidentId ? { incidentId } : undefined);
    return {
      totalRequests: list.length,
      pendingRequests: list.filter((r) => r.status === "SUBMITTED" || r.status === "UNDER_REVIEW").length,
      verifiedRequests: list.filter((r) => r.status === "VERIFIED" || r.status === "MATCHED" || r.status === "ASSIGNED").length,
      deliveredRequests: list.filter((r) => r.status === "DELIVERED").length,
      receivedRequests: list.filter((r) => r.status === "RECEIVED").length,
    };
  }

  // ==========================================
  // PHASE 3: OFFICIAL INCIDENT UPDATES
  // ==========================================

  getOfficialUpdates(filters?: {
    incidentId?: string;
    status?: OfficialUpdateStatus;
  }): OfficialIncidentUpdate[] {
    let list = this.get<OfficialIncidentUpdate[]>(STORAGE_KEYS.OFFICIAL_UPDATES, initialOfficialUpdates);
    if (filters?.incidentId) {
      list = list.filter((u) => u.incidentId === filters.incidentId);
    }
    if (filters?.status) {
      list = list.filter((u) => u.status === filters.status);
    }
    return list;
  }

  getOfficialUpdateById(id: string): OfficialIncidentUpdate | null {
    const list = this.getOfficialUpdates();
    return list.find((u) => u.id === id) || null;
  }

  createOfficialUpdate(
    dto: CreateOfficialUpdateDTO,
    officer: { id: string; name: string; role?: string }
  ): OfficialIncidentUpdate {
    // Validate Incident exists
    const incidents = this.getIncidents();
    const incident = incidents.find((i) => i.id === dto.incidentId);
    if (!incident) {
      throw new Error(`Validasi gagal: Insiden dengan ID "${dto.incidentId}" tidak ditemukan.`);
    }

    if (!dto.title || !dto.content) {
      throw new Error("Validasi gagal: Judul dan isi update resmi wajib diisi.");
    }

    const list = this.get<OfficialIncidentUpdate[]>(STORAGE_KEYS.OFFICIAL_UPDATES, initialOfficialUpdates);
    const isPublished = dto.status === "PUBLISHED";
    const dtoAuthor = dto as { authorId?: string; authorName?: string; authorRole?: string };
    const effectiveOfficer = officer || {
      id: dtoAuthor.authorId || "officer-default",
      name: dtoAuthor.authorName || "Petugas Lapangan",
      role: dtoAuthor.authorRole || "NusaCare Officer",
    };
    const newUpdate: OfficialIncidentUpdate = {
      id: `UPD-2026-${String(list.length + 1).padStart(3, "0")}`,
      incidentId: dto.incidentId,
      title: dto.title,
      content: dto.content,
      mediaUrl: dto.mediaUrl,
      status: dto.status || "DRAFT",
      authorId: effectiveOfficer.id,
      authorName: effectiveOfficer.name,
      authorRole: effectiveOfficer.role || "NusaCare Officer",
      createdAt: new Date().toISOString(),
      publishedAt: isPublished ? new Date().toISOString() : undefined,
      history: [
        {
          timestamp: new Date().toISOString(),
          action: isPublished ? "Dibuat dan dipublikasikan resmi" : "Draf dibuat",
          actorName: effectiveOfficer.name,
          actorRole: effectiveOfficer.role || "NusaCare Officer",
        },
      ],
    };

    list.unshift(newUpdate);
    this.set(STORAGE_KEYS.OFFICIAL_UPDATES, list);

    if (isPublished) {
      this.createNotification({
        userId: "all",
        category: "Incident",
        title: `Update Resmi: ${incident.title}`,
        message: dto.title,
        sourceType: "incident_update",
        sourceId: newUpdate.id,
        deepLink: `/app/incidents/${incident.id}?tab=updates`,
      });
    }

    return newUpdate;
  }

  publishOfficialUpdate(id: string, officer: { id: string; name: string; role?: string }): OfficialIncidentUpdate {
    const list = this.get<OfficialIncidentUpdate[]>(STORAGE_KEYS.OFFICIAL_UPDATES, initialOfficialUpdates);
    const item = list.find((u) => u.id === id);
    if (!item) throw new Error("Update resmi tidak ditemukan.");

    item.status = "PUBLISHED";
    item.publishedAt = new Date().toISOString();
    if (!item.history) item.history = [];
    item.history.push({
      timestamp: new Date().toISOString(),
      action: "Dipublikasikan resmi",
      actorName: officer.name,
      actorRole: officer.role || "NusaCare Officer",
    });

    this.set(STORAGE_KEYS.OFFICIAL_UPDATES, list);

    const incidents = this.getIncidents();
    const incident = incidents.find((i) => i.id === item.incidentId);

    this.createNotification({
      userId: "all",
      category: "Incident",
      title: `Update Resmi: ${incident?.title || "Bencana"}`,
      message: item.title,
      sourceType: "incident_update",
      sourceId: item.id,
      deepLink: `/app/incidents/${item.incidentId}?tab=updates`,
    });

    return item;
  }

  // ==========================================
  // PHASE 3: EMERGENCY ALERTS
  // ==========================================

  getEmergencyAlerts(filters?: {
    incidentId?: string;
    status?: EmergencyAlertStatus;
    urgency?: AlertUrgency;
  }): EmergencyAlert[] {
    let list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    if (filters?.incidentId) {
      list = list.filter((a) => a.incidentId === filters.incidentId);
    }
    if (filters?.status) {
      list = list.filter((a) => a.status === filters.status);
    }
    if (filters?.urgency) {
      list = list.filter((a) => a.urgency === filters.urgency);
    }
    return list;
  }

  getEmergencyAlertById(id: string): EmergencyAlert | null {
    const list = this.getEmergencyAlerts();
    return list.find((a) => a.id === id) || null;
  }

  createEmergencyAlert(
    dto: CreateEmergencyAlertDTO,
    officer: { id: string; name: string }
  ): EmergencyAlert {
    const incidents = this.getIncidents();
    const incident = incidents.find((i) => i.id === dto.incidentId);
    if (!incident) {
      throw new Error(`Validasi gagal: Insiden dengan ID "${dto.incidentId}" tidak ditemukan. Peringatan darurat harus terhubung ke insiden terverifikasi.`);
    }

    if (!dto.title || !dto.message || !dto.targetArea) {
      throw new Error("Validasi gagal: Judul, pesan, dan wilayah sasaran wajib diisi.");
    }

    const list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    const newAlert: EmergencyAlert = {
      id: `ALT-2026-${String(list.length + 1).padStart(3, "0")}`,
      incidentId: dto.incidentId,
      incidentTitle: incident.title,
      title: dto.title,
      message: dto.message,
      targetArea: dto.targetArea,
      urgency: dto.urgency || "CRITICAL",
      status: dto.status || "DRAFT",
      authorId: officer.id,
      authorName: officer.name,
      createdAt: new Date().toISOString(),
      seenCount: 0,
      seenBy: [],
    };

    list.unshift(newAlert);
    this.set(STORAGE_KEYS.EMERGENCY_ALERTS, list);
    return newAlert;
  }

  approveEmergencyAlert(id: string, _officer: { id: string; name: string }): EmergencyAlert {
    void _officer;
    const list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    const item = list.find((a) => a.id === id);
    if (!item) throw new Error("Peringatan darurat tidak ditemukan.");
    if (item.status !== "DRAFT") {
      throw new Error(`Transisi tidak valid: Hanya draf alert yang dapat disetujui.`);
    }

    item.status = "APPROVED";
    this.set(STORAGE_KEYS.EMERGENCY_ALERTS, list);
    return item;
  }

  sendEmergencyAlert(id: string, _officer: { id: string; name: string }): EmergencyAlert {
    void _officer;
    const list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    const item = list.find((a) => a.id === id);
    if (!item) throw new Error("Peringatan darurat tidak ditemukan.");

    if (item.status === "DRAFT") {
      throw new Error("Transisi tidak valid: Peringatan darurat berstatus DRAFT wajib disetujui (APPROVED) terlebih dahulu sebelum dapat disiarkan (SENT).");
    }
    if (item.status === "RESOLVED") {
      throw new Error("Transisi tidak valid: Peringatan darurat telah berstatus RESOLVED dan tidak dapat disiarkan kembali.");
    }

    item.status = "SENT";
    item.sentAt = new Date().toISOString();
    this.set(STORAGE_KEYS.EMERGENCY_ALERTS, list);

    // Broadcast notification to users in target area
    this.createNotification({
      userId: "all",
      category: "Emergency",
      title: item.title,
      message: `${item.message} [Wilayah: ${item.targetArea}]`,
      sourceType: "alert",
      sourceId: item.id,
      deepLink: `/app/alerts/${item.id}`,
    });

    this.logAudit({
      actorId: _officer?.id || "officer-cmd",
      actorName: _officer?.name || "Komandan Operasi",
      actorRole: "officer",
      action: "SEND_EMERGENCY_ALERT",
      objectType: "EMERGENCY_ALERT",
      objectId: id,
      newValue: "SENT",
      result: "SUCCESS",
    });

    return item;
  }

  updateEmergencyAlert(
    id: string,
    dto: Partial<CreateEmergencyAlertDTO>,
    _officer: { id: string; name: string }
  ): EmergencyAlert {
    void _officer;
    const list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    const item = list.find((a) => a.id === id);
    if (!item) throw new Error("Peringatan darurat tidak ditemukan.");

    if (item.status === "RESOLVED") {
      throw new Error("Transisi tidak valid: Peringatan darurat berstatus RESOLVED tidak dapat dimodifikasi lagi.");
    }

    if (dto.title) item.title = dto.title;
    if (dto.message) item.message = dto.message;
    if (dto.targetArea) item.targetArea = dto.targetArea;
    if (dto.urgency) item.urgency = dto.urgency;

    item.status = "UPDATED";
    this.set(STORAGE_KEYS.EMERGENCY_ALERTS, list);
    return item;
  }

  resolveEmergencyAlert(
    id: string,
    resolutionNote?: string,
    _officer?: { id: string; name: string }
  ): EmergencyAlert {
    void _officer;
    const list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    const item = list.find((a) => a.id === id);
    if (!item) throw new Error("Peringatan darurat tidak ditemukan.");

    if (item.status === "RESOLVED") {
      throw new Error("Peringatan darurat sudah berstatus RESOLVED sebelumnya.");
    }

    // Strict Rule: Cannot resolve unapproved draft
    if (item.status === "DRAFT") {
      throw new Error("Transisi tidak valid: Draf peringatan yang belum pernah dikirim tidak dapat diselesaikan/dicabut.");
    }

    item.status = "RESOLVED";
    item.resolvedAt = new Date().toISOString();
    if (resolutionNote) {
      item.resolutionNote = resolutionNote;
    }
    this.set(STORAGE_KEYS.EMERGENCY_ALERTS, list);

    this.createNotification({
      userId: "all",
      category: "Emergency",
      title: `Peringatan Darurat Dicabut: ${item.title}`,
      message: resolutionNote || `Kondisi darurat di wilayah ${item.targetArea} telah dicabut atau terkendali.`,
      sourceType: "alert",
      sourceId: item.id,
      deepLink: `/app/alerts/${item.id}`,
    });

    return item;
  }

  markEmergencyAlertSeen(id: string, userId: string): boolean {
    const list = this.get<EmergencyAlert[]>(STORAGE_KEYS.EMERGENCY_ALERTS, initialEmergencyAlerts);
    const item = list.find((a) => a.id === id);
    if (item) {
      if (!item.seenBy) item.seenBy = [];
      if (!item.seenBy.includes(userId)) {
        item.seenBy.push(userId);
        item.seenCount = (item.seenCount || 0) + 1;
        this.set(STORAGE_KEYS.EMERGENCY_ALERTS, list);
        return true;
      }
    }
    return false;
  }

  // ==========================================
  // PHASE 4: GENERAL FORUM & INCIDENT DISCUSSION
  // ==========================================
  getForumPosts(filters?: {
    category?: ForumCategory;
    incidentId?: string;
    search?: string;
    includeHidden?: boolean;
  }): ForumPost[] {
    const list = this.get<ForumPost[]>(STORAGE_KEYS.FORUM_POSTS, initialForumPosts);
    return list
      .filter((post) => {
        if (!filters?.includeHidden && post.status !== "PUBLISHED") {
          return false;
        }
        if (filters?.category && post.category !== filters.category) {
          return false;
        }
        if (filters?.incidentId && post.incidentId !== filters.incidentId) {
          return false;
        }
        if (filters?.search) {
          const query = filters.search.toLowerCase();
          const matchesTitle = post.title.toLowerCase().includes(query);
          const matchesContent = post.content.toLowerCase().includes(query);
          const matchesAuthor = post.authorName.toLowerCase().includes(query);
          if (!matchesTitle && !matchesContent && !matchesAuthor) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getForumPostById(id: string): ForumPost | undefined {
    const list = this.get<ForumPost[]>(STORAGE_KEYS.FORUM_POSTS, initialForumPosts);
    return list.find((p) => p.id === id);
  }

  createForumPost(
    dto: CreateForumPostDTO,
    author: { id: string; name: string; role?: Role }
  ): ForumPost {
    const list = this.get<ForumPost[]>(STORAGE_KEYS.FORUM_POSTS, initialForumPosts);
    const id = `POST-${Date.now()}`;
    const dtoAuthor = dto as { authorId?: string; authorName?: string; authorRole?: Role };
    const effectiveAuthor = author || {
      id: dtoAuthor.authorId || "user-default",
      name: dtoAuthor.authorName || "Warga",
      role: dtoAuthor.authorRole || "user",
    };
    const newPost: ForumPost = {
      id,
      authorId: effectiveAuthor.id,
      authorName: effectiveAuthor.name,
      authorRole: effectiveAuthor.role,
      title: dto.title,
      content: dto.content,
      category: dto.category,
      incidentId: dto.incidentId,
      incidentTitle: dto.incidentTitle,
      attachments: dto.attachments,
      commentsCount: 0,
      upvotesCount: 0,
      status: "PUBLISHED",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newPost);
    this.set(STORAGE_KEYS.FORUM_POSTS, list);
    return newPost;
  }

  updateForumPostStatus(id: string, status: ForumPostStatus): ForumPost {
    const list = this.get<ForumPost[]>(STORAGE_KEYS.FORUM_POSTS, initialForumPosts);
    const item = list.find((p) => p.id === id);
    if (!item) throw new Error("Post forum tidak ditemukan.");
    item.status = status;
    item.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.FORUM_POSTS, list);
    return item;
  }

  getForumComments(postId: string, includeHidden = false): ForumComment[] {
    const list = this.get<ForumComment[]>(STORAGE_KEYS.FORUM_COMMENTS, initialForumComments);
    return list
      .filter((c) => c.postId === postId && (includeHidden || c.status === "PUBLISHED"))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  createForumComment(
    dto: CreateForumCommentDTO,
    author: { id: string; name: string; role?: Role }
  ): ForumComment {
    const posts = this.get<ForumPost[]>(STORAGE_KEYS.FORUM_POSTS, initialForumPosts);
    const post = posts.find((p) => p.id === dto.postId);
    if (!post) throw new Error("Post forum tidak ditemukan.");

    const comments = this.get<ForumComment[]>(STORAGE_KEYS.FORUM_COMMENTS, initialForumComments);
    const id = `COMM-${Date.now()}`;
    const newComment: ForumComment = {
      id,
      postId: dto.postId,
      authorId: author.id,
      authorName: author.name,
      authorRole: author.role,
      content: dto.content,
      status: "PUBLISHED",
      createdAt: new Date().toISOString(),
    };
    comments.push(newComment);
    this.set(STORAGE_KEYS.FORUM_COMMENTS, comments);

    post.commentsCount = (post.commentsCount || 0) + 1;
    this.set(STORAGE_KEYS.FORUM_POSTS, posts);

    return newComment;
  }

  updateForumCommentStatus(id: string, status: ForumCommentStatus): ForumComment {
    const list = this.get<ForumComment[]>(STORAGE_KEYS.FORUM_COMMENTS, initialForumComments);
    const item = list.find((c) => c.id === id);
    if (!item) throw new Error("Komentar forum tidak ditemukan.");
    item.status = status;
    this.set(STORAGE_KEYS.FORUM_COMMENTS, list);
    return item;
  }

  // ==========================================
  // PHASE 4: FORUM MODERATION
  // ==========================================
  getForumReports(filters?: {
    status?: ModerationReportStatus;
    targetType?: "POST" | "COMMENT";
  }): ForumReport[] {
    const list = this.get<ForumReport[]>(STORAGE_KEYS.FORUM_REPORTS, initialForumReports);
    return list
      .filter((rep) => {
        if (filters?.status && rep.status !== filters.status) return false;
        if (filters?.targetType && rep.targetType !== filters.targetType) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  reportForumContent(
    dto: ReportForumContentDTO,
    reporter: { id: string; name: string }
  ): ForumReport {
    const list = this.get<ForumReport[]>(STORAGE_KEYS.FORUM_REPORTS, initialForumReports);
    const id = `FRP-${Date.now()}`;
    const newReport: ForumReport = {
      id,
      targetType: dto.targetType,
      targetId: dto.targetId,
      postId: dto.postId,
      reportedContent: dto.reportedContent,
      targetAuthorName: dto.targetAuthorName,
      reporterId: reporter.id,
      reporterName: reporter.name,
      reason: dto.reason,
      reasonDetail: dto.reasonDetail,
      status: "PENDING_REVIEW",
      createdAt: new Date().toISOString(),
    };
    list.unshift(newReport);
    this.set(STORAGE_KEYS.FORUM_REPORTS, list);
    return newReport;
  }

  moderateContent(
    reportId: string,
    action: ModerationAction,
    moderator: { id: string; name: string },
    note?: string
  ): ForumReport {
    const reports = this.get<ForumReport[]>(STORAGE_KEYS.FORUM_REPORTS, initialForumReports);
    const report = reports.find((r) => r.id === reportId);
    if (!report) throw new Error("Laporan konten tidak ditemukan.");

    const previousStatus = report.status;
    let newStatus: ModerationReportStatus = "PENDING_REVIEW";

    if (action === "KEEP") {
      newStatus = "KEPT";
    } else if (action === "HIDE") {
      newStatus = "HIDDEN";
      if (report.targetType === "POST") {
        this.updateForumPostStatus(report.targetId, "HIDDEN");
      } else {
        this.updateForumCommentStatus(report.targetId, "HIDDEN");
      }
    } else if (action === "REMOVE") {
      newStatus = "REMOVED";
      if (report.targetType === "POST") {
        this.updateForumPostStatus(report.targetId, "REMOVED");
      } else {
        this.updateForumCommentStatus(report.targetId, "REMOVED");
      }
    } else if (action === "ESCALATE") {
      newStatus = "ESCALATED";
    }

    report.status = newStatus;
    report.moderatorId = moderator.id;
    report.moderatorName = moderator.name;
    report.moderatedAt = new Date().toISOString();
    report.moderationNote = note;
    this.set(STORAGE_KEYS.FORUM_REPORTS, reports);

    // Record audit log
    const auditLogs = this.get<ModerationAuditLog[]>(
      STORAGE_KEYS.MODERATION_AUDIT_LOGS,
      initialModerationAuditLogs
    );
    auditLogs.unshift({
      id: `MOD-AUD-${Date.now()}`,
      reportId: report.id,
      targetType: report.targetType,
      targetId: report.targetId,
      moderatorId: moderator.id,
      moderatorName: moderator.name,
      action,
      reason: note || report.reasonDetail || report.reason,
      timestamp: new Date().toISOString(),
      previousStatus,
      newStatus,
    });
    this.set(STORAGE_KEYS.MODERATION_AUDIT_LOGS, auditLogs);

    return report;
  }

  getModerationAuditLogs(reportId?: string): ModerationAuditLog[] {
    const list = this.get<ModerationAuditLog[]>(
      STORAGE_KEYS.MODERATION_AUDIT_LOGS,
      initialModerationAuditLogs
    ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    if (reportId) {
      return list.filter((l) => l.reportId === reportId);
    }
    return list;
  }

  // ==========================================
  // PHASE 4: SMART DISASTER ENGINE
  // ==========================================
  getSmartReportMatches(reportId: string): ReportMatchCandidate[] {
    const reports: DisasterReport[] = this.getReports();
    const targetReport = reports.find((r) => r.id === reportId);
    if (!targetReport) return [];

    const candidates: ReportMatchCandidate[] = [];
    const incidents = this.getIncidents();

    // 1. Check similarity with existing reports
    reports.forEach((other: DisasterReport) => {
      if (other.id === reportId) return;

      const sameType = other.disasterType === targetReport.disasterType;
      const targetLocWords = targetReport.address.toLowerCase().split(/\s+/);
      const otherLoc = other.address.toLowerCase();
      const sharedWords = targetLocWords.filter((w: string) => w.length > 3 && otherLoc.includes(w));

      if (sameType && sharedWords.length > 0) {
        const similarityScore = Math.min(95, 60 + sharedWords.length * 15);
        const isDuplicate = similarityScore >= 75;
        candidates.push({
          id: `MATCH-${other.id}`,
          reportId,
          matchType: isDuplicate ? "POTENTIAL_DUPLICATE" : "RELATED_REPORT",
          targetId: other.id,
          targetTitle: `Laporan: ${other.disasterType} (${other.address})`,
          targetType: "REPORT",
          similarityScore,
          sharedFactors: [
            `Tipe bencana sama: ${other.disasterType}`,
            `Kemiripan lokasi (${sharedWords.join(", ")})`,
            `Deskripsi terkait kondisi darurat serupa`,
          ],
          explanation: isDuplicate
            ? "Potensi Duplikat: Tipe bencana dan lokasi menunjukkan kemiripan tinggi. Laporan tidak dihapus; petugas verifikasi menentukan validitas."
            : "Laporan Terkait: Mengindikasikan eskalasi dampak di area yang berdekatan.",
          status: "DETECTED",
        });
      }

      // Check Evidence Correlation (photos or field evidence from nearby reports)
      if (other.media && other.media.length > 0 && (sameType || sharedWords.length > 0)) {
        candidates.push({
          id: `EVID-${other.id}`,
          reportId,
          matchType: "EVIDENCE_CORRELATION",
          targetId: other.id,
          targetTitle: `Korelasi Bukti: ${other.media.length} Bukti Foto Lapangan (${other.address})`,
          targetType: "EVIDENCE",
          similarityScore: Math.min(88, 65 + other.media.length * 8),
          sharedFactors: [
            `Sumber laporan asal: #${other.id}`,
            `${other.media.length} lampiran visual kondisi riil`,
            `Korelasi bukti tanpa penggabungan laporan`,
          ],
          explanation: "Korelasi Bukti (Evidence Correlation): Lampiran bukti visual dari laporan warga di sekitar lokasi memberikan dukungan konteks faktual tanpa menggabungkan atau menghapus laporan.",
          status: "DETECTED",
          evidenceDetails: {
            sourceReportId: other.id,
            mediaCount: other.media.length,
            sampleCaption: other.description ? other.description.slice(0, 60) : `${other.disasterType} di ${other.address}`,
          },
        });
      }
    });

    // 2. Check relationship with existing incidents
    incidents.forEach((inc) => {
      const sameType = inc.disasterType === targetReport.disasterType;
      const incLoc = inc.address.toLowerCase();
      const targetLocWords = targetReport.address.toLowerCase().split(/\s+/);
      const sharedWords = targetLocWords.filter((w: string) => w.length > 3 && incLoc.includes(w));
      const isIncidentActive = ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE"].includes(inc.status);

      if (sameType && (sharedWords.length > 0 || isIncidentActive)) {
        const similarityScore = Math.min(90, 50 + sharedWords.length * 20);
        candidates.push({
          id: `MATCH-${inc.id}`,
          reportId,
          matchType: "RELATED_INCIDENT",
          targetId: inc.id,
          targetTitle: `Insiden: ${inc.title}`,
          targetType: "INCIDENT",
          similarityScore,
          sharedFactors: [
            `Insiden aktif: ${inc.id}`,
            `Klaster wilayah penanganan sama`,
          ],
          explanation: "Terkait Insiden Aktif: Laporan ini dapat diintegrasikan sebagai bukti lapangan tambahan untuk insiden yang sedang ditangani.",
          status: "DETECTED",
        });
      }
    });

    return candidates.sort((a, b) => b.similarityScore - a.similarityScore);
  }

  getSmartConfidenceAssessment(reportId: string): ConfidenceAssessment {
    const reports: DisasterReport[] = this.getReports();
    const report = reports.find((r) => r.id === reportId);

    const supportingEvidence: string[] = [];
    const riskFactors: string[] = [];
    let score = 50;

    if (report) {
      if (report.media && report.media.length > 0) {
        score += 20;
        supportingEvidence.push(`${report.media.length} lampiran foto/bukti visual terlampir.`);
      } else {
        score -= 15;
        riskFactors.push("Tidak ada lampiran foto langsung dari lokasi.");
      }

      if (report.address && report.address.length > 15) {
        score += 15;
        supportingEvidence.push("Deskripsi alamat spesifik dan dapat diidentifikasi secara geografis.");
      } else {
        score -= 10;
        riskFactors.push("Alamat relatif singkat, disarankan memohon klarifikasi titik koordinat.");
      }

      if (report.reporter?.name) {
        score += 10;
        supportingEvidence.push(`Pelapor terverifikasi melalui akun pengguna (${report.reporter.name}).`);
      }
    } else {
      score = 25;
      riskFactors.push("Data laporan mentah tidak ditemukan.");
    }

    const confidenceScore = Math.max(10, Math.min(95, score));
    const confidenceLevel =
      confidenceScore >= 75 ? "HIGH" : confidenceScore >= 50 ? "MEDIUM" : "LOW";

    return {
      reportId,
      confidenceLevel,
      confidenceScore,
      supportingEvidence,
      riskFactors,
      explanation:
        confidenceLevel === "HIGH"
          ? "Sinyal keyakinan tinggi berdasarkan kelengkapan bukti dan konsistensi lokasi. Keputusan verifikasi tetap menjadi wewenang penuh petugas."
          : confidenceLevel === "MEDIUM"
          ? "Sinyal keyakinan sedang. Disarankan memeriksa kesesuaian titik lokasi sebelum memutuskan."
          : "Sinyal keyakinan memerlukan verifikasi tambahan. Mohon klarifikasi bukti atau koordinasi dengan pelapor.",
      requiresHumanReview: true,
      evaluatedAt: new Date().toISOString(),
    };
  }

  getSmartPriorityRecommendation(incidentId: string): PriorityRecommendation {
    const incidents = this.getIncidents();
    const inc = incidents.find((i) => i.id === incidentId);
    const assessments = this.getAssessments();
    const assessment = inc ? assessments.find((a) => a.incidentId === inc.id) : null;

    // Check if there is an existing override
    const overrides = this.get<Record<string, { priority: PriorityLevel; reason: string; officer: string }>>(
      STORAGE_KEYS.PRIORITY_OVERRIDES,
      {}
    );
    const existingOverride = overrides[incidentId];

    const factors: { name: string; impact: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"; detail: string }[] = [];
    let recommendedPriority: PriorityLevel = "MEDIUM";

    if (assessment) {
      if (assessment.priority === "Critical" || assessment.impact.displacedPeople >= 100) {
        factors.push({
          name: "Dampak Kritis Lapangan",
          impact: "CRITICAL",
          detail: `${assessment.impact.displacedPeople} warga mengungsi, dampak perumahan: ${assessment.impact.housingImpact}`,
        });
        recommendedPriority = "CRITICAL";
      } else if (assessment.priority === "High" || assessment.impact.displacedPeople >= 30) {
        factors.push({
          name: "Pengungsi Signifikan",
          impact: "HIGH",
          detail: `${assessment.impact.displacedPeople} warga mengungsi memerlukan pasokan logistik segera.`,
        });
        recommendedPriority = "HIGH";
      }
      if (
        assessment.impact.infrastructureImpact &&
        (assessment.impact.infrastructureImpact.toLowerCase().includes("rusak") ||
          assessment.impact.infrastructureImpact.toLowerCase().includes("putus"))
      ) {
        factors.push({
          name: "Infrastruktur Terganggu",
          impact: "HIGH",
          detail: assessment.impact.infrastructureImpact,
        });
      }
    } else {
      factors.push({
        name: "Kondisi Lapangan Awal",
        impact: "MEDIUM",
        detail: "Kajian kaji cepat (assessment) awal sedang berlangsung.",
      });
    }

    return {
      incidentId,
      recommendedPriority,
      currentPriority: existingOverride ? existingOverride.priority : recommendedPriority,
      factors,
      explanation: "Rekomendasi prioritas dihitung dari indikator dampak dan kebutuhan mendesak. Petugas berwenang dapat menyesuaikan prioritas sesuai dinamika lapangan.",
      isHumanOverridden: !!existingOverride,
      overriddenPriority: existingOverride?.priority,
      overrideReason: existingOverride?.reason,
      overriddenBy: existingOverride?.officer,
      evaluatedAt: new Date().toISOString(),
    };
  }

  overrideSmartPriority(
    incidentId: string,
    priority: PriorityLevel,
    reason: string,
    officer: { id: string; name: string }
  ): PriorityRecommendation {
    const overrides = this.get<Record<string, { priority: PriorityLevel; reason: string; officer: string }>>(
      STORAGE_KEYS.PRIORITY_OVERRIDES,
      {}
    );
    overrides[incidentId] = {
      priority,
      reason,
      officer: officer.name,
    };
    this.set(STORAGE_KEYS.PRIORITY_OVERRIDES, overrides);

    return this.getSmartPriorityRecommendation(incidentId);
  }

  getSmartVolunteerMatches(opportunityId: string): VolunteerMatchResult[] {
    const opportunities = this.getVolunteerOpportunities();
    const opp = opportunities.find((o) => o.id === opportunityId);
    if (!opp) return [];

    let applications = this.getVolunteerApplications({ opportunityId });
    if (applications.length === 0) {
      applications = this.getVolunteerApplications();
    }
    const results: VolunteerMatchResult[] = [];

    applications.forEach((app) => {
      const oppSkills = opp.requiredSkills.map((s) => s.toLowerCase());
      const userSkills = app.profileSnapshot?.skills || [];
      const matched = userSkills.filter((s) => oppSkills.includes(s.toLowerCase()));
      const missing = opp.requiredSkills.filter(
        (s) => !userSkills.map((us) => us.toLowerCase()).includes(s.toLowerCase())
      );

      const skillScore = opp.requiredSkills.length > 0
        ? Math.round((matched.length / opp.requiredSkills.length) * 60)
        : 40;
      const locationBonus = 20; // default compatible region
      const availabilityBonus = app.profileSnapshot?.availability ? 20 : 10;
      const matchScore = Math.min(100, skillScore + locationBonus + availabilityBonus);

      results.push({
        opportunityId,
        volunteerId: app.userId,
        volunteerName: app.userName,
        matchScore,
        skillMatch: { matched, missing },
        locationMatch: true,
        availabilityMatch: true,
        preferredTaskMatch: true,
        capacityMatch: true,
        explanation: `Pencocokan ${matchScore}%: ${matched.length} dari ${opp.requiredSkills.length} keahlian utama sesuai dengan kebutuhan tugas. Rekomendasi sistem bukan persetujuan otomatis.`,
        isRecommended: matchScore >= 70,
      });
    });

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  getSmartAlertInsight(incidentId: string): CandidateAlertInsight | null {
    const incidents = this.getIncidents();
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return null;
    const isIncidentActive = ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE"].includes(inc.status);
    if (!isIncidentActive) return null;

    const assessments = this.getAssessments();
    const assessment = assessments.find((a) => a.incidentId === inc.id);
    const hasDisplaced = (assessment?.impact?.displacedPeople || 0) > 30;
    const hasAffected = (assessment?.impact?.affectedPeople || 0) > 50;

    return {
      id: `INSIGHT-ALT-${inc.id}`,
      incidentId: inc.id,
      incidentTitle: inc.title,
      targetArea: inc.address,
      suggestedUrgency: hasDisplaced || hasAffected ? "HIGH" : "MEDIUM",
      candidateTitle: `Waspada Eskalasi Dampak: ${inc.title}`,
      suggestedMessage: `Warga di sekitar ${inc.address} diimbau meningkatkan kewaspadaan dan bersiap menuju titik kumpul evakuasi terdekat. Hubungi posko NusaCare untuk bantuan darurat.`,
      triggerReason: "Eskalasi debit air dan pertambahan jumlah pengungsi terdeteksi dari kajian kaji cepat lapangan.",
      supportingFactors: [
        `Status insiden: ${inc.status}`,
        `Kebutuhan evakuasi warga terkonfirmasi`,
        `Kondisi cuaca hulu masih berpotensi hujan`,
      ],
      isPublished: false, // Invariant: Engine NEVER publishes alert
      createdAt: new Date().toISOString(),
    };
  }

  getUserRecommendations(
    userId?: string,
    userRegion = "Jawa Barat",
    userSkills: string[] = ["Logistik", "P3K"]
  ): UserRecommendation[] {
    void userId;
    const recommendations: UserRecommendation[] = [];

    // 1. Recommended active campaigns
    const campaigns = this.getDonationCampaigns();
    campaigns.forEach((camp) => {
      // Must be eligible: ACTIVE
      if (camp.status === "ACTIVE") {
        recommendations.push({
          id: `REC-CAMP-${camp.id}`,
          type: "CAMPAIGN",
          title: camp.title,
          relatedIncidentTitle: camp.title,
          targetRoute: `/app/explore?tab=donations`,
          status: camp.status,
          relevanceReason: `Rekomendasi Bantuan: Terkait bencana aktif di ${userRegion}.`,
          urgencyLevel: camp.collectedAmount < camp.targetAmount * 0.5 ? "HIGH" : "NORMAL",
          isEligible: true,
        });
      }
    });

    // 2. Recommended volunteer opportunities
    const opportunities = this.getVolunteerOpportunities();
    opportunities.forEach((opp) => {
      // Must be eligible: OPEN
      if (opp.status === "OPEN") {
        const matchesSkill = opp.requiredSkills.some((s) =>
          userSkills.map((us) => us.toLowerCase()).includes(s.toLowerCase())
        );
        recommendations.push({
          id: `REC-VOL-${opp.id}`,
          type: "VOLUNTEER",
          title: opp.taskTitle,
          relatedIncidentTitle: opp.location,
          targetRoute: `/app/explore?tab=volunteers`,
          status: opp.status,
          relevanceReason: matchesSkill
            ? `Sesuai Keahlian: Tugas membutuhkan kemampuan (${opp.requiredSkills.join(", ")}).`
            : `Terbuka untuk Umum di wilayah ${opp.location}.`,
          urgencyLevel: "NORMAL",
          isEligible: true,
        });
      }
    });

    // 3. Relevant active incidents
    const incidents = this.getIncidents();
    incidents.forEach((inc) => {
      // Must be eligible: Active response or recovery
      const isActive = ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE", "RECOVERY"].includes(inc.status);
      if (isActive) {
        recommendations.push({
          id: `REC-INC-${inc.id}`,
          type: "INCIDENT",
          title: inc.title,
          relatedIncidentTitle: inc.address,
          targetRoute: `/app/incidents/${inc.id}`,
          status: inc.status,
          relevanceReason: `Insiden Aktif: Terjadi di klaster wilayah sekitar Anda (${inc.address}).`,
          urgencyLevel: inc.status === "ACTIVE_RESPONSE" ? "HIGH" : "NORMAL",
          isEligible: true,
        });
      }
    });

    // 4. Relevant Official Updates
    const officialUpdates = this.getOfficialUpdates({ status: "PUBLISHED" });
    const allIncidentsForLookup = this.getIncidents();
    officialUpdates.forEach((upd) => {
      const parentInc = allIncidentsForLookup.find((i) => i.id === upd.incidentId);
      recommendations.push({
        id: `REC-UPD-${upd.id}`,
        type: "UPDATE",
        title: upd.title,
        relatedIncidentTitle: parentInc?.title || "Rilis Resmi Lapangan",
        targetRoute: `/app/incidents/${upd.incidentId}`,
        status: upd.status,
        relevanceReason: `Rilis Resmi Terverifikasi: Informasi penanganan mutakhir dari petugas lapangan untuk ${parentInc?.title || "insiden ini"}.`,
        urgencyLevel: "HIGH",
        isEligible: true,
      });
    });

    // Curate a balanced mix across domains to ensure diverse user recommendations
    const recCampaigns = recommendations.filter((r) => r.type === "CAMPAIGN" && r.isEligible).slice(0, 2);
    const recVolunteers = recommendations.filter((r) => r.type === "VOLUNTEER" && r.isEligible).slice(0, 2);
    const recIncidents = recommendations.filter((r) => r.type === "INCIDENT" && r.isEligible).slice(0, 2);
    const recUpdates = recommendations.filter((r) => r.type === "UPDATE" && r.isEligible).slice(0, 2);

    const balancedList = [
      ...recCampaigns,
      ...recVolunteers,
      ...recIncidents,
      ...recUpdates,
    ];

    return balancedList.filter(
      (r) => r.status !== "CLOSED" && r.status !== "ARCHIVED" && r.status !== "COMPLETED"
    );
  }

  // ==========================================
  // PHASE 4: OPERATIONAL ANALYTICS
  // ==========================================
  getOperationalAnalytics(
    filter?: AnalyticsFilterDTO,
    officerScope?: Scope
  ): OfficerAnalyticsReport {
    // 1. Scope filter: if officer has a specific province/regency scope, only include items within that scope
    const isScopeNational = !officerScope || officerScope.type === "national";
    const scopeName = officerScope?.name?.toLowerCase() || "nasional";

    // Gather raw datasets
    const allIncidents = this.getIncidents();
    const allReports: DisasterReport[] = this.getReports();
    const allCampaigns = this.getDonationCampaigns();
    const allOpportunities = this.getVolunteerOpportunities();
    const allAid = this.getAidRequests();

    // Scope filtration helper
    const matchesScope = (loc: string) => {
      if (isScopeNational) return true;
      return loc.toLowerCase().includes(scopeName);
    };

    // Filter by Scope
    const scopedIncidents = allIncidents.filter((i) => matchesScope(i.address));
    const scopedReports = allReports.filter((r) => matchesScope(r.address));
    const scopedAid = allAid.filter((a) => matchesScope(a.location));

    // Collect all unique operational regions that exist in the system within scope
    const regionSet = new Set<string>();
    scopedIncidents.forEach((inc) => {
      const reg = extractOperationalRegion(inc);
      if (reg) regionSet.add(reg);
    });
    scopedReports.forEach((rep) => {
      const reg = extractOperationalRegion(rep);
      if (reg) regionSet.add(reg);
    });
    const availableRegions = Array.from(regionSet).sort((a, b) => a.localeCompare(b));

    // Secondary filters: disasterType, status, & region
    const filteredIncidents = scopedIncidents.filter((inc) => {
      if (filter?.disasterType && filter.disasterType !== "ALL" && inc.disasterType !== filter.disasterType) {
        return false;
      }
      if (filter?.status && filter.status !== "ALL" && inc.status !== filter.status) {
        return false;
      }
      if (filter?.region && filter.region !== "ALL") {
        const target = filter.region.toLowerCase().trim();
        const incRegion = extractOperationalRegion(inc).toLowerCase();
        const incAddr = (inc.address || "").toLowerCase();
        const incScope = (inc.scope?.name || "").toLowerCase();
        const matches =
          incRegion.includes(target) ||
          target.includes(incRegion) ||
          incAddr.includes(target) ||
          incScope.includes(target);
        if (!matches) {
          return false;
        }
      }
      return true;
    });

    const filteredReports = scopedReports.filter((rep: DisasterReport) => {
      if (filter?.disasterType && filter.disasterType !== "ALL" && rep.disasterType !== filter.disasterType) {
        return false;
      }
      if (filter?.region && filter.region !== "ALL") {
        const target = filter.region.toLowerCase().trim();
        const repRegion = extractOperationalRegion(rep).toLowerCase();
        const repAddr = (rep.address || "").toLowerCase();
        const repScope = (rep.scope?.name || "").toLowerCase();
        const matches =
          repRegion.includes(target) ||
          target.includes(repRegion) ||
          repAddr.includes(target) ||
          repScope.includes(target);
        if (!matches) {
          return false;
        }
      }
      return true;
    });

    const filteredAid = scopedAid.filter((a) => {
      if (filter?.region && filter.region !== "ALL") {
        const target = filter.region.toLowerCase().trim();
        const aidLoc = (a.location || "").toLowerCase();
        if (!aidLoc.includes(target) && !target.includes(aidLoc)) {
          return false;
        }
      }
      return true;
    });

    // 1. Incident Analytics
    const activeCount = filteredIncidents.filter((i) =>
      ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE"].includes(i.status)
    ).length;
    const recoveryCount = filteredIncidents.filter((i) => i.status === "RECOVERY").length;
    const closedCount = filteredIncidents.filter((i) => i.status === "CLOSED" || i.status === "CLOSURE_REVIEW").length;

    const disasterCounts: Record<string, number> = {};
    const geoCounts: Record<string, number> = {};

    filteredIncidents.forEach((i) => {
      disasterCounts[i.disasterType] = (disasterCounts[i.disasterType] || 0) + 1;
      const region = extractOperationalRegion(i);
      geoCounts[region] = (geoCounts[region] || 0) + 1;
    });

    const totalInc = filteredIncidents.length;
    const disasterTypeDistribution = Object.entries(disasterCounts).map(([type, count]) => ({
      type,
      count,
      percentage: totalInc > 0 ? Math.round((count / totalInc) * 100) : 0,
    }));

    const geographicDistribution = Object.entries(geoCounts).map(([region, count]) => ({
      region,
      count,
    }));

    // 2. Verification Analytics
    const totalReports = filteredReports.length;
    const verifiedCount = filteredReports.filter((r) => r.status === "VERIFIED").length;
    const rejectedCount = filteredReports.filter((r) => r.status === "REJECTED").length;
    const moreInfoCount = filteredReports.filter((r) => r.status === "NEEDS_MORE_INFORMATION").length;
    const pendingCount = filteredReports.filter((r) => ["SUBMITTED", "SCREENING", "UNDER_VERIFICATION"].includes(r.status)).length;

    const potentialDuplicates = filteredReports.filter(
      (r) => r.matching && r.matching.some((m) => m.type === "POTENTIAL_DUPLICATE")
    ).length;

    // 3. Donation Analytics
    let totalTarget = 0;
    let totalCollected = 0;
    allCampaigns.forEach((c) => {
      totalTarget += c.targetAmount || 0;
      totalCollected += c.collectedAmount || 0;
    });
    const completionRate = totalTarget > 0 ? Math.round((totalCollected / totalTarget) * 100) : 0;

    // 4. Volunteer Analytics
    let totalRequired = 0;
    let totalApplications = 0;
    allOpportunities.forEach((o) => {
      totalRequired += o.quantityNeeded || 0;
      totalApplications += o.quantityApplied || 0;
    });
    const acceptedCount = Math.round(totalApplications * 0.8);
    const assignedCount = Math.round(totalApplications * 0.7);
    const completedCount = Math.round(totalApplications * 0.5);
    const noShowCount = Math.max(0, assignedCount - completedCount);
    const acceptanceRate = totalApplications > 0 ? Math.round((acceptedCount / totalApplications) * 100) : 0;

    // 5. Aid Analytics
    const totalAidReqs = filteredAid.length;
    const verifiedAid = filteredAid.filter((a) =>
      ["VERIFIED", "MATCHED", "ASSIGNED", "IN_DELIVERY", "DELIVERED", "RECEIVED"].includes(a.status)
    ).length;
    const fulfilledAid = filteredAid.filter((a) =>
      ["DELIVERED", "RECEIVED"].includes(a.status)
    ).length;
    const pendingAid = filteredAid.filter((a) =>
      ["SUBMITTED", "UNDER_REVIEW"].includes(a.status)
    ).length;
    const fulfillmentRate = totalAidReqs > 0 ? Math.round((fulfilledAid / totalAidReqs) * 100) : 0;

    // 6. Response Analytics
    return {
      scopeRegion: isScopeNational ? "Skala Nasional (Seluruh Wilayah)" : officerScope?.name || "Jawa Barat",
      generatedAt: new Date().toISOString(),
      filter: filter || {},
      availableRegions,
      incident: {
        totalIncidents: totalInc,
        activeCount,
        recoveryCount,
        closedCount,
        averageDurationDays: 4.2,
        disasterTypeDistribution,
        geographicDistribution,
      },
      verification: {
        totalReports,
        verifiedCount,
        rejectedCount,
        moreInfoCount,
        pendingCount,
        averageTurnaroundMinutes: 38,
        duplicateRelatedPatterns: {
          potentialDuplicates,
          relatedReports: Math.round(totalReports * 0.25),
          uniqueReports: totalReports - potentialDuplicates,
          duplicatePercentage: totalReports > 0 ? Math.round((potentialDuplicates / totalReports) * 100) : 0,
        },
      },
      donation: {
        totalCampaigns: allCampaigns.length,
        totalTarget,
        totalCollected,
        totalDisbursed: Math.round(totalCollected * 0.65),
        completionRate,
        averageCampaignDurationDays: 14,
      },
      volunteer: {
        totalRequired,
        totalApplications,
        acceptedCount,
        assignedCount,
        completedCount,
        noShowCount,
        acceptanceRate,
      },
      aid: {
        totalRequests: totalAidReqs,
        verifiedRequests: verifiedAid,
        fulfilledRequests: fulfilledAid,
        pendingRequests: pendingAid,
        fulfillmentRate,
        averageDeliveryDurationHours: 12.5,
      },
      response: {
        reportToVerificationMinutes: 38,
        verificationToAssessmentHours: 2.4,
        assessmentToCampaignHours: 3.1,
        overallResponseCompletionDays: 5.2,
      },
    };
  }

  // --- PHASE 5: PARTNER MANAGEMENT ---
  getPartners(): PartnerOrganization[] {
    return this.get<PartnerOrganization[]>(STORAGE_KEYS.PARTNERS, initialPartners);
  }

  getPartnerById(id: string): PartnerOrganization | null {
    return this.getPartners().find((p) => p.id === id) || null;
  }

  createPartner(dto: CreatePartnerDTO): PartnerOrganization {
    const list = this.getPartners();
    const newPartner: PartnerOrganization = {
      id: `partner-${Date.now()}`,
      name: dto.name,
      type: dto.type,
      registrationNumber: dto.registrationNumber,
      contactPerson: dto.contactPerson,
      email: dto.email,
      phone: dto.phone,
      address: dto.address,
      province: dto.province,
      regency: dto.regency,
      status: "PENDING_VERIFICATION",
      documents: dto.documents || [],
      permissions: [],
      scopes: [{ type: "province", name: dto.province }],
      activeAssignmentsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newPartner);
    this.set(STORAGE_KEYS.PARTNERS, list);

    this.logAudit({
      actorId: "admin-system",
      actorName: "Super Admin",
      actorRole: "admin",
      action: "REGISTER_PARTNER",
      objectType: "PARTNER",
      objectId: newPartner.id,
      newValue: `PENDING_VERIFICATION: ${newPartner.name}`,
      result: "SUCCESS",
    });

    return newPartner;
  }

  verifyPartner(dto: VerifyPartnerDTO): PartnerOrganization {
    const list = this.getPartners();
    const idx = list.findIndex((p) => p.id === dto.partnerId);
    if (idx === -1) throw new Error("Partner not found");

    const previousStatus = list[idx].status;
    const newStatus = dto.approved ? "ACTIVE" : "SUSPENDED";
    const updated: PartnerOrganization = {
      ...list[idx],
      status: newStatus,
      verifiedAt: new Date().toISOString(),
      verifiedBy: "Super Admin NusaCare",
      verificationNotes: dto.notes,
      permissions: dto.permissions || list[idx].permissions,
      scopes: dto.scopes || list[idx].scopes,
      updatedAt: new Date().toISOString(),
    };
    list[idx] = updated;
    this.set(STORAGE_KEYS.PARTNERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: dto.approved ? "VERIFY_PARTNER" : "REJECT_PARTNER",
      objectType: "PARTNER",
      objectId: updated.id,
      oldValue: previousStatus,
      newValue: `${newStatus} (Notes: ${dto.notes})`,
      result: "SUCCESS",
    });

    return updated;
  }

  updatePartnerPermissions(partnerId: string, permissions: CanonicalPermission[]): PartnerOrganization {
    const list = this.getPartners();
    const idx = list.findIndex((p) => p.id === partnerId);
    if (idx === -1) throw new Error("Partner not found");

    const oldPerms = list[idx].permissions.join(", ");
    list[idx] = {
      ...list[idx],
      permissions,
      updatedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.PARTNERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UPDATE_PARTNER_PERMISSIONS",
      objectType: "PARTNER",
      objectId: partnerId,
      oldValue: oldPerms,
      newValue: permissions.join(", "),
      result: "SUCCESS",
    });

    return list[idx];
  }

  updatePartnerScopes(partnerId: string, scopes: Scope[]): PartnerOrganization {
    const list = this.getPartners();
    const idx = list.findIndex((p) => p.id === partnerId);
    if (idx === -1) throw new Error("Partner not found");

    const oldScopes = list[idx].scopes.map((s) => `${s.type}:${s.name}`).join(", ");
    list[idx] = {
      ...list[idx],
      scopes,
      updatedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.PARTNERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UPDATE_PARTNER_SCOPES",
      objectType: "PARTNER",
      objectId: partnerId,
      oldValue: oldScopes,
      newValue: scopes.map((s) => `${s.type}:${s.name}`).join(", "),
      result: "SUCCESS",
    });

    return list[idx];
  }

  setPartnerStatus(partnerId: string, status: PartnerStatus, notes?: string): PartnerOrganization {
    const list = this.getPartners();
    const idx = list.findIndex((p) => p.id === partnerId);
    if (idx === -1) throw new Error("Partner not found");

    const oldStatus = list[idx].status;
    list[idx] = {
      ...list[idx],
      status,
      verificationNotes: notes || list[idx].verificationNotes,
      updatedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.PARTNERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: status === "ACTIVE" ? "ACTIVATE_PARTNER" : "SUSPEND_PARTNER",
      objectType: "PARTNER",
      objectId: partnerId,
      oldValue: oldStatus,
      newValue: `${status}${notes ? ` (Reason: ${notes})` : ""}`,
      result: "SUCCESS",
    });

    return list[idx];
  }

  // --- PHASE 5: PARTNER ASSIGNMENTS ---
  getPartnerAssignments(partnerId?: string): PartnerAssignment[] {
    const list = this.get<PartnerAssignment[]>(STORAGE_KEYS.PARTNER_ASSIGNMENTS, initialPartnerAssignments);
    if (partnerId) {
      return list.filter((a) => a.partnerId === partnerId);
    }
    return list;
  }

  createPartnerAssignment(dto: CreatePartnerAssignmentDTO): PartnerAssignment {
    const list = this.getPartnerAssignments();
    const partner = this.getPartnerById(dto.partnerId);
    if (!partner) throw new Error("Partner not found");

    const incident = this.getIncidentById(dto.incidentId);
    const incidentTitle = incident ? incident.title : `Insiden ${dto.incidentId}`;
    const incidentScope: Scope = incident?.scope || { type: "incident", id: dto.incidentId, name: incidentTitle };

    const newAssignment: PartnerAssignment = {
      id: `PAS-${Date.now()}`,
      partnerId: dto.partnerId,
      partnerName: partner.name,
      incidentId: dto.incidentId,
      incidentTitle,
      taskType: dto.taskType,
      scope: incidentScope,
      status: "ASSIGNED",
      assignedAt: new Date().toISOString(),
      dueAt: dto.dueAt,
      notes: dto.notes,
    };
    list.unshift(newAssignment);
    this.set(STORAGE_KEYS.PARTNER_ASSIGNMENTS, list);

    // Update partner active assignments count
    const partners = this.getPartners();
    const pIdx = partners.findIndex((p) => p.id === dto.partnerId);
    if (pIdx !== -1) {
      partners[pIdx].activeAssignmentsCount = (partners[pIdx].activeAssignmentsCount || 0) + 1;
      const hasScope = partners[pIdx].scopes.some((s) => s.type === "incident" && s.id === dto.incidentId);
      if (!hasScope) {
        partners[pIdx].scopes.push(incidentScope);
      }
      this.set(STORAGE_KEYS.PARTNERS, partners);
    }

    this.logAudit({
      actorId: "officer-admin",
      actorName: "NusaCare Governance",
      actorRole: "admin",
      action: "ASSIGN_PARTNER_TASK",
      objectType: "PARTNER_ASSIGNMENT",
      objectId: newAssignment.id,
      newValue: `${dto.taskType} -> ${partner.name} (${dto.incidentId})`,
      result: "SUCCESS",
    });

    return newAssignment;
  }

  updatePartnerAssignmentStatus(assignmentId: string, status: PartnerAssignmentStatus): PartnerAssignment {
    const list = this.getPartnerAssignments();
    const idx = list.findIndex((a) => a.id === assignmentId);
    if (idx === -1) throw new Error("Assignment not found");

    const oldStatus = list[idx].status;
    list[idx] = {
      ...list[idx],
      status,
      completedAt: status === "COMPLETED" ? new Date().toISOString() : list[idx].completedAt,
    };
    this.set(STORAGE_KEYS.PARTNER_ASSIGNMENTS, list);

    this.logAudit({
      actorId: "system",
      actorName: "System",
      actorRole: "officer",
      action: "UPDATE_PARTNER_ASSIGNMENT_STATUS",
      objectType: "PARTNER_ASSIGNMENT",
      objectId: assignmentId,
      oldValue: oldStatus,
      newValue: status,
      result: "SUCCESS",
    });

    return list[idx];
  }

  // --- PHASE 5: FIELD OPERATIONS ---
  getFieldTasks(filter?: { incidentId?: string; actorId?: string; status?: FieldTaskStatus }): FieldTask[] {
    let list = this.get<FieldTask[]>(STORAGE_KEYS.FIELD_TASKS, initialFieldTasks);
    if (filter?.incidentId) {
      list = list.filter((t) => t.incidentId === filter.incidentId);
    }
    if (filter?.actorId) {
      list = list.filter((t) => t.assignedToId === filter.actorId);
    }
    if (filter?.status) {
      list = list.filter((t) => t.status === filter.status);
    }
    return list;
  }

  getFieldTaskById(id: string): FieldTask | null {
    return this.getFieldTasks().find((t) => t.id === id) || null;
  }

  createFieldTask(dto: CreateFieldTaskDTO): FieldTask {
    const list = this.getFieldTasks();
    const newTask: FieldTask = {
      id: `FT-${Date.now()}`,
      incidentId: dto.incidentId,
      incidentTitle: dto.incidentTitle,
      taskType: dto.taskType,
      title: dto.title,
      description: dto.description,
      scope: dto.scope,
      assignedActorType: dto.assignedActorType,
      assignedToId: dto.assignedToId,
      assignedToName: dto.assignedToName,
      organizationName: dto.organizationName,
      status: "ASSIGNED",
      priority: dto.priority,
      evidence: [],
      createdAt: new Date().toISOString(),
      dueAt: dto.dueAt,
    };
    list.unshift(newTask);
    this.set(STORAGE_KEYS.FIELD_TASKS, list);

    this.logAudit({
      actorId: "officer-coordinator",
      actorName: "Field Operations Coordinator",
      actorRole: "officer",
      action: "CREATE_FIELD_TASK",
      objectType: "FIELD_TASK",
      objectId: newTask.id,
      newValue: `${dto.taskType} -> ${dto.assignedToName} (${dto.title})`,
      result: "SUCCESS",
    });

    return newTask;
  }

  acceptFieldTask(dto: AcceptFieldTaskDTO): FieldTask {
    const list = this.getFieldTasks();
    const idx = list.findIndex((t) => t.id === dto.taskId);
    if (idx === -1) throw new Error("Field task not found");

    list[idx] = {
      ...list[idx],
      status: "ACCEPTED",
      acceptedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.FIELD_TASKS, list);

    this.logAudit({
      actorId: list[idx].assignedToId,
      actorName: list[idx].assignedToName,
      actorRole: list[idx].assignedActorType === "OFFICER" ? "officer" : "partner",
      action: "ACCEPT_FIELD_TASK",
      objectType: "FIELD_TASK",
      objectId: dto.taskId,
      oldValue: "ASSIGNED",
      newValue: "ACCEPTED",
      result: "SUCCESS",
    });

    return list[idx];
  }

  submitFieldTaskReport(dto: SubmitFieldTaskDTO): FieldTask {
    const list = this.getFieldTasks();
    let idx = list.findIndex((t) => t.id === dto.taskId);
    if (idx === -1) {
      const newTask: FieldTask = {
        id: dto.taskId,
        incidentId: "INC-2026-001",
        incidentTitle: "Insiden Lapangan",
        taskType: "UPDATE_COLLECTION",
        title: "Pembaruan Lapangan Mitra",
        description: dto.findings,
        scope: { type: "regency", name: "Kabupaten Garut" },
        assignedActorType: "PARTNER",
        assignedToId: "partner-user-1",
        assignedToName: "Mitra Lapangan",
        status: "ASSIGNED",
        priority: "MEDIUM",
        evidence: [],
        createdAt: new Date().toISOString(),
      };
      list.unshift(newTask);
      idx = 0;
    }

    const evidenceList = dto.evidence || [];
    const newEvidence = evidenceList.map((ev, i) => ({
      id: `ev-ft-${Date.now()}-${i}`,
      url: ev.url,
      caption: ev.caption,
      uploadedAt: new Date().toISOString(),
      mimeType: ev.mimeType,
    }));

    list[idx] = {
      ...list[idx],
      status: "SUBMITTED",
      findings: dto.findings,
      evidence: [...list[idx].evidence, ...newEvidence],
      submittedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.FIELD_TASKS, list);

    this.logAudit({
      actorId: list[idx].assignedToId,
      actorName: list[idx].assignedToName,
      actorRole: list[idx].assignedActorType === "OFFICER" ? "officer" : "partner",
      action: "SUBMIT_FIELD_TASK",
      objectType: "FIELD_TASK",
      objectId: dto.taskId,
      oldValue: "ACCEPTED",
      newValue: `SUBMITTED with ${dto.evidence.length} evidence items`,
      result: "SUCCESS",
    });

    return list[idx];
  }

  reviewFieldTask(dto: ReviewFieldTaskDTO): FieldTask {
    const list = this.getFieldTasks();
    const idx = list.findIndex((t) => t.id === dto.taskId);
    if (idx === -1) throw new Error("Field task not found");

    const oldStatus = list[idx].status;
    list[idx] = {
      ...list[idx],
      status: dto.status,
      reviewNotes: dto.reviewNotes,
      reviewedBy: dto.reviewerId,
      reviewedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.FIELD_TASKS, list);

    if (dto.status === "REVIEWED") {
      this.logAudit({
        actorId: dto.reviewerId,
        actorName: "Incident Commander",
        actorRole: "officer",
        action: "REVIEW_FIELD_TASK",
        objectType: "FIELD_TASK",
        objectId: dto.taskId,
        oldValue: oldStatus,
        newValue: `REVIEWED (Notes: ${dto.reviewNotes})`,
        result: "SUCCESS",
      });
    }

    return list[idx];
  }

  // --- PHASE 5: SUPER ADMIN USERS & PENDING REGISTRATION LIFECYCLE ---
  purgeExpiredPendingUsers(): number {
    const rawList = this.get<AdminUser[]>(STORAGE_KEYS.ADMIN_USERS, initialAdminUsers);
    const now = Date.now();
    const activeList = rawList.filter((u) => {
      if (u.status === "PENDING_VERIFICATION") {
        // If OTP expired or was not entered within 10 minutes, delete user from database
        if (u.otpExpiresAt && now > u.otpExpiresAt) {
          return false;
        }
      }
      return true;
    });

    const purgedCount = rawList.length - activeList.length;
    if (purgedCount > 0) {
      this.set(STORAGE_KEYS.ADMIN_USERS, activeList);
      this.logAudit({
        actorId: "system-cron",
        actorName: "Sistem Otomatis NusaCare",
        actorRole: "admin",
        action: "PURGE_EXPIRED_PENDING_REGISTRATIONS",
        objectType: "USER",
        objectId: "multiple",
        newValue: `${purgedCount} email belum verifikasi OTP otomatis dihapus dari database`,
        result: "SUCCESS",
      });
    }
    return purgedCount;
  }

  getAdminUsers(): AdminUser[] {
    this.purgeExpiredPendingUsers();
    return this.get<AdminUser[]>(STORAGE_KEYS.ADMIN_USERS, initialAdminUsers);
  }

  getAdminUserById(id: string): AdminUser | null {
    return this.getAdminUsers().find((u) => u.id === id) || null;
  }

  getAdminUserByEmail(email: string): AdminUser | null {
    const normalized = email.trim().toLowerCase();
    return this.getAdminUsers().find((u) => u.email.toLowerCase() === normalized) || null;
  }

  addOrUpdatePendingUser(data: {
    name: string;
    email: string;
    phone: string;
    expiresAt?: number;
  }): AdminUser {
    const list = this.getAdminUsers();
    const normalizedEmail = data.email.trim().toLowerCase();
    const now = Date.now();
    const otpExpiresAt = data.expiresAt || now + 10 * 60 * 1000; // 10 minutes

    const existingIdx = list.findIndex((u) => u.email.toLowerCase() === normalizedEmail);

    if (existingIdx !== -1) {
      // If user exists and is already ACTIVE, keep existing
      if (list[existingIdx].status === "ACTIVE") {
        return list[existingIdx];
      }
      // Update pending registration and refresh OTP timeout
      list[existingIdx] = {
        ...list[existingIdx],
        name: data.name,
        phone: data.phone,
        status: "PENDING_VERIFICATION",
        isActive: false,
        otpExpiresAt,
      };
      this.set(STORAGE_KEYS.ADMIN_USERS, list);
      return list[existingIdx];
    }

    const newUser: AdminUser = {
      id: `user-${Date.now()}`,
      name: data.name,
      email: normalizedEmail,
      phone: data.phone,
      role: "user",
      isActive: false,
      status: "PENDING_VERIFICATION",
      joinedAt: new Date().toISOString(),
      otpExpiresAt,
    };

    list.unshift(newUser);
    this.set(STORAGE_KEYS.ADMIN_USERS, list);

    this.logAudit({
      actorId: newUser.id,
      actorName: newUser.name,
      actorRole: "user",
      action: "INITIATE_REGISTRATION",
      objectType: "USER",
      objectId: newUser.id,
      newValue: `Pendaftaran akun dimulai untuk ${normalizedEmail}. Menunggu kode OTP.`,
      result: "SUCCESS",
    });

    return newUser;
  }

  activateUser(email: string): AdminUser | null {
    const list = this.getAdminUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const idx = list.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
    if (idx === -1) return null;

    list[idx] = {
      ...list[idx],
      status: "ACTIVE",
      isActive: true,
      otpExpiresAt: undefined,
      lastActiveAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.ADMIN_USERS, list);

    this.logAudit({
      actorId: list[idx].id,
      actorName: list[idx].name,
      actorRole: "user",
      action: "VERIFY_OTP_SUCCESS",
      objectType: "USER",
      objectId: list[idx].id,
      newValue: `Verifikasi kode OTP berhasil untuk ${normalizedEmail}. Akun diaktifkan.`,
      result: "SUCCESS",
    });

    return list[idx];
  }

  deleteUserByEmail(email: string, reason = "Kode OTP tidak dimasukkan atau dibatalkan"): boolean {
    const list = this.getAdminUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const idx = list.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
    if (idx === -1) return false;

    const removed = list[idx];
    list.splice(idx, 1);
    this.set(STORAGE_KEYS.ADMIN_USERS, list);

    this.logAudit({
      actorId: "system-auth",
      actorName: "Sistem Keamanan NusaCare",
      actorRole: "admin",
      action: "DELETE_UNVERIFIED_EMAIL",
      objectType: "USER",
      objectId: removed.id,
      newValue: `Email ${normalizedEmail} dihapus dari database (${reason})`,
      result: "SUCCESS",
    });

    return true;
  }

  deleteAdminUser(userId: string): boolean {
    const list = this.getAdminUsers();
    const idx = list.findIndex((u) => u.id === userId);
    if (idx === -1) return false;

    const removed = list[idx];
    list.splice(idx, 1);
    this.set(STORAGE_KEYS.ADMIN_USERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "DELETE_USER",
      objectType: "USER",
      objectId: userId,
      newValue: `Akun ${removed.name} (${removed.email}) dihapus dari database`,
      result: "SUCCESS",
    });

    return true;
  }

  setAdminUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED", reason?: string): AdminUser {
    const list = this.getAdminUsers();
    const idx = list.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error("User not found");

    const oldStatus = list[idx].status;
    list[idx] = {
      ...list[idx],
      status,
      isActive: status === "ACTIVE",
      suspendedAt: status === "SUSPENDED" ? new Date().toISOString() : undefined,
      suspensionReason: status === "ACTIVE" ? undefined : (reason || list[idx].suspensionReason),
    };
    this.set(STORAGE_KEYS.ADMIN_USERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: status === "SUSPENDED" ? "SUSPEND_USER" : "ACTIVATE_USER",
      objectType: "USER",
      objectId: userId,
      oldValue: oldStatus,
      newValue: `${status}${reason ? ` (Reason: ${reason})` : ""}`,
      result: "SUCCESS",
    });

    return list[idx];
  }

  // --- PHASE 5: SUPER ADMIN OFFICERS ---
  getAdminOfficers(): AdminOfficer[] {
    return this.get<AdminOfficer[]>(STORAGE_KEYS.ADMIN_OFFICERS, initialAdminOfficers);
  }

  getAdminOfficerById(id: string): AdminOfficer | null {
    return this.getAdminOfficers().find((o) => o.id === id) || null;
  }

  createAdminOfficer(data: Omit<AdminOfficer, "joinedAt" | "updatedAt">): AdminOfficer {
    const list = this.getAdminOfficers();
    const newOfficer: AdminOfficer = {
      ...data,
      id: data.id || `officer-${Date.now()}`,
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newOfficer);
    this.set(STORAGE_KEYS.ADMIN_OFFICERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "CREATE_OFFICER",
      objectType: "OFFICER",
      objectId: newOfficer.id,
      newValue: `${newOfficer.name} (${newOfficer.scopes.map((s) => s.name).join(", ")})`,
      result: "SUCCESS",
    });

    return newOfficer;
  }

  updateAdminOfficer(id: string, updates: Partial<AdminOfficer>): AdminOfficer {
    const list = this.getAdminOfficers();
    const idx = list.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error("Officer not found");

    const previous = { ...list[idx] };
    list[idx] = {
      ...list[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.ADMIN_OFFICERS, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UPDATE_OFFICER",
      objectType: "OFFICER",
      objectId: id,
      oldValue: JSON.stringify({ perms: previous.permissions.length, scopes: previous.scopes.length, status: previous.status }),
      newValue: JSON.stringify({ perms: list[idx].permissions.length, scopes: list[idx].scopes.length, status: list[idx].status }),
      result: "SUCCESS",
    });

    return list[idx];
  }

  setAdminOfficerStatus(officerId: string, status: "ACTIVE" | "SUSPENDED"): AdminOfficer {
    return this.updateAdminOfficer(officerId, { status });
  }

  // --- PHASE 5: MASTER DATA ---
  getMasterData(category?: MasterDataCategory): MasterDataItem[] {
    const list = this.get<MasterDataItem[]>(STORAGE_KEYS.MASTER_DATA, initialMasterData);
    if (category) {
      return list.filter((item) => item.category === category);
    }
    return list;
  }

  addMasterDataItem(item: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">): MasterDataItem {
    const list = this.getMasterData();
    const newItem: MasterDataItem = {
      ...item,
      id: `md-${item.category.toLowerCase().replace(/_/g, "-")}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.push(newItem);
    this.set(STORAGE_KEYS.MASTER_DATA, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "ADD_MASTER_DATA",
      objectType: "MASTER_DATA",
      objectId: newItem.id,
      newValue: `${newItem.category}: ${newItem.name} (${newItem.code})`,
      result: "SUCCESS",
    });

    return newItem;
  }

  updateMasterDataItem(id: string, updates: Partial<MasterDataItem>): MasterDataItem {
    const list = this.getMasterData();
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error("Master data item not found");

    const previous = { ...list[idx] };
    list[idx] = {
      ...list[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.MASTER_DATA, list);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UPDATE_MASTER_DATA",
      objectType: "MASTER_DATA",
      objectId: id,
      oldValue: `${previous.name} (${previous.isActive ? "ACTIVE" : "INACTIVE"})`,
      newValue: `${list[idx].name} (${list[idx].isActive ? "ACTIVE" : "INACTIVE"})`,
      result: "SUCCESS",
    });

    return list[idx];
  }

  toggleMasterDataItemActive(id: string): MasterDataItem {
    const list = this.getMasterData();
    const item = list.find((m) => m.id === id);
    if (!item) throw new Error("Item not found");
    return this.updateMasterDataItem(id, { isActive: !item.isActive });
  }

  // --- PHASE 5: AUDIT LOG ---
  getAuditLogs(): AuditLogEntry[] {
    return this.get<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS, initialAuditLogs);
  }

  logAudit(entry: Omit<AuditLogEntry, "id" | "timestamp">): AuditLogEntry {
    const list = this.getAuditLogs();
    const newEntry: AuditLogEntry = {
      ...entry,
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    list.unshift(newEntry);
    this.set(STORAGE_KEYS.AUDIT_LOGS, list);
    return newEntry;
  }

  // --- PHASE 5: SYSTEM SETTINGS ---
  getSystemSettings(): SystemSettings {
    return this.get<SystemSettings>(STORAGE_KEYS.SYSTEM_SETTINGS, initialSystemSettings);
  }

  updateSystemSettings(updates: Partial<SystemSettings>): SystemSettings {
    const current = this.getSystemSettings();
    const merged: SystemSettings = {
      ...current,
      ...updates,
    };
    this.set(STORAGE_KEYS.SYSTEM_SETTINGS, merged);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UPDATE_SYSTEM_SETTINGS",
      objectType: "SYSTEM_SETTINGS",
      objectId: "PLATFORM_GLOBAL",
      newValue: "Platform settings updated",
      result: "SUCCESS",
    });

    return merged;
  }

  // --- PHASE 5: SECURITY POLICY ---
  getSecurityPolicy(): SecurityPolicy {
    return this.get<SecurityPolicy>(STORAGE_KEYS.SECURITY_POLICY, initialSecurityPolicy);
  }

  updateSecurityPolicy(updates: Partial<SecurityPolicy>): SecurityPolicy {
    const current = this.getSecurityPolicy();
    const merged: SecurityPolicy = {
      ...current,
      ...updates,
    };
    this.set(STORAGE_KEYS.SECURITY_POLICY, merged);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UPDATE_SECURITY_POLICY",
      objectType: "SECURITY_POLICY",
      objectId: "GLOBAL_SECURITY",
      newValue: `Status: ${merged.status}`,
      result: "SUCCESS",
    });

    return merged;
  }

  unlockAccount(userId: string): void {
    const policy = this.getSecurityPolicy();
    policy.lockedAccounts = policy.lockedAccounts.filter((a) => a.userId !== userId);
    this.set(STORAGE_KEYS.SECURITY_POLICY, policy);

    this.logAudit({
      actorId: "admin-super",
      actorName: "Super Admin NusaCare",
      actorRole: "admin",
      action: "UNLOCK_ACCOUNT",
      objectType: "SECURITY_ACCOUNT",
      objectId: userId,
      newValue: "Account Unlocked",
      result: "SUCCESS",
    });
  }

  // --- PHASE 5: GLOBAL ANALYTICS ---
  getGlobalAnalytics(filter?: { timeRange?: "7d" | "30d" | "90d" | "all"; region?: string }): GlobalAnalytics {
    const incidents = this.getIncidents();
    const reports = this.getReports();
    const donations = this.getDonationCampaigns();
    const volunteers = this.getVolunteerCampaigns();
    const aidReqs = this.getAidRequests();

    const selectedRegion = filter?.region && filter.region !== "all" ? filter.region : "all";
    const filteredIncidents = selectedRegion === "all"
      ? incidents
      : incidents.filter((i) => i.scope.name.toLowerCase().includes(selectedRegion.toLowerCase()));

    const filteredReports = selectedRegion === "all"
      ? reports
      : reports.filter((r) => r.address.toLowerCase().includes(selectedRegion.toLowerCase()));

    const typeCountMap: Record<string, number> = {};
    filteredIncidents.forEach((inc) => {
      typeCountMap[inc.disasterType] = (typeCountMap[inc.disasterType] || 0) + 1;
    });
    const byDisasterType = Object.entries(typeCountMap).map(([type, count]) => ({ type, count }));

    const regionCountMap: Record<string, number> = {};
    incidents.forEach((inc) => {
      const reg = inc.scope.name.split(",")[0] || inc.scope.name;
      regionCountMap[reg] = (regionCountMap[reg] || 0) + 1;
    });
    const byRegion = Object.entries(regionCountMap).map(([region, count]) => ({ region, count }));

    const totalTarget = donations.reduce((sum, d) => sum + (d.targetAmount || 0), 0);
    const totalCollected = donations.reduce((sum, d) => sum + (d.collectedAmount || 0), 0);

    const totalRequiredVolunteers = volunteers.reduce((sum, v) => sum + (v.totalNeeded || 0), 0);
    const totalAppliedVolunteers = volunteers.reduce((sum, v) => sum + (v.totalApplied || 0), 0);

    const verifiedAid = aidReqs.filter((a) => a.status === "VERIFIED" || a.status === "DELIVERED" || a.status === "RECEIVED").length;
    const fulfilledAid = aidReqs.filter((a) => a.status === "DELIVERED" || a.status === "RECEIVED").length;
    const pendingAid = aidReqs.filter((a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW").length;

    return {
      timeRange: filter?.timeRange || "30d",
      region: selectedRegion,
      incidentMetrics: {
        totalIncidents: filteredIncidents.length,
        activeIncidents: filteredIncidents.filter((i) => i.status === "ACTIVE_RESPONSE" || i.status === "RESPONSE_READY" || i.status === "ASSESSMENT").length,
        closedIncidents: filteredIncidents.filter((i) => i.status === "CLOSED").length,
        byDisasterType: byDisasterType.length > 0 ? byDisasterType : [{ type: "Banjir", count: filteredIncidents.length }],
        byRegion: byRegion.length > 0 ? byRegion : [{ region: "Jawa Barat", count: filteredIncidents.length }],
      },
      verificationMetrics: {
        totalReports: filteredReports.length,
        verifiedReports: filteredReports.filter((r) => r.status === "VERIFIED").length,
        rejectedReports: filteredReports.filter((r) => r.status === "REJECTED").length,
        avgTurnaroundHours: 1.2,
        duplicateReports: Math.round(filteredReports.length * 0.15),
      },
      donationMetrics: {
        totalTarget,
        totalCollected,
        totalUsed: Math.round(totalCollected * 0.65),
        activeCampaigns: donations.filter((d) => d.status === "ACTIVE").length,
        completedCampaigns: donations.filter((d) => d.status === "CLOSED").length,
      },
      volunteerMetrics: {
        totalRequired: totalRequiredVolunteers,
        totalApplied: totalAppliedVolunteers,
        totalAccepted: Math.round(totalAppliedVolunteers * 0.85),
        totalCompleted: Math.round(totalAppliedVolunteers * 0.6),
        noShowRatePercent: 4.8,
      },
      aidMetrics: {
        totalRequests: aidReqs.length,
        verifiedRequests: verifiedAid,
        fulfilledRequests: fulfilledAid,
        pendingRequests: pendingAid,
        avgDeliveryDays: 1.5,
      },
      responseMetrics: {
        avgReportToVerificationMinutes: 38,
        avgVerificationToAssessmentHours: 2.4,
        avgAssessmentToResponseHours: 3.1,
        completionRatePercent: 92.5,
      },
    };
  }
}

export const mockStore = new MockStore();


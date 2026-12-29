import { Scope } from "./role";

export type DisasterType =
  | "Banjir"
  | "Gempa Bumi"
  | "Tanah Longsor"
  | "Kebakaran Hutan"
  | "Erupsi Gunung Api"
  | "Cuaca Ekstrim"
  | "Tsunami"
  | "Gelombang Pasang"
  | "Kekeringan"
  | "Lainnya";

export type ReportImpact =
  | "Rumah rusak"
  | "Rumah hancur"
  | "Jalan rusak"
  | "Jembatan rusak"
  | "Fasilitas umum rusak"
  | "Listrik terganggu"
  | "Komunikasi terganggu"
  | "Kendaraan rusak"
  | "Lahan pertanian rusak"
  | "Lainnya";

export type ReportStatus =
  | "SUBMITTED"
  | "SCREENING"
  | "UNDER_VERIFICATION"
  | "NEEDS_MORE_INFORMATION"
  | "EVIDENCE_SUBMITTED"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED"
  | "CLOSED_PENDING_EVIDENCE";

export interface AddressValidation {
  isRecognized: boolean;
  standardizedAddress?: string;
  province?: string;
  regency?: string;
  district?: string;
  village?: string;
  notes?: string;
}

export interface ScreeningResult {
  addressValidation: AddressValidation;
  evidenceCompleteness: "COMPLETE" | "PARTIAL" | "INSUFFICIENT";
  potentialDuplicateCount: number;
  relatedReportCount: number;
  relatedIncidentCount: number;
  confidenceScore?: number; // 0 - 100 Smart Engine confidence signal
  signalNotes?: string[];
}

export type MatchType =
  | "NO_MATCH"
  | "POTENTIAL_DUPLICATE"
  | "RELATED_REPORT"
  | "RELATED_INCIDENT";

export interface ReportMatch {
  id: string;
  type: MatchType;
  targetId: string;
  targetTitle: string;
  disasterType: DisasterType;
  location: string;
  similarityScore: number;
  explanation: string;
}

export type EvidenceType =
  | "PRIMARY"
  | "DUPLICATE"
  | "RELATED"
  | "ADDITIONAL"
  | "FIELD_VERIFICATION";

export interface ReportEvidence {
  id: string;
  reportId: string;
  type: EvidenceType;
  source: string; // Citizen reporter name or Partner name
  mediaUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  createdAt: string;
  visibility: "PUBLIC" | "RESTRICTED" | "INTERNAL";
  caption?: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  actor: string;
  status: ReportStatus | string;
}

export type VerifiedLevel = "RENDAH" | "TINGGI" | "WASPADA";
export type PublishedTarget = "NONE" | "ACTIVE_INCIDENT" | "EMERGENCY_ALERT";

export interface VerificationCase {
  id: string;
  reportId: string;
  status: ReportStatus;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  evidenceSummary: string;
  requestedEvidence?: string;
  deadline?: string;
  decision?: "VERIFIED" | "NEEDS_MORE_INFORMATION" | "REJECTED";
  decisionReason?: string;
  decidedAt?: string;
  createdIncidentId?: string;
  verifiedLevel?: VerifiedLevel;
  publishedTo?: PublishedTarget;
  emergencyAlertId?: string;
  evacuationInstruction?: string;
}

export interface DisasterReport {
  id: string;
  title?: string;
  reporter: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  reporterId?: string;
  reporterName?: string;
  reporterEmail?: string;
  reporterPhone?: string;
  location?: {
    province?: string;
    city?: string;
    district?: string;
    village?: string;
    address?: string;
  };
  victimCount?: number;
  photos?: string[];
  disasterType: DisasterType;
  occurredAt: string;
  address: string;
  description: string;
  impacts: ReportImpact[];
  media: ReportEvidence[];
  status: ReportStatus;
  scope: Scope;
  screening: ScreeningResult;
  matching: ReportMatch[];
  verificationCase?: VerificationCase;
  verifiedLevel?: VerifiedLevel;
  publishedTo?: PublishedTarget;
  incidentId?: string;
  emergencyAlertId?: string;
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportDTO {
  disasterType: DisasterType;
  occurredAt: string;
  address: string;
  description: string;
  impacts: ReportImpact[];
  mediaFiles: {
    fileName: string;
    fileSize: number;
    mimeType: string;
    mediaUrl: string;
  }[];
}

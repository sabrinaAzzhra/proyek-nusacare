/**
 * NusaCare Phase 3: Aid Domain Types
 * Locked according to Master Concept & Frontend PRD
 */

export const AID_CATEGORIES = [
  "Makanan Siap Saji",
  "Air Bersih & Minum",
  "Obat & Medis",
  "Tenda & Terpal",
  "Pakaian & Selimut",
  "Sanitasi & Kebersihan",
  "Perlengkapan Bayi",
  "Logistik Khusus",
] as const;

export type AidCategory = (typeof AID_CATEGORIES)[number];

export type AidUrgency = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type AidRequestStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "NEEDS_INFO"
  | "VERIFIED"
  | "MATCHED"
  | "ASSIGNED"
  | "IN_DELIVERY"
  | "DELIVERED"
  | "RECEIVED"
  | "REJECTED"
  | "CANCELLED"
  | "EXPIRED"
  | "UNABLE_TO_FULFILL";

export type AidTrackingStatus =
  | "PLANNED"
  | "PREPARING"
  | "DISPATCHED"
  | "IN_TRANSIT"
  | "ARRIVED"
  | "DELIVERED"
  | "RECEIVED"
  | "ISSUE_REPORTED";

export interface AidRequest {
  id: string;
  incidentId: string;
  requesterId: string;
  requesterName: string;
  requesterRole: string; // "User" | "Petugas Lapangan" | "Mitra Relawan" | "Perwakilan Komunitas"
  category: AidCategory;
  quantity: number;
  unit: string;
  location: string;
  urgency: AidUrgency;
  description: string;
  attachmentUrl?: string;
  status: AidRequestStatus;
  rejectionReason?: string;
  assignedSource?: string;
  assignedCourier?: string;
  assignedVolunteerId?: string;
  submittedAt: string;
  reviewedAt?: string;
  verifiedAt?: string;
  matchedAt?: string;
  assignedAt?: string;
  deliveredAt?: string;
  receivedAt?: string;
}

export interface CreateAidRequestDTO {
  incidentId: string;
  category: AidCategory;
  quantity: number;
  unit: string;
  location: string;
  urgency: AidUrgency;
  description: string;
  attachmentUrl?: string;
}

export interface AidTrackingEvent {
  id: string;
  aidRequestId: string;
  incidentId: string;
  eventLabel: string;
  status: AidTrackingStatus;
  timestamp: string;
  location?: string;
  actor: string;
  note?: string;
  proofUrl?: string;
}

export interface AddTrackingEventDTO {
  aidRequestId: string;
  incidentId: string;
  eventLabel: string;
  status: AidTrackingStatus;
  location?: string;
  note?: string;
  proofUrl?: string;
}

export interface AidSummary {
  totalRequests: number;
  pendingRequests: number;
  verifiedRequests: number;
  deliveredRequests: number;
  receivedRequests: number;
}

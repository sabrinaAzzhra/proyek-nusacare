/**
 * NusaCare Phase 3: Official Incident Update Domain Types
 * Locked according to Master Concept & Frontend PRD
 */

export type OfficialUpdateStatus = "DRAFT" | "PUBLISHED";

export interface UpdateHistoryEntry {
  timestamp: string;
  action: string;
  actorName: string;
  actorRole: string;
}

export interface OfficialIncidentUpdate {
  id: string;
  incidentId: string;
  title: string;
  content: string;
  mediaUrl?: string;
  status: OfficialUpdateStatus;
  authorId: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  publishedAt?: string;
  history?: UpdateHistoryEntry[];
}

export interface CreateOfficialUpdateDTO {
  incidentId: string;
  title: string;
  content: string;
  mediaUrl?: string;
  status?: OfficialUpdateStatus;
}

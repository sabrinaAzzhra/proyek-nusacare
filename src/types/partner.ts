import { CanonicalPermission, Scope } from "@/types/role";

export type PartnerStatus = "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";

export type PartnerOrgType =
  | "NGO"
  | "MEDICAL"
  | "LOGISTICS"
  | "SEARCH_AND_RESCUE"
  | "CORPORATE"
  | "GOVERNMENT_AGENCY";

export interface PartnerDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
}

export interface PartnerOrganization {
  id: string;
  name: string;
  type: PartnerOrgType;
  registrationNumber: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  province: string;
  regency?: string;
  status: PartnerStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  verificationNotes?: string;
  documents: PartnerDocument[];
  permissions: CanonicalPermission[];
  scopes: Scope[];
  activeAssignmentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type PartnerTaskType =
  | "VERIFICATION"
  | "ASSESSMENT"
  | "VOLUNTEER"
  | "DISTRIBUTION"
  | "FIELD_UPDATE"
  | "MAP_MONITORING";

export type PartnerAssignmentStatus = "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "REVOKED";

export interface PartnerAssignment {
  id: string;
  partnerId: string;
  partnerName: string;
  incidentId: string;
  incidentTitle: string;
  taskType: PartnerTaskType;
  scope: Scope;
  status: PartnerAssignmentStatus;
  assignedAt: string;
  dueAt?: string;
  completedAt?: string;
  notes?: string;
}

export interface CreatePartnerDTO {
  name: string;
  type: PartnerOrgType;
  registrationNumber: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  province: string;
  regency?: string;
  documents?: PartnerDocument[];
}

export interface VerifyPartnerDTO {
  partnerId: string;
  approved: boolean;
  notes: string;
  permissions?: CanonicalPermission[];
  scopes?: Scope[];
}

export interface CreatePartnerAssignmentDTO {
  partnerId: string;
  incidentId: string;
  taskType: PartnerTaskType;
  notes?: string;
  dueAt?: string;
}

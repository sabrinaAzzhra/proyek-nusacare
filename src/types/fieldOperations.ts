import { Scope } from "@/types/role";

export type FieldTaskType =
  | "VERIFICATION"
  | "ASSESSMENT"
  | "MONITORING"
  | "DISTRIBUTION"
  | "UPDATE_COLLECTION";

export type FieldTaskStatus =
  | "ASSIGNED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "REVIEWED"
  | "REJECTED";

export type FieldActorType = "OFFICER" | "PARTNER";

export interface FieldTaskEvidence {
  id: string;
  url: string;
  caption: string;
  uploadedAt: string;
  mimeType: string;
}

export interface FieldTask {
  id: string;
  incidentId: string;
  incidentTitle: string;
  taskType: FieldTaskType;
  title: string;
  description: string;
  scope: Scope;
  assignedActorType: FieldActorType;
  assignedToId: string;
  assignedToName: string;
  organizationName?: string;
  status: FieldTaskStatus;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  evidence: FieldTaskEvidence[];
  findings?: string;
  reviewNotes?: string;
  reviewedBy?: string;
  createdAt: string;
  dueAt?: string;
  acceptedAt?: string;
  submittedAt?: string;
  reviewedAt?: string;
}

export interface CreateFieldTaskDTO {
  incidentId: string;
  incidentTitle: string;
  taskType: FieldTaskType;
  title: string;
  description: string;
  assignedActorType: FieldActorType;
  assignedToId: string;
  assignedToName: string;
  organizationName?: string;
  scope: Scope;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueAt?: string;
}

export interface AcceptFieldTaskDTO {
  taskId: string;
}

export interface SubmitFieldTaskDTO {
  taskId: string;
  findings: string;
  evidence: { url: string; caption: string; mimeType: string }[];
}

export interface ReviewFieldTaskDTO {
  taskId: string;
  status: "REVIEWED" | "REJECTED";
  reviewNotes: string;
  reviewerId: string;
}

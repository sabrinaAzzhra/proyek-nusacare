export type VolunteerCampaignStatus =
  | "DRAFT"
  | "ACTIVE"
  | "RECRUITMENT_CLOSED"
  | "IN_OPERATION"
  | "COMPLETED"
  | "CLOSED";

export type VolunteerTaskCategory =
  | "Distribusi Logistik"
  | "Dapur Umum"
  | "Medis & P3K"
  | "Evakuasi & Search"
  | "Psikososial"
  | "Dokumentasi & Posko"
  | "Driver & Transportasi"
  | "Lainnya";

export interface VolunteerOpportunity {
  id: string;
  campaignId: string;
  incidentId: string;
  incidentTitle: string;
  taskTitle: string;
  taskCategory: VolunteerTaskCategory;
  description: string;
  requiredSkills: string[];
  quantityNeeded: number;
  quantityApplied: number;
  quantityApproved: number;
  scheduleStartDate: string;
  scheduleEndDate: string;
  location: string;
  instructions: string;
  safetyGuidelines: string;
  status: "OPEN" | "FULL" | "CLOSED";
  createdAt: string;
}

export interface VolunteerUpdate {
  id: string;
  campaignId: string;
  opportunityId?: string;
  incidentId?: string;
  title: string;
  content: string;
  activityResult?: string;
  documentationUrls?: string[];
  authorId: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
}

export interface VolunteerCampaign {
  id: string;
  incidentId: string;
  incidentTitle: string;
  isGeneralActivity?: boolean;
  disasterType?: string;
  location?: string;
  imageUrl?: string;
  title: string;
  description: string;
  status: VolunteerCampaignStatus;
  opportunities: VolunteerOpportunity[];
  updates?: VolunteerUpdate[];
  documentationUrls?: string[];
  activityResultSummary?: string;
  totalNeeded: number;
  totalApplied: number;
  totalApproved: number;
  startDate: string;
  endDate: string;
  createdBy: {
    id: string;
    name: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export type VolunteerApplicationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "WAITLISTED";

export interface VolunteerProfileSnapshot {
  skills: string[];
  experience: string;
  experienceSummary?: string;
  availability: string;
  preferredTasks: string[];
  emergencyContact?: string;
}

export interface VolunteerApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  opportunityId: string;
  opportunityTitle: string;
  campaignId: string;
  incidentId: string;
  incidentTitle: string;
  profileSnapshot: VolunteerProfileSnapshot;
  motivation?: string;
  status: VolunteerApplicationStatus;
  reviewedBy?: {
    id: string;
    name: string;
  };
  reviewNotes?: string;
  reviewedAt?: string;
  submittedAt: string;
}

export type VolunteerAssignmentStatus =
  | "ASSIGNED"
  | "CHECKED_IN"
  | "IN_PROGRESS"
  | "CHECKED_OUT"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELLED";

export interface VolunteerAssignment {
  id: string;
  applicationId: string;
  opportunityId: string;
  campaignId: string;
  incidentId: string;
  incidentTitle: string;
  volunteerId: string;
  volunteerName: string;
  volunteerPhone?: string;
  taskTitle: string;
  location: string;
  startDate: string;
  endDate: string;
  coordinator: {
    id: string;
    name: string;
    phone?: string;
  };
  teamName?: string;
  safetyInstructions?: string;
  status: VolunteerAssignmentStatus;
  checkInTime?: string;
  checkOutTime?: string;
  assignedBy: {
    id: string;
    name: string;
  };
  assignedAt: string;
}

export interface SmartMatchRecommendation {
  opportunity: VolunteerOpportunity;
  matchScore: number; // 0 - 100
  matchedSkills: string[];
  explanation: string;
}

export interface CreateVolunteerCampaignDTO {
  incidentId?: string;
  isGeneralActivity?: boolean;
  disasterType?: string;
  location?: string;
  imageUrl?: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status?: VolunteerCampaignStatus;
  targetVolunteers?: number;
}

export interface UpdateVolunteerCampaignDTO {
  title?: string;
  description?: string;
  disasterType?: string;
  location?: string;
  imageUrl?: string;
  startDate?: string;
  endDate?: string;
  activityResultSummary?: string;
  status?: VolunteerCampaignStatus;
}

export interface CreateVolunteerUpdateDTO {
  campaignId: string;
  opportunityId?: string;
  title: string;
  content: string;
  activityResult?: string;
  documentationUrls?: string[];
}

export interface CreateVolunteerOpportunityDTO {
  campaignId: string;
  taskTitle: string;
  taskCategory: VolunteerTaskCategory;
  description: string;
  requiredSkills: string[];
  quantityNeeded: number;
  scheduleStartDate: string;
  scheduleEndDate: string;
  location: string;
  instructions: string;
  safetyGuidelines: string;
}

export interface CreateVolunteerApplicationDTO {
  opportunityId: string;
  profileSnapshot: VolunteerProfileSnapshot;
  motivation?: string;
  userId?: string;
}

export interface AssignVolunteerDTO {
  applicationId: string;
  startDate: string;
  endDate: string;
  coordinator: {
    id: string;
    name: string;
    phone?: string;
  };
  teamName?: string;
  safetyInstructions?: string;
}

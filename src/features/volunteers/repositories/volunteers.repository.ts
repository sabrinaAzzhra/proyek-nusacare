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

export interface IVolunteersRepository {
  getCampaigns(filters?: {
    status?: VolunteerCampaignStatus;
    incidentId?: string;
  }): Promise<VolunteerCampaign[]>;
  getCampaignById(id: string): Promise<VolunteerCampaign | null>;
  createCampaign(
    dto: CreateVolunteerCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<VolunteerCampaign>;
  updateCampaign(
    id: string,
    dto: UpdateVolunteerCampaignDTO,
    officer?: { id: string; name: string; role: string }
  ): Promise<VolunteerCampaign>;
  updateCampaignStatus(
    id: string,
    status: VolunteerCampaignStatus
  ): Promise<VolunteerCampaign>;
  getUpdates(campaignId?: string): Promise<VolunteerUpdate[]>;
  addUpdate(
    dto: CreateVolunteerUpdateDTO,
    actor: { id: string; name: string; role: string }
  ): Promise<VolunteerUpdate>;
  getOpportunities(filters?: {
    campaignId?: string;
    incidentId?: string;
    status?: "OPEN" | "FULL" | "CLOSED";
  }): Promise<VolunteerOpportunity[]>;
  getOpportunityById(id: string): Promise<VolunteerOpportunity | null>;
  createOpportunity(
    dto: CreateVolunteerOpportunityDTO
  ): Promise<VolunteerOpportunity>;
  getApplications(filters?: {
    opportunityId?: string;
    userId?: string;
    status?: VolunteerApplicationStatus;
  }): Promise<VolunteerApplication[]>;
  getApplicationById(id: string): Promise<VolunteerApplication | null>;
  createApplication(
    dto: CreateVolunteerApplicationDTO
  ): Promise<VolunteerApplication>;
  reviewApplication(
    id: string,
    status: "APPROVED" | "REJECTED" | "WAITLISTED",
    reviewNotes?: string,
    reviewerName?: string
  ): Promise<VolunteerApplication>;
  getAssignments(filters?: {
    volunteerId?: string;
    incidentId?: string;
    status?: VolunteerAssignmentStatus;
  }): Promise<VolunteerAssignment[]>;
  getAssignmentById(id: string): Promise<VolunteerAssignment | null>;
  assignVolunteer(
    dto: AssignVolunteerDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<VolunteerAssignment>;
  updateAssignmentStatus(
    id: string,
    status: VolunteerAssignmentStatus
  ): Promise<VolunteerAssignment>;
  getSmartMatchRecommendations(
    userSkills: string[]
  ): Promise<SmartMatchRecommendation[]>;
}

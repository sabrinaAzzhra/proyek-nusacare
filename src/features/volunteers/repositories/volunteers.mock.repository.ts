import { IVolunteersRepository } from "./volunteers.repository";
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
import { mockStore } from "@/lib/data/mockStore";

export class VolunteersMockRepository implements IVolunteersRepository {
  async getCampaigns(filters?: {
    status?: VolunteerCampaignStatus;
    incidentId?: string;
  }): Promise<VolunteerCampaign[]> {
    return mockStore.getVolunteerCampaigns(filters);
  }

  async getCampaignById(id: string): Promise<VolunteerCampaign | null> {
    return mockStore.getVolunteerCampaignById(id);
  }

  async createCampaign(
    dto: CreateVolunteerCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<VolunteerCampaign> {
    return mockStore.createVolunteerCampaign(dto, officer);
  }

  async updateCampaign(
    id: string,
    dto: UpdateVolunteerCampaignDTO,
    officer?: { id: string; name: string; role: string }
  ): Promise<VolunteerCampaign> {
    return mockStore.updateVolunteerCampaign(id, dto, officer);
  }

  async updateCampaignStatus(
    id: string,
    status: VolunteerCampaignStatus
  ): Promise<VolunteerCampaign> {
    return mockStore.updateVolunteerCampaignStatus(id, status);
  }

  async getUpdates(campaignId?: string): Promise<VolunteerUpdate[]> {
    return mockStore.getVolunteerUpdates(campaignId);
  }

  async addUpdate(
    dto: CreateVolunteerUpdateDTO,
    actor: { id: string; name: string; role: string }
  ): Promise<VolunteerUpdate> {
    return mockStore.addVolunteerUpdate(dto, actor);
  }

  async getOpportunities(filters?: {
    campaignId?: string;
    incidentId?: string;
    status?: "OPEN" | "FULL" | "CLOSED";
  }): Promise<VolunteerOpportunity[]> {
    return mockStore.getVolunteerOpportunities(filters);
  }

  async getOpportunityById(id: string): Promise<VolunteerOpportunity | null> {
    return mockStore.getVolunteerOpportunityById(id);
  }

  async createOpportunity(
    dto: CreateVolunteerOpportunityDTO
  ): Promise<VolunteerOpportunity> {
    return mockStore.createVolunteerOpportunity(dto);
  }

  async getApplications(filters?: {
    opportunityId?: string;
    userId?: string;
    status?: VolunteerApplicationStatus;
  }): Promise<VolunteerApplication[]> {
    return mockStore.getVolunteerApplications(filters);
  }

  async getApplicationById(id: string): Promise<VolunteerApplication | null> {
    return mockStore.getVolunteerApplicationById(id);
  }

  async createApplication(
    dto: CreateVolunteerApplicationDTO
  ): Promise<VolunteerApplication> {
    return mockStore.createVolunteerApplication(dto);
  }

  async reviewApplication(
    id: string,
    status: "APPROVED" | "REJECTED" | "WAITLISTED",
    reviewNotes?: string,
    reviewerName?: string
  ): Promise<VolunteerApplication> {
    return mockStore.reviewVolunteerApplication(
      id,
      status,
      reviewNotes,
      reviewerName
    );
  }

  async getAssignments(filters?: {
    volunteerId?: string;
    incidentId?: string;
    status?: VolunteerAssignmentStatus;
  }): Promise<VolunteerAssignment[]> {
    return mockStore.getVolunteerAssignments(filters);
  }

  async getAssignmentById(id: string): Promise<VolunteerAssignment | null> {
    return mockStore.getVolunteerAssignmentById(id);
  }

  async assignVolunteer(
    dto: AssignVolunteerDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<VolunteerAssignment> {
    return mockStore.assignVolunteer(dto, officer);
  }

  async updateAssignmentStatus(
    id: string,
    status: VolunteerAssignmentStatus
  ): Promise<VolunteerAssignment> {
    return mockStore.updateVolunteerAssignmentStatus(id, status);
  }

  async getSmartMatchRecommendations(
    userSkills: string[]
  ): Promise<SmartMatchRecommendation[]> {
    return mockStore.getSmartMatchRecommendations(userSkills);
  }
}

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
import { apiRequest } from "@/lib/api/client";

export class VolunteersApiRepository implements IVolunteersRepository {
  async getCampaigns(filters?: {
    status?: VolunteerCampaignStatus;
    incidentId?: string;
  }): Promise<VolunteerCampaign[]> {
    const qs = new URLSearchParams();
    qs.set("includeDrafts", "true");
    if (filters?.status) qs.set("status", filters.status);
    if (filters?.incidentId) qs.set("incidentId", filters.incidentId);
    return apiRequest<VolunteerCampaign[]>(`/api/volunteers/campaigns?${qs.toString()}`);
  }

  async getCampaignById(id: string): Promise<VolunteerCampaign | null> {
    try {
      return await apiRequest<VolunteerCampaign>(
        `/api/volunteers/campaigns/${encodeURIComponent(id)}`
      );
    } catch {
      return null;
    }
  }

  async createCampaign(dto: CreateVolunteerCampaignDTO): Promise<VolunteerCampaign> {
    return apiRequest<VolunteerCampaign>("/api/volunteers/campaigns", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async updateCampaign(
    id: string,
    dto: UpdateVolunteerCampaignDTO
  ): Promise<VolunteerCampaign> {
    return apiRequest<VolunteerCampaign>(
      `/api/volunteers/campaigns/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(dto),
      }
    );
  }

  async updateCampaignStatus(
    id: string,
    status: VolunteerCampaignStatus
  ): Promise<VolunteerCampaign> {
    return this.updateCampaign(id, { status });
  }

  async getUpdates(campaignId?: string): Promise<VolunteerUpdate[]> {
    if (!campaignId) return [];
    return apiRequest<VolunteerUpdate[]>(
      `/api/volunteers/campaigns/${encodeURIComponent(campaignId)}/updates`
    );
  }

  async addUpdate(dto: CreateVolunteerUpdateDTO): Promise<VolunteerUpdate> {
    return apiRequest<VolunteerUpdate>(
      `/api/volunteers/campaigns/${encodeURIComponent(dto.campaignId)}/updates`,
      {
        method: "POST",
        body: JSON.stringify(dto),
      }
    );
  }

  async getOpportunities(filters?: {
    campaignId?: string;
    incidentId?: string;
    status?: "OPEN" | "FULL" | "CLOSED";
  }): Promise<VolunteerOpportunity[]> {
    const qs = new URLSearchParams();
    if (filters?.incidentId) qs.set("incidentId", filters.incidentId);
    const items = await apiRequest<VolunteerOpportunity[]>(
      `/api/volunteers/opportunities${qs.toString() ? `?${qs.toString()}` : ""}`
    );
    return items.filter((o) => {
      if (filters?.campaignId && o.campaignId !== filters.campaignId) return false;
      if (filters?.status && o.status !== filters.status) return false;
      return true;
    });
  }

  async getOpportunityById(id: string): Promise<VolunteerOpportunity | null> {
    try {
      return await apiRequest<VolunteerOpportunity>(
        `/api/volunteers/opportunities/${encodeURIComponent(id)}`
      );
    } catch {
      return null;
    }
  }

  async createOpportunity(
    dto: CreateVolunteerOpportunityDTO
  ): Promise<VolunteerOpportunity> {
    return apiRequest<VolunteerOpportunity>("/api/volunteers/opportunities", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async getApplications(filters?: {
    opportunityId?: string;
    userId?: string;
    status?: VolunteerApplicationStatus;
  }): Promise<VolunteerApplication[]> {
    const items = await apiRequest<VolunteerApplication[]>("/api/volunteers/applications");
    return items.filter((a) => {
      if (filters?.opportunityId && a.opportunityId !== filters.opportunityId) return false;
      if (filters?.userId && a.userId !== filters.userId) return false;
      if (filters?.status && a.status !== filters.status) return false;
      return true;
    });
  }

  async getApplicationById(id: string): Promise<VolunteerApplication | null> {
    try {
      return await apiRequest<VolunteerApplication>(
        `/api/volunteers/applications/${encodeURIComponent(id)}`
      );
    } catch {
      return null;
    }
  }

  async createApplication(
    dto: CreateVolunteerApplicationDTO
  ): Promise<VolunteerApplication> {
    return apiRequest<VolunteerApplication>("/api/volunteers/applications", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async reviewApplication(
    id: string,
    status: "APPROVED" | "REJECTED" | "WAITLISTED",
    reviewNotes?: string
  ): Promise<VolunteerApplication> {
    return apiRequest<VolunteerApplication>(
      `/api/volunteers/applications/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status, reviewNotes }),
      }
    );
  }

  async getAssignments(filters?: {
    volunteerId?: string;
    incidentId?: string;
    status?: VolunteerAssignmentStatus;
  }): Promise<VolunteerAssignment[]> {
    const items = await apiRequest<VolunteerAssignment[]>("/api/volunteers/assignments");
    return items.filter((a) => {
      if (filters?.volunteerId && a.volunteerId !== filters.volunteerId) return false;
      if (filters?.incidentId && a.incidentId !== filters.incidentId) return false;
      if (filters?.status && a.status !== filters.status) return false;
      return true;
    });
  }

  async getAssignmentById(id: string): Promise<VolunteerAssignment | null> {
    const all = await this.getAssignments();
    return all.find((a) => a.id === id) || null;
  }

  async assignVolunteer(dto: AssignVolunteerDTO): Promise<VolunteerAssignment> {
    return apiRequest<VolunteerAssignment>("/api/volunteers/assignments", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async updateAssignmentStatus(
    id: string,
    status: VolunteerAssignmentStatus
  ): Promise<VolunteerAssignment> {
    const actionMap: Record<VolunteerAssignmentStatus, string> = {
      ASSIGNED: "CHECK_IN",
      CHECKED_IN: "CHECK_IN",
      IN_PROGRESS: "IN_PROGRESS",
      CHECKED_OUT: "CHECKED_OUT",
      COMPLETED: "COMPLETED",
      NO_SHOW: "CANCEL",
      CANCELLED: "CANCEL",
    };
    const action = actionMap[status] || status;
    return apiRequest<VolunteerAssignment>(
      `/api/volunteers/assignments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ action }),
      }
    );
  }

  async getSmartMatchRecommendations(): Promise<SmartMatchRecommendation[]> {
    try {
      return await apiRequest<SmartMatchRecommendation[]>("/api/volunteers/smart-match");
    } catch {
      return [];
    }
  }
}

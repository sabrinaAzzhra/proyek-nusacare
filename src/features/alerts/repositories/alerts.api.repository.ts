import { apiRequest } from "@/lib/api/client";
import {
  AlertUrgency,
  CreateEmergencyAlertDTO,
  EmergencyAlert,
  EmergencyAlertStatus,
} from "@/types/alerts";
import { IAlertsRepository } from "./alerts.repository";

export class AlertsApiRepository implements IAlertsRepository {
  async getAlerts(filters?: {
    incidentId?: string;
    status?: EmergencyAlertStatus;
    urgency?: AlertUrgency;
  }): Promise<EmergencyAlert[]> {
    const qs = new URLSearchParams();
    if (filters?.incidentId) qs.set("incidentId", filters.incidentId);
    if (filters?.status) qs.set("status", filters.status);
    if (filters?.urgency) qs.set("urgency", filters.urgency);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await apiRequest<EmergencyAlert[]>(`/api/alerts${suffix}`);
    return Array.isArray(res) ? res : [];
  }

  async getAlertById(id: string): Promise<EmergencyAlert | null> {
    try {
      return await apiRequest<EmergencyAlert>(`/api/alerts/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  }

  async createAlert(dto: CreateEmergencyAlertDTO): Promise<EmergencyAlert> {
    return apiRequest<EmergencyAlert>("/api/alerts", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async approveAlert(id: string): Promise<EmergencyAlert> {
    return apiRequest<EmergencyAlert>(`/api/alerts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "approve" }),
    });
  }

  async sendAlert(id: string): Promise<EmergencyAlert> {
    return apiRequest<EmergencyAlert>(`/api/alerts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "send" }),
    });
  }

  async updateAlert(
    id: string,
    dto: Partial<CreateEmergencyAlertDTO>
  ): Promise<EmergencyAlert> {
    return apiRequest<EmergencyAlert>(`/api/alerts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }

  async resolveAlert(
    id: string,
    resolutionNote?: string
  ): Promise<EmergencyAlert> {
    return apiRequest<EmergencyAlert>(`/api/alerts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "resolve", resolutionNote }),
    });
  }

  async markAlertSeen(id: string): Promise<boolean> {
    try {
      await apiRequest(`/api/alerts/${encodeURIComponent(id)}/seen`, {
        method: "POST",
      });
      return true;
    } catch {
      return false;
    }
  }
}

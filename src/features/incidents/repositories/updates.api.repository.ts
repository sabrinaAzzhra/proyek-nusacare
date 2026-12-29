import { apiRequest } from "@/lib/api/client";
import {
  CreateOfficialUpdateDTO,
  OfficialIncidentUpdate,
  OfficialUpdateStatus,
} from "@/types/updates";
import { IOfficialUpdatesRepository } from "./updates.repository";

export class UpdatesApiRepository implements IOfficialUpdatesRepository {
  async getUpdates(filters?: {
    incidentId?: string;
    status?: OfficialUpdateStatus;
  }): Promise<OfficialIncidentUpdate[]> {
    const qs = new URLSearchParams();
    if (filters?.incidentId) qs.set("incidentId", filters.incidentId);
    if (filters?.status) qs.set("status", filters.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await apiRequest<OfficialIncidentUpdate[]>(`/api/updates${suffix}`);
    return Array.isArray(res) ? res : [];
  }

  async getUpdateById(id: string): Promise<OfficialIncidentUpdate | null> {
    const list = await this.getUpdates({ status: "PUBLISHED" });
    return list.find((u) => u.id === id) || null;
  }

  async createUpdate(dto: CreateOfficialUpdateDTO): Promise<OfficialIncidentUpdate> {
    return apiRequest<OfficialIncidentUpdate>("/api/updates", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async publishUpdate(id: string): Promise<OfficialIncidentUpdate> {
    return apiRequest<OfficialIncidentUpdate>(
      `/api/updates/${encodeURIComponent(id)}/publish`,
      { method: "PATCH" }
    );
  }
}

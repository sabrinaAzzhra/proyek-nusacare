import { apiRequest } from "@/lib/api/client";
import { Incident, IncidentStatus } from "@/types/incidents";
import { IIncidentsRepository } from "./incidents.repository";

export class IncidentsApiRepository implements IIncidentsRepository {
  async getIncidents(): Promise<Incident[]> {
    const res = await apiRequest<Incident[]>("/api/incidents");
    return Array.isArray(res) ? res : [];
  }

  async getIncidentById(id: string): Promise<Incident | null> {
    try {
      const res = await apiRequest<{ incident?: Incident } | Incident>(
        `/api/incidents/${encodeURIComponent(id)}`
      );
      if (res && typeof res === "object" && "incident" in res && res.incident) {
        return res.incident;
      }
      return res as Incident;
    } catch {
      return null;
    }
  }

  async updateIncidentStatus(id: string, status: IncidentStatus): Promise<Incident> {
    return apiRequest<Incident>(`/api/incidents/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }
}

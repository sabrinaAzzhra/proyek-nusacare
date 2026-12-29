import { IIncidentsRepository } from "./incidents.repository";
import { Incident, IncidentStatus } from "@/types/incidents";
import { mockStore } from "@/lib/data/mockStore";

export class IncidentsMockRepository implements IIncidentsRepository {
  async getIncidents(): Promise<Incident[]> {
    return mockStore.getIncidents();
  }

  async getIncidentById(id: string): Promise<Incident | null> {
    return mockStore.getIncidentById(id);
  }

  async updateIncidentStatus(id: string, status: IncidentStatus): Promise<Incident> {
    return mockStore.updateIncidentStatus(id, status);
  }
}

import { Incident, IncidentStatus } from "@/types/incidents";

export interface IIncidentsRepository {
  getIncidents(): Promise<Incident[]>;
  getIncidentById(id: string): Promise<Incident | null>;
  updateIncidentStatus(id: string, status: IncidentStatus): Promise<Incident>;
}

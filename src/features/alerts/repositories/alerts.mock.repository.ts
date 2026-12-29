import { IAlertsRepository } from "./alerts.repository";
import {
  EmergencyAlert,
  CreateEmergencyAlertDTO,
  EmergencyAlertStatus,
  AlertUrgency,
} from "@/types/alerts";
import { mockStore } from "@/lib/data/mockStore";

export class AlertsMockRepository implements IAlertsRepository {
  async getAlerts(filters?: {
    incidentId?: string;
    status?: EmergencyAlertStatus;
    urgency?: AlertUrgency;
  }): Promise<EmergencyAlert[]> {
    return mockStore.getEmergencyAlerts(filters);
  }

  async getAlertById(id: string): Promise<EmergencyAlert | null> {
    return mockStore.getEmergencyAlertById(id);
  }

  async createAlert(
    dto: CreateEmergencyAlertDTO,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert> {
    return mockStore.createEmergencyAlert(dto, officer);
  }

  async approveAlert(
    id: string,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert> {
    return mockStore.approveEmergencyAlert(id, officer);
  }

  async sendAlert(
    id: string,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert> {
    return mockStore.sendEmergencyAlert(id, officer);
  }

  async updateAlert(
    id: string,
    dto: Partial<CreateEmergencyAlertDTO>,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert> {
    return mockStore.updateEmergencyAlert(id, dto, officer);
  }

  async resolveAlert(
    id: string,
    resolutionNote?: string,
    officer?: { id: string; name: string }
  ): Promise<EmergencyAlert> {
    return mockStore.resolveEmergencyAlert(id, resolutionNote, officer);
  }

  async markAlertSeen(id: string, userId: string): Promise<boolean> {
    return mockStore.markEmergencyAlertSeen(id, userId);
  }
}

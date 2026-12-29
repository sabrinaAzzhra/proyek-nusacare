import {
  EmergencyAlert,
  CreateEmergencyAlertDTO,
  EmergencyAlertStatus,
  AlertUrgency,
} from "@/types/alerts";

export interface IAlertsRepository {
  getAlerts(filters?: {
    incidentId?: string;
    status?: EmergencyAlertStatus;
    urgency?: AlertUrgency;
  }): Promise<EmergencyAlert[]>;
  getAlertById(id: string): Promise<EmergencyAlert | null>;
  createAlert(
    dto: CreateEmergencyAlertDTO,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert>;
  approveAlert(
    id: string,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert>;
  sendAlert(
    id: string,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert>;
  updateAlert(
    id: string,
    dto: Partial<CreateEmergencyAlertDTO>,
    officer: { id: string; name: string }
  ): Promise<EmergencyAlert>;
  resolveAlert(
    id: string,
    resolutionNote?: string,
    officer?: { id: string; name: string }
  ): Promise<EmergencyAlert>;
  markAlertSeen(id: string, userId: string): Promise<boolean>;
}

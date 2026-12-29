import {
  OfficialIncidentUpdate,
  CreateOfficialUpdateDTO,
  OfficialUpdateStatus,
} from "@/types/updates";

export interface IOfficialUpdatesRepository {
  getUpdates(filters?: {
    incidentId?: string;
    status?: OfficialUpdateStatus;
  }): Promise<OfficialIncidentUpdate[]>;
  getUpdateById(id: string): Promise<OfficialIncidentUpdate | null>;
  createUpdate(
    dto: CreateOfficialUpdateDTO,
    officer: { id: string; name: string; role?: string }
  ): Promise<OfficialIncidentUpdate>;
  publishUpdate(
    id: string,
    officer: { id: string; name: string; role?: string }
  ): Promise<OfficialIncidentUpdate>;
}

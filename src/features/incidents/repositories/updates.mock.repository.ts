import { IOfficialUpdatesRepository } from "./updates.repository";
import {
  OfficialIncidentUpdate,
  CreateOfficialUpdateDTO,
  OfficialUpdateStatus,
} from "@/types/updates";
import { mockStore } from "@/lib/data/mockStore";

export class UpdatesMockRepository implements IOfficialUpdatesRepository {
  async getUpdates(filters?: {
    incidentId?: string;
    status?: OfficialUpdateStatus;
  }): Promise<OfficialIncidentUpdate[]>;
  async getUpdates(filters?: {
    incidentId?: string;
    status?: OfficialUpdateStatus;
  }): Promise<OfficialIncidentUpdate[]> {
    return mockStore.getOfficialUpdates(filters);
  }

  async getUpdateById(id: string): Promise<OfficialIncidentUpdate | null> {
    return mockStore.getOfficialUpdateById(id);
  }

  async createUpdate(
    dto: CreateOfficialUpdateDTO,
    officer: { id: string; name: string; role?: string }
  ): Promise<OfficialIncidentUpdate> {
    return mockStore.createOfficialUpdate(dto, officer);
  }

  async publishUpdate(
    id: string,
    officer: { id: string; name: string; role?: string }
  ): Promise<OfficialIncidentUpdate> {
    return mockStore.publishOfficialUpdate(id, officer);
  }
}

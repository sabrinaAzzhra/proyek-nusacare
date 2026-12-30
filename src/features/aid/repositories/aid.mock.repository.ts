import { IAidRepository } from "./aid.repository";
import {
  AidRequest,
  CreateAidRequestDTO,
  AidTrackingEvent,
  AddTrackingEventDTO,
  AidRequestStatus,
  AidUrgency,
  AidSummary,
} from "@/types/aid";
import { mockStore } from "@/lib/data/mockStore";

export class AidMockRepository implements IAidRepository {
  async getAidRequests(filters?: {
    incidentId?: string;
    requesterId?: string;
    status?: AidRequestStatus;
    urgency?: AidUrgency;
  }): Promise<AidRequest[]> {
    return mockStore.getAidRequests(filters);
  }

  async getAidRequestById(id: string): Promise<AidRequest | null> {
    return mockStore.getAidRequestById(id);
  }

  async createAidRequest(
    dto: CreateAidRequestDTO,
    user: { id: string; name: string; role?: string }
  ): Promise<AidRequest> {
    return mockStore.createAidRequest(dto, user);
  }

  async reviewAidRequest(
    id: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.reviewAidRequest(id, officer);
  }

  async verifyAidRequest(
    id: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.verifyAidRequest(id, officer);
  }

  async rejectAidRequest(
    id: string,
    reason: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.rejectAidRequest(id, reason, officer);
  }

  async requestAidInfo(
    id: string,
    note: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest> {
    const updated = await mockStore.rejectAidRequest(id, note, officer);
    return {
      ...updated,
      status: "NEEDS_INFO",
      rejectionReason: note,
    };
  }

  async matchAidRequest(
    id: string,
    source: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.matchAidRequest(id, source, officer);
  }

  async assignAidDelivery(
    id: string,
    courier: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.assignAidDelivery(id, courier, officer);
  }

  async startAidDelivery(
    id: string,
    actor: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.startAidDelivery(id, actor);
  }

  async deliverAid(
    id: string,
    proofUrl?: string,
    actor?: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.deliverAid(id, proofUrl, actor);
  }

  async confirmAidReceived(
    id: string,
    user: { id: string; name: string },
    note?: string
  ): Promise<AidRequest> {
    return mockStore.confirmAidReceived(id, user, note);
  }

  async reportAidIssue(
    id: string,
    note: string,
    actor: { id: string; name: string }
  ): Promise<AidRequest> {
    return mockStore.reportAidIssue(id, note, actor);
  }

  async getTrackingTimeline(aidRequestId: string): Promise<AidTrackingEvent[]> {
    return mockStore.getTrackingTimeline(aidRequestId);
  }

  async addTrackingEvent(
    dto: AddTrackingEventDTO,
    actor: { id: string; name: string }
  ): Promise<AidTrackingEvent> {
    return mockStore.addTrackingEvent(dto, actor);
  }

  async getAidSummary(incidentId?: string): Promise<AidSummary> {
    return mockStore.getAidSummary(incidentId);
  }
}

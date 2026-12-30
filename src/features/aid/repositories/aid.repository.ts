import {
  AidRequest,
  CreateAidRequestDTO,
  AidTrackingEvent,
  AddTrackingEventDTO,
  AidRequestStatus,
  AidUrgency,
  AidSummary,
} from "@/types/aid";

export interface IAidRepository {
  getAidRequests(filters?: {
    incidentId?: string;
    requesterId?: string;
    status?: AidRequestStatus;
    urgency?: AidUrgency;
  }): Promise<AidRequest[]>;
  getAidRequestById(id: string): Promise<AidRequest | null>;
  createAidRequest(
    dto: CreateAidRequestDTO,
    user: { id: string; name: string; role?: string }
  ): Promise<AidRequest>;
  reviewAidRequest(
    id: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest>;
  verifyAidRequest(
    id: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest>;
  rejectAidRequest(
    id: string,
    reason: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest>;
  requestAidInfo(
    id: string,
    note: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest>;
  matchAidRequest(
    id: string,
    source: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest>;
  assignAidDelivery(
    id: string,
    courier: string,
    officer: { id: string; name: string }
  ): Promise<AidRequest>;
  startAidDelivery(
    id: string,
    actor: { id: string; name: string }
  ): Promise<AidRequest>;
  deliverAid(
    id: string,
    proofUrl?: string,
    actor?: { id: string; name: string }
  ): Promise<AidRequest>;
  confirmAidReceived(
    id: string,
    user: { id: string; name: string },
    note?: string
  ): Promise<AidRequest>;
  reportAidIssue(
    id: string,
    note: string,
    actor: { id: string; name: string }
  ): Promise<AidRequest>;
  getTrackingTimeline(aidRequestId: string): Promise<AidTrackingEvent[]>;
  addTrackingEvent(
    dto: AddTrackingEventDTO,
    actor: { id: string; name: string }
  ): Promise<AidTrackingEvent>;
  getAidSummary(incidentId?: string): Promise<AidSummary>;
}

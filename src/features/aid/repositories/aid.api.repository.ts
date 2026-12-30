import { apiRequest } from "@/lib/api/client";
import {
  AddTrackingEventDTO,
  AidRequest,
  AidRequestStatus,
  AidSummary,
  AidTrackingEvent,
  AidUrgency,
  CreateAidRequestDTO,
} from "@/types/aid";
import { IAidRepository } from "./aid.repository";

type AidRequestDetailResponse = AidRequest & {
  trackingTimeline?: AidTrackingEvent[];
};

export class AidApiRepository implements IAidRepository {
  async getAidRequests(filters?: {
    incidentId?: string;
    requesterId?: string;
    status?: AidRequestStatus;
    urgency?: AidUrgency;
  }): Promise<AidRequest[]> {
    const params = new URLSearchParams();
    if (filters?.incidentId) params.set("incidentId", filters.incidentId);
    if (filters?.requesterId) params.set("requesterId", filters.requesterId);
    if (filters?.status) params.set("status", filters.status);
    if (filters?.urgency) params.set("urgency", filters.urgency);
    const qs = params.toString();
    return apiRequest<AidRequest[]>(`/api/aid/requests${qs ? `?${qs}` : ""}`);
  }

  async getAidRequestById(id: string): Promise<AidRequest | null> {
    try {
      return await apiRequest<AidRequestDetailResponse>(
        `/api/aid/requests/${encodeURIComponent(id)}`
      );
    } catch {
      return null;
    }
  }

  async createAidRequest(
    dto: CreateAidRequestDTO,
    _user: { id: string; name: string; role?: string }
  ): Promise<AidRequest> {
    // Actor identity is derived from the authenticated session on the backend.
    void _user;
    return apiRequest<AidRequest>("/api/aid/requests", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async reviewAidRequest(
    id: string,
    _officer: { id: string; name: string }
  ): Promise<AidRequest> {
    void _officer;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "review" }),
    });
  }

  async verifyAidRequest(
    id: string,
    _officer: { id: string; name: string }
  ): Promise<AidRequest> {
    void _officer;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "verify" }),
    });
  }

  async rejectAidRequest(
    id: string,
    reason: string,
    _officer: { id: string; name: string }
  ): Promise<AidRequest> {
    void _officer;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "reject", reason }),
    });
  }

  async requestAidInfo(
    id: string,
    note: string,
    _officer: { id: string; name: string }
  ): Promise<AidRequest> {
    void _officer;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "request_info", revisionNote: note }),
    });
  }

  async matchAidRequest(
    id: string,
    source: string,
    _officer: { id: string; name: string }
  ): Promise<AidRequest> {
    void _officer;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "match", source }),
    });
  }

  async assignAidDelivery(
    id: string,
    courier: string,
    _officer: { id: string; name: string }
  ): Promise<AidRequest> {
    void _officer;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "assign", courier }),
    });
  }

  async startAidDelivery(
    id: string,
    _actor: { id: string; name: string }
  ): Promise<AidRequest> {
    void _actor;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "start_delivery" }),
    });
  }

  async deliverAid(
    id: string,
    proofUrl?: string,
    _actor?: { id: string; name: string }
  ): Promise<AidRequest> {
    void _actor;
    return apiRequest<AidRequest>(`/api/aid/requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "deliver", proofUrl }),
    });
  }

  async confirmAidReceived(
    id: string,
    _user: { id: string; name: string },
    note?: string
  ): Promise<AidRequest> {
    void _user;
    return apiRequest<AidRequest>(
      `/api/aid/requests/${encodeURIComponent(id)}/confirm`,
      {
        method: "POST",
        body: JSON.stringify({ note }),
      }
    );
  }

  async reportAidIssue(
    id: string,
    note: string,
    _actor: { id: string; name: string }
  ): Promise<AidRequest> {
    void _actor;
    return apiRequest<AidRequest>(
      `/api/aid/requests/${encodeURIComponent(id)}/issue`,
      {
        method: "POST",
        body: JSON.stringify({ note }),
      }
    );
  }

  async getTrackingTimeline(aidRequestId: string): Promise<AidTrackingEvent[]> {
    return apiRequest<AidTrackingEvent[]>(
      `/api/aid/tracking?aidRequestId=${encodeURIComponent(aidRequestId)}`
    );
  }

  async addTrackingEvent(
    dto: AddTrackingEventDTO,
    _actor: { id: string; name: string }
  ): Promise<AidTrackingEvent> {
    void _actor;
    return apiRequest<AidTrackingEvent>("/api/aid/tracking", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async getAidSummary(incidentId?: string): Promise<AidSummary> {
    const qs = incidentId ? `?incidentId=${encodeURIComponent(incidentId)}` : "";
    return apiRequest<AidSummary>(`/api/aid/summary${qs}`);
  }
}

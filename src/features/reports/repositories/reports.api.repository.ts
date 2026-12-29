import { IReportsRepository, VerifyReportOptions } from "./reports.repository";
import { DisasterReport, CreateReportDTO } from "@/types/reports";
import { Incident } from "@/types/incidents";
import { EmergencyAlert } from "@/types/alerts";
import { apiRequest } from "@/lib/api/client";

export class ReportsApiRepository implements IReportsRepository {
  async getAllReports(): Promise<DisasterReport[]> {
    return apiRequest<DisasterReport[]>("/api/reports");
  }

  async getReportsByUser(): Promise<DisasterReport[]> {
    return apiRequest<DisasterReport[]>("/api/reports?mine=true");
  }

  async getReportById(id: string): Promise<DisasterReport | null> {
    try {
      return await apiRequest<DisasterReport>(`/api/reports/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  }

  async createReport(dto: CreateReportDTO): Promise<DisasterReport> {
    return apiRequest<DisasterReport>("/api/reports", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async verifyReport(
    reportId: string,
    officer: { id: string; name: string },
    reasonOrOptions?: string | VerifyReportOptions
  ): Promise<{ report: DisasterReport; incident: Incident; alert?: EmergencyAlert }> {
    void officer;
    const payload: VerifyReportOptions =
      typeof reasonOrOptions === "string"
        ? { reason: reasonOrOptions }
        : reasonOrOptions || {};

    return apiRequest<{ report: DisasterReport; incident: Incident; alert?: EmergencyAlert }>(
      `/api/reports/${encodeURIComponent(reportId)}/verify`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  }

  async requestMoreInformation(
    reportId: string,
    requestedEvidence: string,
    deadline?: string
  ): Promise<DisasterReport> {
    return apiRequest<DisasterReport>(
      `/api/reports/${encodeURIComponent(reportId)}/request-info`,
      {
        method: "PATCH",
        body: JSON.stringify({ requestedEvidence, deadline }),
      }
    );
  }

  async submitAdditionalEvidence(
    reportId: string,
    files: { fileName: string; fileSize: number; mimeType: string; mediaUrl: string; notes?: string }[]
  ): Promise<DisasterReport> {
    const notes = files.find((f) => f.notes)?.notes;
    return apiRequest<DisasterReport>(
      `/api/reports/${encodeURIComponent(reportId)}/evidence`,
      {
        method: "POST",
        body: JSON.stringify({ notes, mediaFiles: files }),
      }
    );
  }

  async rejectReport(reportId: string, reason: string): Promise<DisasterReport> {
    return apiRequest<DisasterReport>(
      `/api/reports/${encodeURIComponent(reportId)}/reject`,
      {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }
    );
  }
}

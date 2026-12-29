import { IReportsRepository, VerifyReportOptions } from "./reports.repository";
import { DisasterReport, CreateReportDTO } from "@/types/reports";
import { Incident } from "@/types/incidents";
import { EmergencyAlert } from "@/types/alerts";
import { mockStore } from "@/lib/data/mockStore";

export class ReportsMockRepository implements IReportsRepository {
  async getAllReports(): Promise<DisasterReport[]> {
    return mockStore.getReports();
  }

  async getReportsByUser(userId: string): Promise<DisasterReport[]> {
    const list = mockStore.getReports();
    return list.filter((r) => r.reporter.id === userId);
  }

  async getReportById(id: string): Promise<DisasterReport | null> {
    return mockStore.getReportById(id);
  }

  async createReport(
    dto: CreateReportDTO,
    user: { id: string; name: string; email: string; phone?: string }
  ): Promise<DisasterReport> {
    return mockStore.createReport(dto, user);
  }

  async verifyReport(
    reportId: string,
    officer: { id: string; name: string },
    reasonOrOptions?: string | VerifyReportOptions
  ): Promise<{ report: DisasterReport; incident: Incident; alert?: EmergencyAlert }> {
    return mockStore.verifyReport(reportId, officer, reasonOrOptions);
  }

  async requestMoreInformation(
    reportId: string,
    requestedEvidence: string,
    deadline?: string,
    officerName?: string
  ): Promise<DisasterReport> {
    return mockStore.requestMoreInformation(reportId, requestedEvidence, deadline, officerName);
  }

  async submitAdditionalEvidence(
    reportId: string,
    files: { fileName: string; fileSize: number; mimeType: string; mediaUrl: string; notes?: string }[],
    reporterName: string
  ): Promise<DisasterReport> {
    return mockStore.submitAdditionalEvidence(reportId, files, reporterName);
  }

  async rejectReport(
    reportId: string,
    reason: string,
    officerName: string
  ): Promise<DisasterReport> {
    return mockStore.rejectReport(reportId, reason, officerName);
  }
}

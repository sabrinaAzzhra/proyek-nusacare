import { DisasterReport, CreateReportDTO, VerifiedLevel } from "@/types/reports";
import { Incident } from "@/types/incidents";
import { EmergencyAlert } from "@/types/alerts";

export interface VerifyReportOptions {
  level?: VerifiedLevel;
  reason?: string;
  evacuationInstruction?: string;
  targetArea?: string;
}

export interface IReportsRepository {
  getAllReports(): Promise<DisasterReport[]>;
  getReportsByUser(userId: string): Promise<DisasterReport[]>;
  getReportById(id: string): Promise<DisasterReport | null>;
  createReport(
    dto: CreateReportDTO,
    user: { id: string; name: string; email: string; phone?: string }
  ): Promise<DisasterReport>;
  verifyReport(
    reportId: string,
    officer: { id: string; name: string },
    reasonOrOptions?: string | VerifyReportOptions
  ): Promise<{ report: DisasterReport; incident: Incident; alert?: EmergencyAlert }>;
  requestMoreInformation(
    reportId: string,
    requestedEvidence: string,
    deadline?: string,
    officerName?: string
  ): Promise<DisasterReport>;
  submitAdditionalEvidence(
    reportId: string,
    files: { fileName: string; fileSize: number; mimeType: string; mediaUrl: string; notes?: string }[],
    reporterName: string
  ): Promise<DisasterReport>;
  rejectReport(
    reportId: string,
    reason: string,
    officerName: string
  ): Promise<DisasterReport>;
}

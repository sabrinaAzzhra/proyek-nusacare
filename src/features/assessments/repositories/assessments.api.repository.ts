import { apiRequest } from "@/lib/api/client";
import { NeedsAssessment } from "@/types/assessments";
import { IAssessmentsRepository, SaveAssessmentDTO } from "./assessments.repository";

export class AssessmentsApiRepository implements IAssessmentsRepository {
  async getAssessments(): Promise<NeedsAssessment[]> {
    const res = await apiRequest<NeedsAssessment[]>("/api/assessments");
    return Array.isArray(res) ? res : [];
  }

  async getAssessmentByIncidentId(incidentId: string): Promise<NeedsAssessment | null> {
    try {
      return await apiRequest<NeedsAssessment | null>(
        `/api/assessments?incidentId=${encodeURIComponent(incidentId)}`
      );
    } catch {
      return null;
    }
  }

  async saveAssessment(dto: SaveAssessmentDTO): Promise<NeedsAssessment> {
    return apiRequest<NeedsAssessment>("/api/assessments", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }
}

import { NeedsAssessment, NeedItem, ResponseFlags, AssessmentImpact, AssessmentPriority } from "@/types/assessments";

export interface SaveAssessmentDTO {
  incidentId: string;
  impact: AssessmentImpact;
  needs: NeedItem[];
  priority: AssessmentPriority;
  responseFlags: ResponseFlags;
  officer: { id: string; name: string; role: string };
  isCompleted?: boolean;
}

export interface IAssessmentsRepository {
  getAssessments(): Promise<NeedsAssessment[]>;
  getAssessmentByIncidentId(incidentId: string): Promise<NeedsAssessment | null>;
  saveAssessment(dto: SaveAssessmentDTO): Promise<NeedsAssessment>;
}

import { IAssessmentsRepository, SaveAssessmentDTO } from "./assessments.repository";
import { NeedsAssessment } from "@/types/assessments";
import { mockStore } from "@/lib/data/mockStore";

export class AssessmentsMockRepository implements IAssessmentsRepository {
  async getAssessments(): Promise<NeedsAssessment[]> {
    return mockStore.getAssessments();
  }

  async getAssessmentByIncidentId(incidentId: string): Promise<NeedsAssessment | null> {
    return mockStore.getAssessmentByIncidentId(incidentId);
  }

  async saveAssessment(dto: SaveAssessmentDTO): Promise<NeedsAssessment> {
    return mockStore.saveAssessment(dto);
  }
}

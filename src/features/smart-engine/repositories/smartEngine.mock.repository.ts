import { ISmartEngineRepository } from "./smartEngine.repository";
import { mockStore } from "@/lib/data/mockStore";
import {
  ReportMatchCandidate,
  ConfidenceAssessment,
  PriorityRecommendation,
  VolunteerMatchResult,
  CandidateAlertInsight,
  UserRecommendation,
  PriorityLevel,
} from "@/types/smartEngine";

export class SmartEngineMockRepository implements ISmartEngineRepository {
  async getReportMatches(reportId: string): Promise<ReportMatchCandidate[]> {
    return mockStore.getSmartReportMatches(reportId);
  }

  async getConfidenceAssessment(reportId: string): Promise<ConfidenceAssessment> {
    return mockStore.getSmartConfidenceAssessment(reportId);
  }

  async getPriorityRecommendation(incidentId: string): Promise<PriorityRecommendation> {
    return mockStore.getSmartPriorityRecommendation(incidentId);
  }

  async overridePriority(
    incidentId: string,
    priority: PriorityLevel,
    reason: string,
    officer: { id: string; name: string }
  ): Promise<PriorityRecommendation> {
    return mockStore.overrideSmartPriority(incidentId, priority, reason, officer);
  }

  async getVolunteerMatches(opportunityId: string): Promise<VolunteerMatchResult[]> {
    return mockStore.getSmartVolunteerMatches(opportunityId);
  }

  async getAlertInsight(incidentId: string): Promise<CandidateAlertInsight | null> {
    return mockStore.getSmartAlertInsight(incidentId);
  }

  async getUserRecommendations(
    userId?: string,
    userRegion?: string,
    userSkills?: string[]
  ): Promise<UserRecommendation[]> {
    return mockStore.getUserRecommendations(userId, userRegion, userSkills);
  }
}

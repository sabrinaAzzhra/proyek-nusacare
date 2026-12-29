import {
  ReportMatchCandidate,
  ConfidenceAssessment,
  PriorityRecommendation,
  VolunteerMatchResult,
  CandidateAlertInsight,
  UserRecommendation,
  PriorityLevel,
} from "@/types/smartEngine";

export interface ISmartEngineRepository {
  getReportMatches(reportId: string): Promise<ReportMatchCandidate[]>;

  getConfidenceAssessment(reportId: string): Promise<ConfidenceAssessment>;

  getPriorityRecommendation(incidentId: string): Promise<PriorityRecommendation>;

  overridePriority(
    incidentId: string,
    priority: PriorityLevel,
    reason: string,
    officer: { id: string; name: string }
  ): Promise<PriorityRecommendation>;

  getVolunteerMatches(opportunityId: string): Promise<VolunteerMatchResult[]>;

  getAlertInsight(incidentId: string): Promise<CandidateAlertInsight | null>;

  getUserRecommendations(
    userId?: string,
    userRegion?: string,
    userSkills?: string[]
  ): Promise<UserRecommendation[]>;
}

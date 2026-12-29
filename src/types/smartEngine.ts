export type ReportMatchType =
  | "POTENTIAL_DUPLICATE"
  | "RELATED_REPORT"
  | "RELATED_INCIDENT"
  | "EVIDENCE_CORRELATION";

export interface ReportMatchCandidate {
  id: string;
  reportId: string;
  matchType: ReportMatchType;
  targetId: string;
  targetTitle: string;
  targetType: "REPORT" | "INCIDENT" | "EVIDENCE";
  similarityScore: number; // 0 - 100
  sharedFactors: string[];
  explanation: string;
  status: "DETECTED" | "REVIEWED";
  evidenceDetails?: {
    sourceReportId: string;
    mediaCount: number;
    sampleCaption?: string;
  };
}

export type ConfidenceLevel = "HIGH" | "MEDIUM" | "LOW";

export interface ConfidenceAssessment {
  reportId: string;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number; // 0 - 100 assistive signal
  supportingEvidence: string[];
  riskFactors: string[];
  explanation: string;
  requiresHumanReview: true; // Invariant: human in the loop
  evaluatedAt: string;
}

export type PriorityLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface PriorityFactor {
  name: string;
  impact: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  detail: string;
}

export interface PriorityRecommendation {
  incidentId: string;
  recommendedPriority: PriorityLevel;
  currentPriority?: PriorityLevel;
  factors: PriorityFactor[];
  explanation: string;
  isHumanOverridden: boolean;
  overriddenPriority?: PriorityLevel;
  overrideReason?: string;
  overriddenBy?: string;
  evaluatedAt: string;
}

export interface VolunteerMatchResult {
  opportunityId: string;
  volunteerId: string;
  volunteerName: string;
  matchScore: number; // 0 - 100
  skillMatch: {
    matched: string[];
    missing: string[];
  };
  locationMatch: boolean;
  availabilityMatch: boolean;
  preferredTaskMatch: boolean;
  capacityMatch: boolean;
  explanation: string;
  isRecommended: boolean;
}

export interface CandidateAlertInsight {
  id: string;
  incidentId: string;
  incidentTitle: string;
  targetArea: string;
  suggestedUrgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  candidateTitle: string;
  suggestedMessage: string;
  triggerReason: string;
  supportingFactors: string[];
  isPublished: boolean; // Must always start false; engine never publishes
  createdAt: string;
}

export type RecommendationType =
  | "CAMPAIGN"
  | "VOLUNTEER"
  | "INCIDENT"
  | "UPDATE";

export interface UserRecommendation {
  id: string;
  type: RecommendationType;
  title: string;
  relatedIncidentTitle?: string;
  targetRoute: string;
  status: string;
  relevanceReason: string;
  urgencyLevel: "NORMAL" | "HIGH";
  isEligible: boolean;
}

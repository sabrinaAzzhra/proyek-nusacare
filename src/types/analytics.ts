export interface IncidentAnalyticsData {
  totalIncidents: number;
  activeCount: number;
  recoveryCount: number;
  closedCount: number;
  averageDurationDays: number;
  disasterTypeDistribution: {
    type: string;
    count: number;
    percentage: number;
  }[];
  geographicDistribution: {
    region: string;
    count: number;
  }[];
}

export interface VerificationAnalyticsData {
  totalReports: number;
  verifiedCount: number;
  rejectedCount: number;
  moreInfoCount: number;
  pendingCount: number;
  averageTurnaroundMinutes: number;
  duplicateRelatedPatterns: {
    potentialDuplicates: number;
    relatedReports: number;
    uniqueReports: number;
    duplicatePercentage: number;
  };
}

export interface DonationAnalyticsData {
  totalCampaigns: number;
  totalTarget: number;
  totalCollected: number;
  totalDisbursed: number;
  completionRate: number; // percentage
  averageCampaignDurationDays: number;
}

export interface VolunteerAnalyticsData {
  totalRequired: number;
  totalApplications: number;
  acceptedCount: number;
  assignedCount: number;
  completedCount: number;
  noShowCount: number;
  acceptanceRate: number; // percentage
}

export interface AidAnalyticsData {
  totalRequests: number;
  verifiedRequests: number;
  fulfilledRequests: number;
  pendingRequests: number;
  fulfillmentRate: number; // percentage
  averageDeliveryDurationHours: number;
}

export interface ResponseAnalyticsData {
  reportToVerificationMinutes: number;
  verificationToAssessmentHours: number;
  assessmentToCampaignHours: number;
  overallResponseCompletionDays: number;
}

export interface AnalyticsFilterDTO {
  dateRange?: "7d" | "30d" | "90d" | "all";
  region?: string;
  disasterType?: string;
  status?: string;
}

export interface OfficerAnalyticsReport {
  scopeRegion: string;
  generatedAt: string;
  filter: AnalyticsFilterDTO;
  availableRegions?: string[];
  incident: IncidentAnalyticsData;
  verification: VerificationAnalyticsData;
  donation: DonationAnalyticsData;
  volunteer: VolunteerAnalyticsData;
  aid: AidAnalyticsData;
  response: ResponseAnalyticsData;
}

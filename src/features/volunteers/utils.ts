import { VolunteerCampaign, VolunteerOpportunity } from "@/types/volunteers";

export function formatVolunteersText(text: string): string {
  return text.trim();
}

/**
 * Strips internal operational notes and sensitive personal volunteer fields
 * before returning campaign/activity information to public or citizen endpoints.
 */
export function toPublicVolunteerOpportunity(opp: VolunteerOpportunity): VolunteerOpportunity {
  return {
    id: opp.id,
    campaignId: opp.campaignId,
    incidentId: opp.incidentId,
    incidentTitle: opp.incidentTitle,
    taskTitle: opp.taskTitle,
    taskCategory: opp.taskCategory,
    description: opp.description,
    requiredSkills: [...(opp.requiredSkills || [])],
    quantityNeeded: opp.quantityNeeded,
    quantityApplied: opp.quantityApplied,
    quantityApproved: opp.quantityApproved,
    scheduleStartDate: opp.scheduleStartDate,
    scheduleEndDate: opp.scheduleEndDate,
    location: opp.location,
    instructions: "",
    safetyGuidelines: opp.safetyGuidelines,
    status: opp.status,
    createdAt: opp.createdAt,
  };
}

export function toPublicVolunteerCampaign(campaign: VolunteerCampaign): VolunteerCampaign {
  return {
    ...campaign,
    createdBy: {
      id: "official",
      name: "Tim Pengelola Relawan NusaCare",
      role: "officer",
    },
    opportunities: (campaign.opportunities || []).map(toPublicVolunteerOpportunity),
  };
}

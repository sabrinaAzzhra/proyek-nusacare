"use client";

import { useState, useEffect, useCallback } from "react";
import { useAutoSync } from "@/lib/hooks/useAutoSync";
import {
  VolunteerCampaign,
  VolunteerCampaignStatus,
  VolunteerOpportunity,
  VolunteerApplication,
  VolunteerApplicationStatus,
  VolunteerAssignment,
  VolunteerAssignmentStatus,
  SmartMatchRecommendation,
  VolunteerUpdate,
  CreateVolunteerCampaignDTO,
  UpdateVolunteerCampaignDTO,
  CreateVolunteerUpdateDTO,
  CreateVolunteerOpportunityDTO,
  CreateVolunteerApplicationDTO,
  AssignVolunteerDTO,
} from "@/types/volunteers";
import { volunteersRepository } from "../repositories";

export function useVolunteerCampaigns(filters?: {
  status?: VolunteerCampaignStatus;
  incidentId?: string;
}) {
  const [campaigns, setCampaigns] = useState<VolunteerCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterStatus = filters?.status;
  const filterIncidentId = filters?.incidentId;

  const fetchCampaigns = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await volunteersRepository.getCampaigns({
        status: filterStatus,
        incidentId: filterIncidentId,
      });
      setCampaigns(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat kampanye relawan"
        );
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterStatus, filterIncidentId]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  useAutoSync(() => fetchCampaigns(true));

  const refreshCampaigns = useCallback(() => fetchCampaigns(false), [fetchCampaigns]);

  const createCampaign = async (
    dto: CreateVolunteerCampaignDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const created = await volunteersRepository.createCampaign(dto, officer);
    await fetchCampaigns();
    return created;
  };

  const updateCampaign = async (
    id: string,
    dto: UpdateVolunteerCampaignDTO,
    officer?: { id: string; name: string; role: string }
  ) => {
    const updated = await volunteersRepository.updateCampaign(id, dto, officer);
    await fetchCampaigns();
    return updated;
  };

  const updateStatus = async (
    id: string,
    status: VolunteerCampaignStatus
  ) => {
    const updated = await volunteersRepository.updateCampaignStatus(id, status);
    await fetchCampaigns();
    return updated;
  };

  const addUpdate = async (
    dto: CreateVolunteerUpdateDTO,
    actor: { id: string; name: string; role: string }
  ) => {
    const created = await volunteersRepository.addUpdate(dto, actor);
    await fetchCampaigns();
    return created;
  };

  return {
    campaigns,
    isLoading,
    error,
    refresh: refreshCampaigns,
    createCampaign,
    updateCampaign,
    updateStatus,
    addUpdate,
  };
}

export function useVolunteerCampaignDetail(id: string) {
  const [campaign, setCampaign] = useState<VolunteerCampaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await volunteersRepository.getCampaignById(id);
      if (!data) {
        setError("Kampanye relawan tidak ditemukan");
      }
      setCampaign(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail kampanye"
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return {
    campaign,
    isLoading,
    error,
    refresh: fetchDetail,
  };
}

export function useVolunteerOpportunities(filters?: {
  campaignId?: string;
  incidentId?: string;
  status?: "OPEN" | "FULL" | "CLOSED";
}) {
  const [opportunities, setOpportunities] = useState<VolunteerOpportunity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterCampaignId = filters?.campaignId;
  const filterIncidentId = filters?.incidentId;
  const filterStatus = filters?.status;

  const fetchOpportunities = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await volunteersRepository.getOpportunities({
        campaignId: filterCampaignId,
        incidentId: filterIncidentId,
        status: filterStatus,
      });
      setOpportunities(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat peluang relawan"
        );
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterCampaignId, filterIncidentId, filterStatus]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  useAutoSync(() => fetchOpportunities(true));

  const refreshOpportunities = useCallback(() => fetchOpportunities(false), [fetchOpportunities]);

  const createOpportunity = async (dto: CreateVolunteerOpportunityDTO) => {
    const created = await volunteersRepository.createOpportunity(dto);
    await fetchOpportunities();
    return created;
  };

  return {
    opportunities,
    isLoading,
    error,
    refresh: refreshOpportunities,
    createOpportunity,
  };
}

export function useVolunteerOpportunityDetail(id: string) {
  const [opportunity, setOpportunity] = useState<VolunteerOpportunity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await volunteersRepository.getOpportunityById(id);
      if (!data) {
        setError("Peluang relawan tidak ditemukan");
      }
      setOpportunity(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail peluang relawan"
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return {
    opportunity,
    isLoading,
    error,
    refresh: fetchDetail,
  };
}

export function useVolunteerApplications(filters?: {
  opportunityId?: string;
  userId?: string;
  status?: VolunteerApplicationStatus;
}) {
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterOpportunityId = filters?.opportunityId;
  const filterUserId = filters?.userId;
  const filterStatus = filters?.status;

  const fetchApplications = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await volunteersRepository.getApplications({
        opportunityId: filterOpportunityId,
        userId: filterUserId,
        status: filterStatus,
      });
      setApplications(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat data pendaftaran relawan"
        );
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterOpportunityId, filterUserId, filterStatus]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useAutoSync(() => fetchApplications(true));

  const refreshApplications = useCallback(() => fetchApplications(false), [fetchApplications]);

  const apply = async (dto: CreateVolunteerApplicationDTO) => {
    const created = await volunteersRepository.createApplication(dto);
    await fetchApplications();
    return created;
  };

  const review = async (
    id: string,
    status: "APPROVED" | "REJECTED" | "WAITLISTED",
    reviewNotes?: string,
    reviewerName?: string
  ) => {
    const updated = await volunteersRepository.reviewApplication(
      id,
      status,
      reviewNotes,
      reviewerName
    );
    await fetchApplications();
    return updated;
  };

  return {
    applications,
    isLoading,
    error,
    refresh: refreshApplications,
    apply,
    review,
  };
}

export function useVolunteerAssignments(filters?: {
  volunteerId?: string;
  incidentId?: string;
  status?: VolunteerAssignmentStatus;
}) {
  const [assignments, setAssignments] = useState<VolunteerAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterVolunteerId = filters?.volunteerId;
  const filterIncidentId = filters?.incidentId;
  const filterStatus = filters?.status;

  const fetchAssignments = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await volunteersRepository.getAssignments({
        volunteerId: filterVolunteerId,
        incidentId: filterIncidentId,
        status: filterStatus,
      });
      setAssignments(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat data penugasan relawan"
        );
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterVolunteerId, filterIncidentId, filterStatus]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  useAutoSync(() => fetchAssignments(true));

  const refreshAssignments = useCallback(() => fetchAssignments(false), [fetchAssignments]);

  const assign = async (
    dto: AssignVolunteerDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const res = await volunteersRepository.assignVolunteer(dto, officer);
    await fetchAssignments();
    return res;
  };

  const updateStatus = async (
    id: string,
    status: VolunteerAssignmentStatus
  ) => {
    const res = await volunteersRepository.updateAssignmentStatus(id, status);
    await fetchAssignments();
    return res;
  };

  return {
    assignments,
    isLoading,
    error,
    refresh: refreshAssignments,
    assign,
    updateStatus,
  };
}

export function useSmartVolunteerMatch(userSkills: string[]) {
  const [recommendations, setRecommendations] = useState<
    SmartMatchRecommendation[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  // Stabilize userSkills dependency so new array references don't trigger infinite re-render loops
  const skillsKey = (userSkills || []).join(",");

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    volunteersRepository
      .getSmartMatchRecommendations(userSkills)
      .then((data) => {
        if (isMounted) {
          setRecommendations(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillsKey]);

  return { recommendations, isLoading };
}

export function useVolunteerApplicationDetail(id: string) {
  const [application, setApplication] = useState<VolunteerApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await volunteersRepository.getApplicationById(id);
      if (!data) {
        setError("Pendaftaran relawan tidak ditemukan");
      }
      setApplication(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail pendaftaran relawan"
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return { application, isLoading, error, refresh: fetchDetail };
}

export function useVolunteerAssignmentDetail(id: string) {
  const [assignment, setAssignment] = useState<VolunteerAssignment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await volunteersRepository.getAssignmentById(id);
      if (!data) {
        setError("Penugasan relawan tidak ditemukan");
      }
      setAssignment(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail penugasan relawan"
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return { assignment, isLoading, error, refresh: fetchDetail };
}

export function useVolunteerUpdates(campaignId?: string) {
  const [updates, setUpdates] = useState<VolunteerUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUpdates = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await volunteersRepository.getUpdates(campaignId);
      setUpdates(data);
    } finally {
      setIsLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    fetchUpdates();
  }, [fetchUpdates]);

  const addUpdate = async (
    dto: CreateVolunteerUpdateDTO,
    actor: { id: string; name: string; role: string }
  ) => {
    const created = await volunteersRepository.addUpdate(dto, actor);
    await fetchUpdates();
    return created;
  };

  return { updates, isLoading, refresh: fetchUpdates, addUpdate };
}


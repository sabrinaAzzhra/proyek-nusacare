"use client";

import { useState, useEffect, useCallback } from "react";
import {
  PartnerOrganization,
  PartnerAssignment,
  PartnerStatus,
  PartnerAssignmentStatus,
  CreatePartnerDTO,
  VerifyPartnerDTO,
  CreatePartnerAssignmentDTO,
} from "@/types/partner";
import { CanonicalPermission, Scope } from "@/types/role";
import { partnerRepository } from "../repositories/partnerRepository";

export function usePartners(partnerId?: string) {
  const [partners, setPartners] = useState<PartnerOrganization[]>([]);
  const [assignments, setAssignments] = useState<PartnerAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [pts, asgs] = await Promise.all([
        partnerRepository.getPartners(),
        partnerRepository.getPartnerAssignments(partnerId),
      ]);
      setPartners(pts);
      setAssignments(asgs);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data mitra");
    } finally {
      setIsLoading(false);
    }
  }, [partnerId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createPartner = useCallback(
    async (dto: CreatePartnerDTO) => {
      const created = await partnerRepository.createPartner(dto);
      await refresh();
      return created;
    },
    [refresh]
  );

  const verifyPartner = useCallback(
    async (dto: VerifyPartnerDTO) => {
      const verified = await partnerRepository.verifyPartner(dto);
      await refresh();
      return verified;
    },
    [refresh]
  );

  const updatePermissions = useCallback(
    async (targetId: string, perms: CanonicalPermission[]) => {
      const updated = await partnerRepository.updatePartnerPermissions(targetId, perms);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const updateScopes = useCallback(
    async (targetId: string, scopes: Scope[]) => {
      const updated = await partnerRepository.updatePartnerScopes(targetId, scopes);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const setStatus = useCallback(
    async (targetId: string, status: PartnerStatus, notes?: string) => {
      const updated = await partnerRepository.setPartnerStatus(targetId, status, notes);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const createAssignment = useCallback(
    async (dto: CreatePartnerAssignmentDTO) => {
      const asg = await partnerRepository.createPartnerAssignment(dto);
      await refresh();
      return asg;
    },
    [refresh]
  );

  const updateAssignmentStatus = useCallback(
    async (assignmentId: string, status: PartnerAssignmentStatus) => {
      const updated = await partnerRepository.updatePartnerAssignmentStatus(assignmentId, status);
      await refresh();
      return updated;
    },
    [refresh]
  );

  return {
    partners,
    assignments,
    isLoading,
    error,
    refresh,
    createPartner,
    verifyPartner,
    updatePermissions,
    updateScopes,
    setStatus,
    createAssignment,
    updateAssignmentStatus,
  };
}

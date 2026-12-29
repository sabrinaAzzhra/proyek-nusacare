"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DonationCampaign,
  DonationCampaignStatus,
  DonationTransaction,
  DonationTransactionStatus,
  FundAllocation,
  FundUsage,
  FundSummary,
  CreateDonationCampaignDTO,
  UpdateDonationCampaignDTO,
  CreateCampaignUpdateDTO,
  RecordVerifiedFundReceiptDTO,
  CreateFundAllocationDTO,
  CreateFundUsageDTO,
} from "@/types/donations";
import { donationsRepository } from "../repositories";

export function useDonationCampaigns(filters?: {
  status?: DonationCampaignStatus;
  incidentId?: string;
}) {
  const [campaigns, setCampaigns] = useState<DonationCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterStatus = filters?.status;
  const filterIncidentId = filters?.incidentId;

  const fetchCampaigns = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await donationsRepository.getCampaigns({
        status: filterStatus,
        incidentId: filterIncidentId,
      });
      setCampaigns(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat kampanye donasi"
      );
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus, filterIncidentId]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const createCampaign = async (
    dto: CreateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const created = await donationsRepository.createCampaign(dto, officer);
    await fetchCampaigns();
    return created;
  };

  const updateCampaign = async (
    id: string,
    dto: UpdateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const updated = await donationsRepository.updateCampaign(id, dto, officer);
    await fetchCampaigns();
    return updated;
  };

  const addCampaignUpdate = async (
    id: string,
    dto: CreateCampaignUpdateDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const updated = await donationsRepository.addCampaignUpdate(id, dto, officer);
    await fetchCampaigns();
    return updated;
  };

  const updateStatus = async (
    id: string,
    status: DonationCampaignStatus,
    officer?: { id: string; name: string; role: string }
  ) => {
    const updated = await donationsRepository.updateCampaignStatus(id, status, officer);
    await fetchCampaigns();
    return updated;
  };

  const recordVerifiedFundReceipt = async (
    dto: RecordVerifiedFundReceiptDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const updated = await donationsRepository.recordVerifiedFundReceipt(dto, officer);
    await fetchCampaigns();
    return updated;
  };

  return {
    campaigns,
    isLoading,
    error,
    refresh: fetchCampaigns,
    createCampaign,
    updateCampaign,
    addCampaignUpdate,
    updateStatus,
    recordVerifiedFundReceipt,
  };
}

export function useDonationCampaignDetail(id: string) {
  const [campaign, setCampaign] = useState<DonationCampaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await donationsRepository.getCampaignById(id);
      if (!data) {
        setError("Kampanye donasi tidak ditemukan");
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

export function useDonationTransactions(filters?: {
  campaignId?: string;
  donorId?: string;
  status?: DonationTransactionStatus;
}) {
  const [transactions, setTransactions] = useState<DonationTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterCampaignId = filters?.campaignId;
  const filterDonorId = filters?.donorId;
  const filterStatus = filters?.status;

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await donationsRepository.getTransactions({
        campaignId: filterCampaignId,
        donorId: filterDonorId,
        status: filterStatus,
      });
      setTransactions(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat transaksi donasi"
      );
    } finally {
      setIsLoading(false);
    }
  }, [filterCampaignId, filterDonorId, filterStatus]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const verifyTransaction = async (
    transactionId: string,
    decision: "APPROVE" | "REJECT",
    note?: string,
    officer?: { id: string; name: string; role: string }
  ) => {
    const updated = await donationsRepository.verifyTransaction(
      transactionId,
      decision,
      note,
      officer
    );
    await fetchTransactions();
    return updated;
  };

  return {
    transactions,
    isLoading,
    error,
    refresh: fetchTransactions,
    verifyTransaction,
  };
}

export function useFundManagement(campaignId: string) {
  const [summary, setSummary] = useState<FundSummary | null>(null);
  const [allocations, setAllocations] = useState<FundAllocation[]>([]);
  const [usages, setUsages] = useState<FundUsage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFunds = useCallback(async () => {
    if (!campaignId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [sum, allocs, usg] = await Promise.all([
        donationsRepository.getFundSummary(campaignId),
        donationsRepository.getFundAllocations(campaignId),
        donationsRepository.getFundUsages(campaignId),
      ]);
      setSummary(sum);
      setAllocations(allocs);
      setUsages(usg);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data keuangan"
      );
    } finally {
      setIsLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    fetchFunds();
  }, [fetchFunds]);

  const allocateFunds = async (
    dto: CreateFundAllocationDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const res = await donationsRepository.createFundAllocation(dto, officer);
    await fetchFunds();
    return res;
  };

  const recordUsage = async (
    dto: CreateFundUsageDTO,
    officer: { id: string; name: string; role: string }
  ) => {
    const res = await donationsRepository.createFundUsage(dto, officer);
    await fetchFunds();
    return res;
  };

  return {
    summary,
    allocations,
    usages,
    isLoading,
    error,
    refresh: fetchFunds,
    allocateFunds,
    recordUsage,
  };
}

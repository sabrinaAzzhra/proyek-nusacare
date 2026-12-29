import { apiRequest } from "@/lib/api/client";
import {
  CreateCampaignUpdateDTO,
  CreateDonationCampaignDTO,
  CreateDonationTransactionDTO,
  CreateFundAllocationDTO,
  CreateFundUsageDTO,
  DonationCampaign,
  DonationCampaignStatus,
  DonationTransaction,
  DonationTransactionStatus,
  FundAllocation,
  FundSummary,
  FundUsage,
  RecordVerifiedFundReceiptDTO,
  UpdateDonationCampaignDTO,
} from "@/types/donations";
import { IDonationsRepository } from "./donations.repository";

export class DonationsApiRepository implements IDonationsRepository {
  async getCampaigns(filters?: {
    status?: DonationCampaignStatus;
    incidentId?: string;
  }): Promise<DonationCampaign[]> {
    const qs = new URLSearchParams();
    if (filters?.status) qs.set("status", filters.status);
    if (filters?.incidentId) qs.set("incidentId", filters.incidentId);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await apiRequest<DonationCampaign[]>(`/api/donations/campaigns${suffix}`);
    return Array.isArray(res) ? res : [];
  }

  async getCampaignById(id: string): Promise<DonationCampaign | null> {
    try {
      return await apiRequest<DonationCampaign>(`/api/donations/campaigns/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  }

  async createCampaign(dto: CreateDonationCampaignDTO): Promise<DonationCampaign> {
    return apiRequest<DonationCampaign>("/api/donations/campaigns", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async updateCampaign(
    id: string,
    dto: UpdateDonationCampaignDTO
  ): Promise<DonationCampaign> {
    return apiRequest<DonationCampaign>(`/api/donations/campaigns/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }

  async addCampaignUpdate(
    id: string,
    dto: CreateCampaignUpdateDTO
  ): Promise<DonationCampaign> {
    return apiRequest<DonationCampaign>(`/api/donations/campaigns/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "add_update", update: dto }),
    });
  }

  async updateCampaignStatus(
    id: string,
    status: DonationCampaignStatus
  ): Promise<DonationCampaign> {
    return apiRequest<DonationCampaign>(`/api/donations/campaigns/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async recordVerifiedFundReceipt(
    dto: RecordVerifiedFundReceiptDTO
  ): Promise<DonationCampaign> {
    return apiRequest<DonationCampaign>(
      `/api/donations/campaigns/${encodeURIComponent(dto.campaignId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          action: "record_receipt",
          receipt: {
            sourceName: dto.sourceName,
            referenceNumber: dto.referenceNumber,
            amount: dto.amount,
            donorCountIncrement: dto.donorCountIncrement,
            notes: dto.notes,
          },
        }),
      }
    );
  }

  async getTransactions(filters?: {
    campaignId?: string;
    donorId?: string;
    status?: DonationTransactionStatus;
  }): Promise<DonationTransaction[]> {
    try {
      const qs = new URLSearchParams();
      if (filters?.campaignId) qs.set("campaignId", filters.campaignId);
      if (filters?.status) qs.set("status", filters.status);
      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      const res = await apiRequest<DonationTransaction[]>(
        `/api/donations/transactions${suffix}`
      );
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  }

  async getTransactionById(id: string): Promise<DonationTransaction | null> {
    try {
      return await apiRequest<DonationTransaction>(
        `/api/donations/transactions/${encodeURIComponent(id)}`
      );
    } catch {
      return null;
    }
  }

  async createTransaction(dto: CreateDonationTransactionDTO): Promise<DonationTransaction> {
    return apiRequest<DonationTransaction>("/api/donations/transactions", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async processPayment(
    transactionId: string,
    status: "PAID" | "FAILED" | "EXPIRED" | "REFUNDED" | "CANCELLED"
  ): Promise<DonationTransaction> {
    return apiRequest<DonationTransaction>(
      `/api/donations/transactions/${encodeURIComponent(transactionId)}/pay`,
      {
        method: "POST",
        body: JSON.stringify({ status }),
      }
    );
  }

  async verifyTransaction(
    transactionId: string,
    decision: "APPROVE" | "REJECT",
    note?: string
  ): Promise<DonationTransaction> {
    return apiRequest<DonationTransaction>(
      `/api/donations/transactions/${encodeURIComponent(transactionId)}/verify`,
      {
        method: "POST",
        body: JSON.stringify({ decision, note }),
      }
    );
  }

  async getFundAllocations(campaignId?: string): Promise<FundAllocation[]> {
    if (campaignId) {
      const camp = await this.getCampaignById(campaignId);
      return camp?.fundSummary?.allocations || [];
    }
    const campaigns = await this.getCampaigns();
    return campaigns.flatMap((c) => c.fundSummary?.allocations || []);
  }

  async createFundAllocation(dto: CreateFundAllocationDTO): Promise<FundAllocation> {
    return apiRequest<FundAllocation>(
      `/api/donations/campaigns/${encodeURIComponent(dto.campaignId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          action: "add_allocation",
          allocation: {
            category: dto.category,
            allocatedAmount: dto.allocatedAmount,
            description: dto.description,
          },
        }),
      }
    );
  }

  async getFundUsages(campaignId?: string): Promise<FundUsage[]> {
    if (campaignId) {
      const camp = await this.getCampaignById(campaignId);
      return camp?.fundSummary?.usages || [];
    }
    const campaigns = await this.getCampaigns();
    return campaigns.flatMap((c) => c.fundSummary?.usages || []);
  }

  async createFundUsage(dto: CreateFundUsageDTO): Promise<FundUsage> {
    return apiRequest<FundUsage>(
      `/api/donations/campaigns/${encodeURIComponent(dto.campaignId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          action: "add_usage",
          usage: {
            allocationId: dto.allocationId,
            category: dto.category,
            amount: dto.amount,
            description: dto.description,
            transactionDate: dto.transactionDate,
            receiptUrl: dto.receiptUrl,
          },
        }),
      }
    );
  }

  async getFundSummary(campaignId: string): Promise<FundSummary> {
    const camp = await this.getCampaignById(campaignId);
    if (camp?.fundSummary) return camp.fundSummary;
    return {
      campaignId,
      incidentId: camp?.incidentId || "",
      collectedAmount: camp?.collectedAmount || 0,
      availableAmount: camp?.collectedAmount || 0,
      allocatedAmount: 0,
      usedAmount: 0,
      remainingAllocatedAmount: 0,
      allocations: [],
      usages: [],
    };
  }
}

import { IDonationsRepository } from "./donations.repository";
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
  CreateDonationTransactionDTO,
  CreateFundAllocationDTO,
  CreateFundUsageDTO,
} from "@/types/donations";
import { mockStore } from "@/lib/data/mockStore";

export class DonationsMockRepository implements IDonationsRepository {
  async getCampaigns(filters?: {
    status?: DonationCampaignStatus;
    incidentId?: string;
  }): Promise<DonationCampaign[]> {
    return mockStore.getDonationCampaigns(filters);
  }

  async getCampaignById(id: string): Promise<DonationCampaign | null> {
    return mockStore.getDonationCampaignById(id);
  }

  async createCampaign(
    dto: CreateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign> {
    return mockStore.createDonationCampaign(dto, officer);
  }

  async updateCampaign(
    id: string,
    dto: UpdateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign> {
    return mockStore.updateDonationCampaign(id, dto, officer);
  }

  async addCampaignUpdate(
    id: string,
    dto: CreateCampaignUpdateDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign> {
    return mockStore.addDonationCampaignUpdate(id, dto, officer);
  }

  async updateCampaignStatus(
    id: string,
    status: DonationCampaignStatus,
    officer?: { id: string; name: string; role: string }
  ): Promise<DonationCampaign> {
    return mockStore.updateDonationCampaignStatus(id, status, officer);
  }

  async recordVerifiedFundReceipt(
    dto: RecordVerifiedFundReceiptDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign> {
    return mockStore.recordVerifiedFundReceipt(dto, officer);
  }

  async getTransactions(filters?: {
    campaignId?: string;
    donorId?: string;
    status?: DonationTransactionStatus;
  }): Promise<DonationTransaction[]> {
    return mockStore.getDonationTransactions(filters);
  }

  async getTransactionById(id: string): Promise<DonationTransaction | null> {
    return mockStore.getDonationTransactionById(id);
  }

  async createTransaction(
    dto: CreateDonationTransactionDTO
  ): Promise<DonationTransaction> {
    return mockStore.createDonationTransaction(dto);
  }

  async processPayment(
    transactionId: string,
    status: "PAID" | "FAILED" | "EXPIRED" | "REFUNDED" | "CANCELLED"
  ): Promise<DonationTransaction> {
    return mockStore.processPayment(transactionId, status);
  }

  async verifyTransaction(
    transactionId: string,
    decision: "APPROVE" | "REJECT",
    note?: string,
    officer?: { id: string; name: string; role: string }
  ): Promise<DonationTransaction> {
    const mapped = decision === "APPROVE" ? "PAID" : "FAILED";
    const updated = await mockStore.processPayment(transactionId, mapped);
    return {
      ...updated,
      status: decision === "APPROVE" ? "SUCCESS" : "REJECTED",
      verifiedBy: officer?.id,
      verifiedByName: officer?.name,
      verificationNote: note,
      verifiedAt: new Date().toISOString(),
    };
  }

  async getFundAllocations(campaignId?: string): Promise<FundAllocation[]> {
    return mockStore.getFundAllocations(campaignId);
  }

  async createFundAllocation(
    dto: CreateFundAllocationDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<FundAllocation> {
    return mockStore.createFundAllocation(dto, officer);
  }

  async getFundUsages(campaignId?: string): Promise<FundUsage[]> {
    return mockStore.getFundUsages(campaignId);
  }

  async createFundUsage(
    dto: CreateFundUsageDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<FundUsage> {
    return mockStore.createFundUsage(dto, officer);
  }

  async getFundSummary(campaignId: string): Promise<FundSummary> {
    return mockStore.getFundSummary(campaignId);
  }
}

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

export interface IDonationsRepository {
  getCampaigns(filters?: {
    status?: DonationCampaignStatus;
    incidentId?: string;
  }): Promise<DonationCampaign[]>;
  getCampaignById(id: string): Promise<DonationCampaign | null>;
  createCampaign(
    dto: CreateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign>;
  updateCampaign(
    id: string,
    dto: UpdateDonationCampaignDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign>;
  addCampaignUpdate(
    id: string,
    dto: CreateCampaignUpdateDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign>;
  updateCampaignStatus(
    id: string,
    status: DonationCampaignStatus,
    officer?: { id: string; name: string; role: string }
  ): Promise<DonationCampaign>;
  recordVerifiedFundReceipt(
    dto: RecordVerifiedFundReceiptDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<DonationCampaign>;
  getTransactions(filters?: {
    campaignId?: string;
    donorId?: string;
    status?: DonationTransactionStatus;
  }): Promise<DonationTransaction[]>;
  getTransactionById(id: string): Promise<DonationTransaction | null>;
  createTransaction(
    dto: CreateDonationTransactionDTO
  ): Promise<DonationTransaction>;
  processPayment(
    transactionId: string,
    status: "PAID" | "FAILED" | "EXPIRED" | "REFUNDED" | "CANCELLED"
  ): Promise<DonationTransaction>;
  verifyTransaction(
    transactionId: string,
    decision: "APPROVE" | "REJECT",
    note?: string,
    officer?: { id: string; name: string; role: string }
  ): Promise<DonationTransaction>;
  getFundAllocations(campaignId?: string): Promise<FundAllocation[]>;
  createFundAllocation(
    dto: CreateFundAllocationDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<FundAllocation>;
  getFundUsages(campaignId?: string): Promise<FundUsage[]>;
  createFundUsage(
    dto: CreateFundUsageDTO,
    officer: { id: string; name: string; role: string }
  ): Promise<FundUsage>;
  getFundSummary(campaignId: string): Promise<FundSummary>;
}

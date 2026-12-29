export type DonationCampaignStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "ACTIVE"
  | "CLOSING"
  | "CLOSED";

export interface DonationBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface CampaignNeedItem {
  id: string;
  item: string;
  quantity?: string;
  estimatedCost?: number;
  status?: "NEEDED" | "PARTIAL" | "FULFILLED";
}

export interface CampaignUpdateItem {
  id: string;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  imageUrl?: string;
}

export interface CampaignDocumentationItem {
  id: string;
  title: string;
  url: string;
  description?: string;
  uploadedAt: string;
}

export interface DonationCampaign {
  id: string;
  incidentId: string;
  incidentTitle: string;
  disasterType?: string;
  category?: string;
  location?: string;
  imageUrl?: string;
  organizer?: string;
  title: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  donorCount: number;
  purpose: string;
  beneficiaryDescription: string;
  startDate: string;
  endDate: string;
  status: DonationCampaignStatus;
  transparencySummary?: string;
  fundProgressSource?: string;
  needsBreakdown?: CampaignNeedItem[];
  updates?: CampaignUpdateItem[];
  documentationUrls?: CampaignDocumentationItem[];
  fundSummary?: FundSummary;
  bankAccounts?: DonationBankAccount[];
  createdBy: {
    id: string;
    name: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export type DonationPaymentMethod =
  | "QRIS"
  | "BCA_VA"
  | "MANDIRI_VA"
  | "BRI_VA"
  | "EWALLET_GOPAY"
  | "EWALLET_OVO";

export type DonationTransactionStatus =
  | "PENDING"
  | "WAITING_VERIFICATION"
  | "PAID"
  | "SUCCESS"
  | "CONFIRMED"
  | "ALLOCATED"
  | "USED"
  | "REPORTED"
  | "REJECTED"
  | "FAILED"
  | "EXPIRED"
  | "REFUNDED"
  | "CANCELLED";

export interface DonationTransaction {
  id: string;
  reference: string;
  campaignId: string;
  campaignTitle: string;
  incidentId: string;
  incidentTitle?: string;
  donorId: string;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  isAnonymous: boolean;
  amount: number;
  paymentMethod: DonationPaymentMethod;
  paymentDetails?: {
    merchantName?: string;
    provider?: string;
    nmid?: string;
    qrCodeUrl?: string;
    vaNumber?: string;
    expiryTime: string;
  };
  paymentProofUrl?: string;
  status: DonationTransactionStatus;
  prayerNotes?: string;
  notes?: string;
  paidAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  verifiedByName?: string;
  verificationNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type FundCategory =
  | "Pangan & Air"
  | "Medis & Sanitasi"
  | "Shelter & Logistik"
  | "Evakuasi & Operasional"
  | "Lainnya"
  | string;

export interface FundAllocation {
  id: string;
  campaignId: string;
  incidentId: string;
  category: FundCategory;
  allocatedAmount: number;
  description: string;
  allocatedBy: {
    id: string;
    name: string;
  };
  allocatedAt: string;
}

export interface FundUsage {
  id: string;
  campaignId: string;
  incidentId: string;
  allocationId?: string;
  category: FundCategory | string;
  amount: number;
  description: string;
  transactionDate: string;
  responsibleOfficer: {
    id: string;
    name: string;
  };
  receiptUrl?: string;
  createdAt: string;
}

export interface FundSummary {
  campaignId: string;
  incidentId: string;
  collectedAmount: number;
  availableAmount: number; // collectedAmount - totalAllocated
  allocatedAmount: number; // sum of allocations
  usedAmount: number; // sum of usages
  remainingAllocatedAmount: number; // allocatedAmount - usedAmount
  allocations: FundAllocation[];
  usages: FundUsage[];
}

export interface CreateDonationCampaignDTO {
  incidentId: string;
  title: string;
  description: string;
  disasterType?: string;
  category?: string;
  location?: string;
  imageUrl?: string;
  targetAmount: number;
  purpose: string;
  beneficiaryDescription: string;
  startDate: string;
  endDate: string;
  status?: DonationCampaignStatus;
  transparencySummary?: string;
  needsBreakdown?: CampaignNeedItem[];
  bankAccounts?: DonationBankAccount[];
}

export interface UpdateDonationCampaignDTO {
  title?: string;
  description?: string;
  disasterType?: string;
  category?: string;
  location?: string;
  imageUrl?: string;
  targetAmount?: number;
  purpose?: string;
  beneficiaryDescription?: string;
  startDate?: string;
  endDate?: string;
  status?: DonationCampaignStatus;
  transparencySummary?: string;
  needsBreakdown?: CampaignNeedItem[];
}

export interface CreateCampaignUpdateDTO {
  title: string;
  content: string;
  imageUrl?: string;
}

export interface RecordVerifiedFundReceiptDTO {
  campaignId: string;
  sourceName: string;
  referenceNumber: string;
  amount: number;
  donorCountIncrement: number;
  notes?: string;
}

export interface CreateDonationTransactionDTO {
  campaignId: string;
  amount: number;
  paymentMethod: DonationPaymentMethod;
  donorId?: string;
  isAnonymous?: boolean;
  prayerNotes?: string;
  notes?: string;
  donorName?: string;
  donorEmail?: string;
  donorPhone?: string;
}

export interface CreateFundAllocationDTO {
  campaignId: string;
  category: FundCategory;
  allocatedAmount: number;
  description: string;
}

export interface CreateFundUsageDTO {
  campaignId: string;
  allocationId?: string;
  category: FundCategory | string;
  amount: number;
  description: string;
  transactionDate: string;
  receiptUrl?: string;
}

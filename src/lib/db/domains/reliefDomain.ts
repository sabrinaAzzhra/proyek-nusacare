import { query } from "@/lib/db/mysql";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { insertRowIgnoreSafe, updateRowSafe } from "@/lib/db/rowHelpers";
import { AuthenticatedDbUser, parseJsonSafe } from "@/lib/api/http";
import {
  AidRequestStatus,
  AidTrackingStatus,
  AidUrgency,
} from "@/types/aid";
import {
  CampaignDocumentationItem,
  CampaignNeedItem,
  CampaignUpdateItem,
  CreateCampaignUpdateDTO,
  CreateDonationCampaignDTO,
  CreateFundAllocationDTO,
  CreateFundUsageDTO,
  DonationCampaignStatus,
  DonationPaymentMethod,
  DonationTransactionStatus,
  FundAllocation,
  FundUsage,
  RecordVerifiedFundReceiptDTO,
} from "@/types/donations";
import {
  AssignVolunteerDTO,
  CreateVolunteerCampaignDTO,
  CreateVolunteerOpportunityDTO,
  CreateVolunteerUpdateDTO,
  SmartMatchRecommendation,
  UpdateVolunteerCampaignDTO,
  VolunteerApplicationStatus,
  VolunteerCampaign,
  VolunteerCampaignStatus,
  VolunteerOpportunity,
  VolunteerProfileSnapshot,
  VolunteerUpdate,
} from "@/types/volunteers";
import { createUserNotification, isoString, parseArray } from "./shared";

function mapCampaignRow(r: Record<string, unknown>) {
  const allocations = parseArray<FundAllocation>(r.allocations_json);
  const usages = parseArray<FundUsage>(r.usages_json);
  const needsBreakdown = parseArray<CampaignNeedItem>(r.needs_breakdown_json);
  const updates = parseArray<CampaignUpdateItem>(r.updates_json);
  const documentationUrls = parseArray<CampaignDocumentationItem>(r.documentation_urls_json);
  const collectedAmount = Number(r.collected_amount || 0);
  const allocatedAmount = allocations.reduce((s, a) => s + Number(a.allocatedAmount || 0), 0);
  const usedAmount = usages.reduce((s, u) => s + Number(u.amount || 0), 0);
  const id = String(r.id);
  const incidentId = String(r.incident_id || "inc-1");

  return {
    id,
    incidentId,
    incidentTitle: String(r.incident_title || "Tanggap Darurat NusaCare"),
    disasterType: String(r.disaster_type || "Bencana Alam"),
    location: String(r.location || "Wilayah Terdampak Indonesia"),
    title: String(r.title || "Kampanye Donasi"),
    description: String(r.description || ""),
    category: String(r.category || "LOGISTIK"),
    organizer: String(r.organizer || "NusaCare Peduli & BPBD"),
    targetAmount: Number(r.target_amount || 0),
    collectedAmount,
    donorCount: Number(r.donor_count || 0),
    purpose: String(r.purpose || "Bantuan kemanusiaan darurat untuk warga terdampak."),
    beneficiaryDescription: String(r.beneficiary_description || "Warga terdampak di lokasi bencana."),
    startDate: isoString(r.start_date || r.created_at),
    endDate: isoString(r.end_date || new Date(Date.now() + 21 * 86400 * 1000)),
    status: String(r.status || "ACTIVE") as DonationCampaignStatus,
    imageUrl: r.image_url ? String(r.image_url) : undefined,
    transparencySummary: String(
      r.transparency_summary ||
        "Penyaluran diawasi langsung oleh BPBD setempat dan auditor resmi NusaCare."
    ),
    fundProgressSource: r.fund_progress_source ? String(r.fund_progress_source) : undefined,
    needsBreakdown,
    updates,
    documentationUrls,
    allocations,
    usages,
    fundSummary: {
      campaignId: id,
      incidentId,
      collectedAmount,
      availableAmount: Math.max(0, collectedAmount - allocatedAmount),
      allocatedAmount,
      usedAmount,
      remainingAllocatedAmount: Math.max(0, allocatedAmount - usedAmount),
      allocations,
      usages,
    },
    createdBy: {
      id: "officer-1",
      name: String(r.organizer || "Petugas NusaCare"),
      role: "officer",
    },
    createdAt: isoString(r.created_at),
    updatedAt: isoString(r.updated_at || r.created_at),
  };
}

function mapTransactionRow(r: Record<string, unknown>) {
  const details = parseJsonSafe<Record<string, unknown>>(r.payment_details_json, {});
  return {
    id: String(r.id),
    reference: String(r.reference_number || String(r.id).toUpperCase()),
    campaignId: String(r.campaign_id),
    campaignTitle: String(r.campaign_title || "Kampanye Donasi NusaCare"),
    incidentId: String(r.incident_id || "inc-1"),
    incidentTitle: String(r.incident_title || ""),
    donorId: String(r.donor_id || ""),
    donorName: r.is_anonymous ? "Hamba Allah" : String(r.donor_name || "Donatur"),
    donorEmail: String(r.donor_email || ""),
    donorPhone: String(r.donor_phone || ""),
    isAnonymous: r.is_anonymous === 1 || r.is_anonymous === true,
    amount: Number(r.amount || 0),
    fee: Number(r.fee || 0),
    paymentMethod: String(r.payment_method || "QRIS") as DonationPaymentMethod,
    paymentDetails: details,
    paymentProofUrl: r.payment_proof_url ? String(r.payment_proof_url) : undefined,
    status: String(r.status || "PENDING").toUpperCase() as DonationTransactionStatus,
    prayerNotes: String(r.prayer_notes || r.notes || ""),
    notes: String(r.notes || r.prayer_notes || ""),
    paidAt: r.paid_at ? isoString(r.paid_at) : undefined,
    verifiedAt: r.verified_at
      ? isoString(r.verified_at)
      : r.paid_at
        ? isoString(r.paid_at)
        : undefined,
    verifiedBy: r.verified_by ? String(r.verified_by) : undefined,
    verifiedByName: r.verified_by_name ? String(r.verified_by_name) : undefined,
    verificationNote: r.verification_note ? String(r.verification_note) : undefined,
    createdAt: isoString(r.created_at),
    updatedAt: isoString(r.updated_at || r.created_at),
  };
}

export async function listDonationCampaigns(params?: {
  incidentId?: string;
  status?: string;
  search?: string;
}) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM donation_campaigns ORDER BY created_at DESC"
  );
  let items = rows.map(mapCampaignRow);

  if (params?.incidentId) {
    items = items.filter((c) => c.incidentId === params.incidentId);
  }
  if (params?.status && params.status !== "ALL") {
    items = items.filter((c) => c.status.toUpperCase() === params.status!.toUpperCase());
  }
  if (params?.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.incidentTitle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }

  return items;
}

export async function getDonationCampaignDetail(id: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM donation_campaigns WHERE id = ? LIMIT 1",
    [id]
  );
  if (!rows || rows.length === 0) return null;

  const campaign = mapCampaignRow(rows[0]);
  const allocatedAmount = campaign.allocations.reduce((s, a) => s + Number(a.allocatedAmount || 0), 0);
  const usedAmount = campaign.usages.reduce((s, u) => s + Number(u.amount || 0), 0);

  return {
    ...campaign,
    fundSummary: {
      campaignId: campaign.id,
      incidentId: campaign.incidentId,
      collectedAmount: campaign.collectedAmount,
      availableAmount: Math.max(0, campaign.collectedAmount - allocatedAmount),
      allocatedAmount,
      usedAmount,
      remainingAllocatedAmount: Math.max(0, allocatedAmount - usedAmount),
      allocations: campaign.allocations,
      usages: campaign.usages,
    },
  };
}

export async function updateDonationCampaignInDb(
  id: string,
  patch: {
    title?: string;
    description?: string;
    disasterType?: string;
    category?: string;
    location?: string;
    imageUrl?: string;
    targetAmount?: number;
    purpose?: string;
    beneficiaryDescription?: string;
    status?: DonationCampaignStatus;
    transparencySummary?: string;
    needsBreakdown?: CampaignNeedItem[];
    updates?: CampaignUpdateItem[];
  }
) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM donation_campaigns WHERE id = ? LIMIT 1",
    [id]
  );
  if (!rows || rows.length === 0) return null;

  const updateFields: Record<string, unknown> = {};
  if (patch.title !== undefined) updateFields.title = patch.title;
  if (patch.description !== undefined) updateFields.description = patch.description;
  if (patch.disasterType !== undefined) updateFields.disaster_type = patch.disasterType;
  if (patch.category !== undefined) updateFields.category = patch.category;
  if (patch.location !== undefined) updateFields.location = patch.location;
  if (patch.imageUrl !== undefined) updateFields.image_url = patch.imageUrl;
  if (patch.targetAmount !== undefined) updateFields.target_amount = patch.targetAmount;
  if (patch.purpose !== undefined) updateFields.purpose = patch.purpose;
  if (patch.beneficiaryDescription !== undefined) {
    updateFields.beneficiary_description = patch.beneficiaryDescription;
  }
  if (patch.status !== undefined) updateFields.status = patch.status;
  if (patch.transparencySummary !== undefined) {
    updateFields.transparency_summary = patch.transparencySummary;
  }
  if (patch.needsBreakdown !== undefined) {
    updateFields.needs_breakdown_json = JSON.stringify(patch.needsBreakdown);
  }
  if (patch.updates !== undefined) {
    updateFields.updates_json = JSON.stringify(patch.updates);
  }

  if (Object.keys(updateFields).length > 0) {
    await updateRowSafe("donation_campaigns", "id", id, updateFields);
  }

  return getDonationCampaignDetail(id);
}

export async function createDonationCampaignInDb(
  dto: CreateDonationCampaignDTO,
  officer: { id: string; name: string; role: string }
) {
  await ensureUserSchemaReady();
  const id = `don-${Date.now()}`;
  const now = new Date();
  const incRows = await query<Record<string, unknown>[]>(
    "SELECT title, disaster_type, location_name FROM incidents WHERE id = ? OR code = ? LIMIT 1",
    [dto.incidentId, dto.incidentId]
  );
  const incTitle = String(incRows[0]?.title || "Tanggap Darurat NusaCare");

  await insertRowIgnoreSafe("donation_campaigns", {
    id,
    incident_id: dto.incidentId,
    incident_title: incTitle,
    disaster_type: dto.disasterType || String(incRows[0]?.disaster_type || "Bencana Alam"),
    location: dto.location || String(incRows[0]?.location_name || "Indonesia"),
    title: dto.title.trim(),
    description: dto.description.trim(),
    category: dto.category || "BENCANA_ALAM",
    organizer: "NusaCare Peduli & BPBD",
    target_amount: Number(dto.targetAmount || 0),
    collected_amount: 0,
    donor_count: 0,
    status: dto.status || "ACTIVE",
    purpose: dto.purpose.trim(),
    beneficiary_description: dto.beneficiaryDescription.trim(),
    start_date: dto.startDate ? new Date(dto.startDate) : now,
    end_date: dto.endDate ? new Date(dto.endDate) : new Date(now.getTime() + 30 * 86400 * 1000),
    image_url: dto.imageUrl || null,
    transparency_summary:
      dto.transparencySummary?.trim() ||
      "Penyaluran diawasi langsung oleh BPBD setempat dan auditor resmi NusaCare.",
    needs_breakdown_json: JSON.stringify(dto.needsBreakdown || []),
    updates_json: JSON.stringify([]),
    documentation_urls_json: JSON.stringify([]),
    bank_accounts_json: JSON.stringify(dto.bankAccounts || []),
    allocations_json: JSON.stringify([]),
    usages_json: JSON.stringify([]),
    created_at: now,
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-don-${Date.now()}`,
    timestamp: now,
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role,
    action: "DONATION_CAMPAIGN_CREATED",
    object_type: "donation_campaign",
    object_id: id,
    new_value: JSON.stringify({ title: dto.title.trim(), targetAmount: dto.targetAmount }),
    result: "SUCCESS",
  });

  return getDonationCampaignDetail(id);
}

export async function addCampaignUpdateInDb(
  campaignId: string,
  dto: CreateCampaignUpdateDTO,
  officer: { id: string; name: string; role: string }
) {
  const existing = await getDonationCampaignDetail(campaignId);
  if (!existing) return null;

  const newUpdate: CampaignUpdateItem = {
    id: `cupd-${Date.now()}`,
    title: dto.title.trim(),
    content: dto.content.trim(),
    authorName: officer.name,
    createdAt: new Date().toISOString(),
    imageUrl: dto.imageUrl,
  };
  const nextUpdates = [newUpdate, ...(existing.updates || [])];
  await updateRowSafe("donation_campaigns", "id", campaignId, {
    updates_json: JSON.stringify(nextUpdates),
  });
  return getDonationCampaignDetail(campaignId);
}

export async function recordVerifiedFundReceiptInDb(
  dto: RecordVerifiedFundReceiptDTO,
  officer: { id: string; name: string; role: string }
) {
  const existing = await getDonationCampaignDetail(dto.campaignId);
  if (!existing) return null;

  const nextCollected = existing.collectedAmount + Number(dto.amount || 0);
  const nextDonors = existing.donorCount + Number(dto.donorCountIncrement || 0);
  const sourceLabel = `${dto.sourceName} (${dto.referenceNumber})`;
  const receiptUpdate: CampaignUpdateItem = {
    id: `cupd-rcpt-${Date.now()}`,
    title: `Pencatatan Dana Terverifikasi (${dto.referenceNumber})`,
    content: `Diterima Rp ${Number(dto.amount || 0).toLocaleString("id-ID")} dari ${dto.sourceName}.${dto.notes ? ` Catatan: ${dto.notes}` : ""}`,
    authorName: officer.name,
    createdAt: new Date().toISOString(),
  };

  await updateRowSafe("donation_campaigns", "id", dto.campaignId, {
    collected_amount: nextCollected,
    donor_count: nextDonors,
    fund_progress_source: sourceLabel,
    updates_json: JSON.stringify([receiptUpdate, ...(existing.updates || [])]),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-rcpt-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role,
    action: "FUND_RECEIPT_RECORDED",
    object_type: "donation_campaign",
    object_id: dto.campaignId,
    new_value: JSON.stringify({ amount: dto.amount, referenceNumber: dto.referenceNumber }),
    result: "SUCCESS",
  });

  return getDonationCampaignDetail(dto.campaignId);
}

export async function createFundAllocationInDb(
  dto: CreateFundAllocationDTO,
  officer: { id: string; name: string; role: string }
) {
  const existing = await getDonationCampaignDetail(dto.campaignId);
  if (!existing) return null;

  const allocation: FundAllocation = {
    id: `alloc-${Date.now()}`,
    campaignId: dto.campaignId,
    incidentId: existing.incidentId,
    category: dto.category,
    allocatedAmount: Number(dto.allocatedAmount || 0),
    description: dto.description.trim(),
    allocatedBy: { id: officer.id, name: officer.name },
    allocatedAt: new Date().toISOString(),
  };

  const nextAllocations = [allocation, ...(existing.allocations || [])];
  await updateRowSafe("donation_campaigns", "id", dto.campaignId, {
    allocations_json: JSON.stringify(nextAllocations),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-alloc-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role,
    action: "FUND_ALLOCATION_CREATED",
    object_type: "donation_campaign",
    object_id: dto.campaignId,
    new_value: JSON.stringify(allocation),
    result: "SUCCESS",
  });

  return allocation;
}

export async function createFundUsageInDb(
  dto: CreateFundUsageDTO,
  officer: { id: string; name: string; role: string }
) {
  const existing = await getDonationCampaignDetail(dto.campaignId);
  if (!existing) return null;

  const usage: FundUsage = {
    id: `usage-${Date.now()}`,
    campaignId: dto.campaignId,
    incidentId: existing.incidentId,
    allocationId: dto.allocationId,
    category: dto.category,
    amount: Number(dto.amount || 0),
    description: dto.description.trim(),
    transactionDate: dto.transactionDate || new Date().toISOString(),
    responsibleOfficer: { id: officer.id, name: officer.name },
    receiptUrl: dto.receiptUrl,
    createdAt: new Date().toISOString(),
  };

  const nextUsages = [usage, ...(existing.usages || [])];
  await updateRowSafe("donation_campaigns", "id", dto.campaignId, {
    usages_json: JSON.stringify(nextUsages),
  });

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-use-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: officer.role,
    action: "FUND_USAGE_CREATED",
    object_type: "donation_campaign",
    object_id: dto.campaignId,
    new_value: JSON.stringify(usage),
    result: "SUCCESS",
  });

  return usage;
}

const PUBLIC_VISIBLE_DONATION_STATUSES = [
  "PENDING",
  "WAITING_VERIFICATION",
  "CONFIRMED",
  "PAID",
  "SUCCESS",
  "ALLOCATED",
  "USED",
  "REPORTED",
] as const;

export class DuplicateEventDonationError extends Error {
  public readonly existingTransaction: ReturnType<typeof mapTransactionRow>;

  constructor(existingTransaction: ReturnType<typeof mapTransactionRow>) {
    super("Kamu sudah melakukan donasi untuk event ini.");
    this.name = "DuplicateEventDonationError";
    this.existingTransaction = existingTransaction;
  }
}

export const DuplicateAccountDonationError = DuplicateEventDonationError;

export class InactiveCampaignError extends Error {
  constructor(message = "Kampanye donasi ini sudah tidak menerima donasi baru.") {
    super(message);
    this.name = "InactiveCampaignError";
  }
}

export async function findDonationForUserAndCampaign(
  userId: string,
  campaignId: string,
  userEmail?: string
) {
  await ensureUserSchemaReady();
  const cleanId = (userId || "").trim();
  const cleanCampaignId = (campaignId || "").trim();
  const cleanEmail = (userEmail || "").trim().toLowerCase();
  if (!cleanCampaignId || ((!cleanId || cleanId === "guest-donor") && !cleanEmail)) {
    return null;
  }

  let rows: Record<string, unknown>[] = [];
  if (cleanId && cleanId !== "guest-donor" && cleanEmail) {
    rows = await query<Record<string, unknown>[]>(
      `SELECT * FROM donation_transactions
       WHERE campaign_id = ?
         AND (donor_id = ? OR (donor_email != '' AND LOWER(donor_email) = ?))
       ORDER BY created_at DESC LIMIT 1`,
      [cleanCampaignId, cleanId, cleanEmail]
    );
  } else if (cleanId && cleanId !== "guest-donor") {
    rows = await query<Record<string, unknown>[]>(
      `SELECT * FROM donation_transactions
       WHERE campaign_id = ? AND donor_id = ?
       ORDER BY created_at DESC LIMIT 1`,
      [cleanCampaignId, cleanId]
    );
  } else {
    rows = await query<Record<string, unknown>[]>(
      `SELECT * FROM donation_transactions
       WHERE campaign_id = ? AND LOWER(donor_email) = ?
       ORDER BY created_at DESC LIMIT 1`,
      [cleanCampaignId, cleanEmail]
    );
  }

  return rows.length > 0 ? mapTransactionRow(rows[0]) : null;
}

export async function listDonationTransactions(params?: {
  donorId?: string;
  campaignId?: string;
  status?: string;
}) {
  await ensureUserSchemaReady();
  let sql = "SELECT * FROM donation_transactions WHERE 1=1";
  const bind: unknown[] = [];
  if (params?.donorId) {
    sql += " AND donor_id = ?";
    bind.push(params.donorId);
  }
  if (params?.campaignId) {
    sql += " AND campaign_id = ?";
    bind.push(params.campaignId);
  }
  sql += " ORDER BY created_at DESC";

  const rows = await query<Record<string, unknown>[]>(sql, bind);
  let items = rows.map(mapTransactionRow);
  if (params?.status && params.status !== "ALL") {
    items = items.filter((t) => t.status === params.status!.toUpperCase());
  }
  return items;
}

export async function listPublicCampaignDonations(campaignId: string, viewerUserId?: string) {
  const items = await listDonationTransactions({ campaignId });
  return items
    .filter((t) =>
      PUBLIC_VISIBLE_DONATION_STATUSES.includes(
        t.status as (typeof PUBLIC_VISIBLE_DONATION_STATUSES)[number]
      )
    )
    .map((t) => ({
      ...t,
      donorEmail: viewerUserId && t.donorId === viewerUserId ? t.donorEmail : "",
      donorPhone: viewerUserId && t.donorId === viewerUserId ? t.donorPhone : "",
    }));
}

export async function getDonationTransactionById(id: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM donation_transactions WHERE id = ? LIMIT 1",
    [id]
  );
  return rows.length > 0 ? mapTransactionRow(rows[0]) : null;
}

export async function createDonationTransaction(
  user: AuthenticatedDbUser | null,
  body: {
    campaignId: string;
    amount: number;
    paymentMethod: string;
    isAnonymous?: boolean;
    prayerNotes?: string;
    notes?: string;
    donorName?: string;
    donorEmail?: string;
    donorPhone?: string;
  }
) {
  await ensureUserSchemaReady();
  const campRows = await query<Record<string, unknown>[]>(
    "SELECT * FROM donation_campaigns WHERE id = ? LIMIT 1",
    [body.campaignId]
  );
  if (!campRows || campRows.length === 0) {
    return null;
  }
  const campaign = mapCampaignRow(campRows[0]);
  if (String(campaign.status).toUpperCase() !== "ACTIVE") {
    throw new InactiveCampaignError();
  }

  const txId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const reference = `NC-DON-${String(Date.now()).slice(-6)}`;
  const expiryTime = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const method = body.paymentMethod.toUpperCase();

  let paymentDetails: Record<string, unknown> = { expiryTime };
  if (method === "QRIS" || method.startsWith("EWALLET")) {
    paymentDetails = {
      type: "QRIS",
      merchantName: "BERDONASI DI PONHUB",
      provider: "GoPay Merchant",
      nmid: "ID1026534004290",
      paymentMethod: "QRIS",
      expiryTime,
    };
  } else {
    const bankPrefix = method.includes("MANDIRI")
      ? "8908"
      : method.includes("BRI")
        ? "8881"
        : "8808";
    const vaNumber = `${bankPrefix}${String(Date.now()).slice(-10)}`;
    paymentDetails = {
      type: method.includes("BANK_TRANSFER") ? "BANK_TRANSFER" : "VIRTUAL_ACCOUNT",
      bankName: method.replace("_VA", "").replace("_", " "),
      vaNumber,
      accountNumber: vaNumber,
      accountHolder: "Yayasan Kemanusiaan NusaCare",
      expiryTime,
    };
  }

  const donorId = user?.id || "guest-donor";
  const donorName = body.isAnonymous
    ? "Hamba Allah"
    : body.donorName?.trim() || user?.name || "Donatur NusaCare";
  const donorEmail = (body.donorEmail?.trim() || user?.email || "").trim();
  const donorPhone = body.donorPhone?.trim() || user?.phone || "";
  const note = body.prayerNotes?.trim() || body.notes?.trim() || "";

  if (user) {
    const existing = await findDonationForUserAndCampaign(
      donorId,
      campaign.id,
      donorEmail
    );
    if (existing) {
      throw new DuplicateEventDonationError(existing);
    }
  }

  try {
    await query(
      `INSERT INTO donation_transactions (
        id, reference_number, campaign_id, campaign_title, incident_id, incident_title,
        donor_id, donor_name, donor_email, donor_phone, is_anonymous, amount, fee,
        payment_method, payment_details_json, status, prayer_notes, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        txId,
        reference,
        campaign.id,
        campaign.title,
        campaign.incidentId,
        campaign.incidentTitle,
        donorId,
        donorName,
        donorEmail,
        donorPhone,
        body.isAnonymous ? 1 : 0,
        Number(body.amount),
        0,
        method,
        JSON.stringify(paymentDetails),
        "PENDING",
        note,
        note,
      ]
    );
  } catch (insertErr: unknown) {
    const errObj = insertErr as { code?: string; errno?: number };
    if (errObj?.code === "ER_DUP_ENTRY" || errObj?.errno === 1062) {
      const existing = await findDonationForUserAndCampaign(
        donorId,
        campaign.id,
        donorEmail
      );
      if (existing) {
        throw new DuplicateEventDonationError(existing);
      }
      throw new DuplicateEventDonationError(
        mapTransactionRow({
          id: txId,
          campaign_id: campaign.id,
          campaign_title: campaign.title,
          donor_id: donorId,
          donor_name: donorName,
          donor_email: donorEmail,
          amount: body.amount,
          status: "PENDING",
        })
      );
    }
    throw insertErr;
  }

  return getDonationTransactionById(txId);
}

export async function verifyDonationTransactionByAdminOrOfficer(
  txId: string,
  verifier: { id: string; name: string; role: string },
  decision: "APPROVE" | "REJECT",
  note?: string
) {
  await ensureUserSchemaReady();
  const tx = await getDonationTransactionById(txId);
  if (!tx) return null;

  const now = new Date();

  if (decision === "REJECT") {
    const wasCounted = ["PAID", "SUCCESS", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(
      tx.status
    );
    if (wasCounted) {
      await query(
        "UPDATE donation_campaigns SET collected_amount = GREATEST(0, collected_amount - ?), donor_count = GREATEST(0, donor_count - 1) WHERE id = ?",
        [tx.amount, tx.campaignId]
      );
    }

    const rejectReason = (note || "Bukti pembayaran tidak valid atau tidak sesuai mutasi.").trim();
    await updateRowSafe("donation_transactions", "id", txId, {
      status: "REJECTED",
      verified_at: now,
      verified_by: verifier.id,
      verified_by_name: verifier.name,
      verification_note: rejectReason,
    });

    if (tx.donorId && tx.donorId !== "guest-donor") {
      await createUserNotification({
        userId: tx.donorId,
        category: "Donation",
        title: `Verifikasi Donasi ${tx.reference} Ditolak`,
        message: `Pembayaran donasi untuk "${tx.campaignTitle}" ditolak: ${rejectReason}`,
        sourceType: "donation",
        sourceId: tx.id,
        deepLink: `/app/donations/${tx.campaignId}`,
      });
    }

    await insertRowIgnoreSafe("audit_logs", {
      id: `aud-don-rej-${Date.now()}`,
      timestamp: now,
      actor_id: verifier.id,
      actor_name: verifier.name,
      actor_role: verifier.role,
      action: "DONATION_PAYMENT_REJECTED",
      object_type: "donation_transaction",
      object_id: txId,
      old_value: JSON.stringify({ status: tx.status }),
      new_value: JSON.stringify({ status: "REJECTED", note: rejectReason }),
      result: "SUCCESS",
    });

    return getDonationTransactionById(txId);
  }

  const alreadyVerified = ["PAID", "SUCCESS", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(
    tx.status
  );
  if (!alreadyVerified) {
    const approveNote = (note || "Pembayaran terverifikasi valid oleh petugas.").trim();
    await updateRowSafe("donation_transactions", "id", txId, {
      status: "SUCCESS",
      paid_at: now,
      verified_at: now,
      verified_by: verifier.id,
      verified_by_name: verifier.name,
      verification_note: approveNote,
    });

    await query(
      "UPDATE donation_campaigns SET collected_amount = collected_amount + ?, donor_count = donor_count + 1 WHERE id = ?",
      [tx.amount, tx.campaignId]
    );

    if (tx.donorId && tx.donorId !== "guest-donor") {
      await createUserNotification({
        userId: tx.donorId,
        category: "Donation",
        title: `Donasi ${tx.reference} Terverifikasi`,
        message: `Terima kasih! Pembayaran donasi Rp ${tx.amount.toLocaleString("id-ID")} untuk "${tx.campaignTitle}" telah diverifikasi resmi.`,
        sourceType: "donation",
        sourceId: tx.id,
        deepLink: `/app/donations/${tx.campaignId}`,
      });
    }

    await insertRowIgnoreSafe("audit_logs", {
      id: `aud-don-app-${Date.now()}`,
      timestamp: now,
      actor_id: verifier.id,
      actor_name: verifier.name,
      actor_role: verifier.role,
      action: "DONATION_PAYMENT_APPROVED",
      object_type: "donation_transaction",
      object_id: txId,
      old_value: JSON.stringify({ status: tx.status }),
      new_value: JSON.stringify({ status: "SUCCESS", note: approveNote }),
      result: "SUCCESS",
    });
  }

  return getDonationTransactionById(txId);
}

export async function confirmDonationTransaction(
  txId: string,
  proofUrl?: string,
  verifier: { id: string; name: string; role: string } = {
    id: "system-verifier",
    name: "Verifikator NusaCare",
    role: "officer",
  }
) {
  await ensureUserSchemaReady();
  const tx = await getDonationTransactionById(txId);
  if (!tx) return null;
  if (proofUrl) {
    await updateRowSafe("donation_transactions", "id", txId, {
      payment_proof_url: proofUrl,
    });
  }
  return verifyDonationTransactionByAdminOrOfficer(txId, verifier, "APPROVE");
}

export async function submitCitizenPaymentConfirmation(
  txId: string,
  proofUrl?: string,
  actor?: { id: string; name: string; role: string }
) {
  await ensureUserSchemaReady();
  const tx = await getDonationTransactionById(txId);
  if (!tx) return null;

  const effectiveProofUrl = (proofUrl || tx.paymentProofUrl || "").trim();
  if (!effectiveProofUrl) {
    throw new Error("Bukti pembayaran wajib diunggah sebelum konfirmasi.");
  }

  if (tx.status === "REJECTED" || tx.status === "CANCELLED" || tx.status === "EXPIRED") {
    throw new Error(`Transaksi berstatus ${tx.status} tidak dapat dikonfirmasi lagi.`);
  }

  const nextStatus = ["SUCCESS", "PAID", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(
    tx.status
  )
    ? tx.status
    : "WAITING_VERIFICATION";

  await updateRowSafe("donation_transactions", "id", txId, {
    payment_proof_url: effectiveProofUrl,
    status: nextStatus,
  });

  if (actor) {
    await insertRowIgnoreSafe("audit_logs", {
      id: `aud-don-proof-${Date.now()}`,
      timestamp: new Date(),
      actor_id: actor.id,
      actor_name: actor.name,
      actor_role: actor.role,
      action: "DONATION_PROOF_SUBMITTED",
      object_type: "donation_transaction",
      object_id: txId,
      old_value: JSON.stringify({ status: tx.status }),
      new_value: JSON.stringify({ status: nextStatus, paymentProofUrl: effectiveProofUrl }),
      result: "SUCCESS",
    });
  }

  return getDonationTransactionById(txId);
}

export async function attachDonationPaymentProof(
  txId: string,
  proofUrl: string
) {
  return submitCitizenPaymentConfirmation(txId, proofUrl);
}

export async function cancelDonationTransaction(
  txId: string,
  actor?: { id: string; name: string; role: string },
  reason?: string
) {
  await ensureUserSchemaReady();
  const tx = await getDonationTransactionById(txId);
  if (!tx) return null;
  if (tx.status === "PENDING" || tx.status === "WAITING_VERIFICATION") {
    await updateRowSafe("donation_transactions", "id", txId, { status: "CANCELLED" });
    if (actor) {
      await insertRowIgnoreSafe("audit_logs", {
        id: `aud-don-cancel-${Date.now()}`,
        timestamp: new Date(),
        actor_id: actor.id,
        actor_name: actor.name,
        actor_role: actor.role,
        action: "DONATION_TRANSACTION_CANCELLED",
        object_type: "donation_transaction",
        object_id: txId,
        old_value: JSON.stringify({ status: tx.status, campaignId: tx.campaignId, donorId: tx.donorId }),
        new_value: JSON.stringify({ status: "CANCELLED", reason: reason || "Dibatalkan" }),
        result: "SUCCESS",
      });
    }
  }
  return getDonationTransactionById(txId);
}

export async function deleteDonationTransactionByAdmin(
  txId: string,
  adminUser: { id: string; name: string; role: string },
  reason?: string
) {
  await ensureUserSchemaReady();
  const tx = await getDonationTransactionById(txId);
  if (!tx) return null;

  const wasCounted = ["PAID", "SUCCESS", "CONFIRMED", "ALLOCATED", "USED", "REPORTED"].includes(
    tx.status
  );
  if (wasCounted) {
    await query(
      "UPDATE donation_campaigns SET collected_amount = GREATEST(0, collected_amount - ?), donor_count = GREATEST(0, donor_count - 1) WHERE id = ?",
      [tx.amount, tx.campaignId]
    );
  }

  await query("DELETE FROM donation_transactions WHERE id = ?", [txId]);

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-don-del-${Date.now()}`,
    timestamp: new Date(),
    actor_id: adminUser.id,
    actor_name: adminUser.name,
    actor_role: adminUser.role,
    action: "DONATION_TRANSACTION_DELETED",
    object_type: "donation_transaction",
    object_id: txId,
    old_value: JSON.stringify(tx),
    new_value: JSON.stringify({ deleted: true, reason: reason || "Penghapusan transaksi oleh administrator" }),
    result: "SUCCESS",
  });

  return tx;
}

// =========================================================================
// VOLUNTEERS DOMAIN
// =========================================================================

function mapVolunteerUpdateRow(r: Record<string, unknown>): VolunteerUpdate {
  return {
    id: String(r.id),
    campaignId: String(r.campaign_id),
    opportunityId: r.opportunity_id ? String(r.opportunity_id) : undefined,
    incidentId: r.incident_id ? String(r.incident_id) : undefined,
    title: String(r.title || "Pembaruan Kegiatan"),
    content: String(r.content || ""),
    activityResult: r.activity_result ? String(r.activity_result) : undefined,
    documentationUrls: parseArray<string>(r.documentation_urls_json),
    authorId: String(r.author_id || ""),
    authorName: String(r.author_name || "Koordinator"),
    authorRole: String(r.author_role || "officer"),
    createdAt: isoString(r.created_at),
  };
}

function mapVolunteerCampaignRow(
  r: Record<string, unknown>,
  opportunities: VolunteerOpportunity[] = [],
  updates: VolunteerUpdate[] = []
): VolunteerCampaign {
  const isGeneral = Boolean(r.is_general_activity);
  const campOpps = opportunities.filter((o) => o.campaignId === String(r.id));
  return {
    id: String(r.id),
    incidentId: r.incident_id ? String(r.incident_id) : "",
    incidentTitle: r.incident_title
      ? String(r.incident_title)
      : isGeneral
        ? "Kegiatan Kesiapsiagaan Umum"
        : "Penanganan Bencana Terkoordinasi",
    isGeneralActivity: isGeneral,
    disasterType: String(r.disaster_type || (isGeneral ? "Kesiapsiagaan & Sosial" : "Penanggulangan Bencana")),
    location: String(r.location || campOpps[0]?.location || "Wilayah Penugasan"),
    imageUrl: r.image_url ? String(r.image_url) : undefined,
    title: String(r.title || "Kegiatan Relawan NusaCare"),
    description: String(r.description || ""),
    startDate: isoString(r.start_date || r.created_at),
    endDate: isoString(r.end_date || new Date(Date.now() + 14 * 86400 * 1000)),
    status: String(r.status || "ACTIVE").toUpperCase() as VolunteerCampaignStatus,
    opportunities: campOpps,
    updates,
    documentationUrls: parseArray<string>(r.documentation_urls_json),
    activityResultSummary: r.activity_result_summary ? String(r.activity_result_summary) : undefined,
    totalNeeded: campOpps.reduce((acc, o) => acc + o.quantityNeeded, 0),
    totalApplied: campOpps.reduce((acc, o) => acc + o.quantityApplied, 0),
    totalApproved: campOpps.reduce((acc, o) => acc + o.quantityApproved, 0),
    createdBy: {
      id: "officer-1",
      name: String(r.created_by || "NusaCare Officer"),
      role: "officer",
    },
    createdAt: isoString(r.created_at),
    updatedAt: isoString(r.updated_at || r.created_at),
  };
}

export async function listVolunteerCampaignsFromDb(params?: {
  status?: VolunteerCampaignStatus;
  incidentId?: string;
}): Promise<VolunteerCampaign[]> {
  await ensureUserSchemaReady();
  const [campRows, oppRows, updateRows] = await Promise.all([
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_campaigns ORDER BY created_at DESC"),
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_opportunities ORDER BY created_at DESC"),
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_updates ORDER BY created_at DESC"),
  ]);

  const opportunities = oppRows.map(mapOpportunityRow);
  const updates = updateRows.map(mapVolunteerUpdateRow);
  let items = campRows.map((row) =>
    mapVolunteerCampaignRow(
      row,
      opportunities,
      updates.filter((u) => u.campaignId === String(row.id))
    )
  );
  if (params?.status) {
    items = items.filter((c) => c.status === params.status);
  }
  if (params?.incidentId) {
    items = items.filter((c) => c.incidentId === params.incidentId);
  }
  return items;
}

export async function createVolunteerCampaignInDb(
  user: AuthenticatedDbUser,
  dto: CreateVolunteerCampaignDTO
): Promise<VolunteerCampaign> {
  await ensureUserSchemaReady();
  if (!dto.isGeneralActivity && !dto.incidentId) {
    throw new Error("Kegiatan relawan operasional wajib ditautkan ke Incident, atau tandai sebagai kegiatan kesiapsiagaan umum.");
  }

  let incidentTitle = dto.isGeneralActivity ? "Kegiatan Kesiapsiagaan Umum" : "";
  let disasterType = dto.disasterType || (dto.isGeneralActivity ? "Kesiapsiagaan & Edukasi" : "Penanggulangan Bencana");
  if (dto.incidentId) {
    const incRows = await query<Record<string, unknown>[]>(
      "SELECT title, disaster_type FROM incidents WHERE id = ? LIMIT 1",
      [dto.incidentId]
    );
    if (incRows.length > 0) {
      incidentTitle = String(incRows[0].title || incidentTitle);
      disasterType = dto.disasterType || String(incRows[0].disaster_type || disasterType);
    }
  }

  const id = `vcamp-${Date.now()}`;
  await insertRowIgnoreSafe("volunteer_campaigns", {
    id,
    incident_id: dto.incidentId || null,
    incident_title: incidentTitle,
    disaster_type: disasterType,
    location: dto.location || "Wilayah Terdampak",
    image_url: dto.imageUrl || null,
    is_general_activity: dto.isGeneralActivity ? 1 : 0,
    title: dto.title,
    description: dto.description,
    start_date: new Date(dto.startDate),
    end_date: new Date(dto.endDate),
    status: dto.status || "DRAFT",
    created_by: user.name,
  });

  const createdRows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_campaigns WHERE id = ? LIMIT 1",
    [id]
  );
  return mapVolunteerCampaignRow(createdRows[0] || { id, ...dto, created_by: user.name });
}

export async function getVolunteerCampaignByIdFromDb(id: string): Promise<VolunteerCampaign | null> {
  await ensureUserSchemaReady();
  const [campRows, oppRows, updateRows] = await Promise.all([
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_campaigns WHERE id = ? LIMIT 1", [id]),
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_opportunities WHERE campaign_id = ? ORDER BY created_at DESC", [id]),
    query<Record<string, unknown>[]>("SELECT * FROM volunteer_updates WHERE campaign_id = ? ORDER BY created_at DESC", [id]),
  ]);
  if (!campRows || campRows.length === 0) return null;
  return mapVolunteerCampaignRow(
    campRows[0],
    oppRows.map(mapOpportunityRow),
    updateRows.map(mapVolunteerUpdateRow)
  );
}

export async function updateVolunteerCampaignInDb(
  id: string,
  dto: UpdateVolunteerCampaignDTO & { documentationUrls?: string[] }
): Promise<VolunteerCampaign | null> {
  await ensureUserSchemaReady();
  const existing = await getVolunteerCampaignByIdFromDb(id);
  if (!existing) return null;

  const updates: Record<string, unknown> = {};
  if (dto.title !== undefined) updates.title = dto.title;
  if (dto.description !== undefined) updates.description = dto.description;
  if (dto.disasterType !== undefined) updates.disaster_type = dto.disasterType;
  if (dto.location !== undefined) updates.location = dto.location;
  if (dto.imageUrl !== undefined) updates.image_url = dto.imageUrl;
  if (dto.startDate !== undefined) updates.start_date = new Date(dto.startDate);
  if (dto.endDate !== undefined) updates.end_date = new Date(dto.endDate);
  if (dto.activityResultSummary !== undefined) updates.activity_result_summary = dto.activityResultSummary;
  if (dto.documentationUrls !== undefined) updates.documentation_urls_json = JSON.stringify(dto.documentationUrls);
  if (dto.status !== undefined) updates.status = dto.status;

  if (Object.keys(updates).length > 0) {
    await updateRowSafe("volunteer_campaigns", "id", id, updates);
  }
  return getVolunteerCampaignByIdFromDb(id);
}

export async function listVolunteerUpdatesFromDb(campaignId?: string): Promise<VolunteerUpdate[]> {
  await ensureUserSchemaReady();
  const rows = campaignId
    ? await query<Record<string, unknown>[]>(
        "SELECT * FROM volunteer_updates WHERE campaign_id = ? ORDER BY created_at DESC",
        [campaignId]
      )
    : await query<Record<string, unknown>[]>("SELECT * FROM volunteer_updates ORDER BY created_at DESC");
  return rows.map(mapVolunteerUpdateRow);
}

export async function addVolunteerUpdateInDb(
  dto: CreateVolunteerUpdateDTO,
  actor: { id: string; name: string; role: string }
): Promise<VolunteerUpdate> {
  await ensureUserSchemaReady();
  const camp = await getVolunteerCampaignByIdFromDb(dto.campaignId);
  const id = `vupd-${Date.now()}`;
  await insertRowIgnoreSafe("volunteer_updates", {
    id,
    campaign_id: dto.campaignId,
    opportunity_id: dto.opportunityId || null,
    incident_id: camp?.incidentId || null,
    title: dto.title,
    content: dto.content,
    activity_result: dto.activityResult || null,
    documentation_urls_json: JSON.stringify(dto.documentationUrls || []),
    author_id: actor.id,
    author_name: actor.name,
    author_role: actor.role,
    created_at: new Date(),
  });
  const rows = await query<Record<string, unknown>[]>("SELECT * FROM volunteer_updates WHERE id = ? LIMIT 1", [id]);
  return mapVolunteerUpdateRow(rows[0] || { id, campaign_id: dto.campaignId, ...dto, author_id: actor.id, author_name: actor.name, author_role: actor.role });
}

export async function createVolunteerOpportunityInDb(
  dto: CreateVolunteerOpportunityDTO & { incidentId?: string }
): Promise<VolunteerOpportunity> {
  await ensureUserSchemaReady();
  let incidentId = dto.incidentId || "";
  let incidentTitle = "Kegiatan Relawan NusaCare";
  if (dto.campaignId && !incidentId) {
    const campRows = await query<{ incident_id: string | null; incident_title: string | null }[]>(
      "SELECT incident_id, incident_title FROM volunteer_campaigns WHERE id = ? LIMIT 1",
      [dto.campaignId]
    );
    if (campRows.length > 0 && campRows[0].incident_id) {
      incidentId = campRows[0].incident_id;
      incidentTitle = campRows[0].incident_title || incidentTitle;
    }
  }
  if (incidentId) {
    const incRows = await query<{ title: string }[]>(
      "SELECT title FROM incidents WHERE id = ? LIMIT 1",
      [incidentId]
    );
    if (incRows.length > 0) incidentTitle = incRows[0].title;
  }
  const id = `vol-${Date.now()}`;
  await insertRowIgnoreSafe("volunteer_opportunities", {
    id,
    campaign_id: dto.campaignId || "vcamp-01",
    incident_id: incidentId || null,
    incident_title: incidentTitle,
    task_title: dto.taskTitle,
    task_category: dto.taskCategory,
    organization: "NusaCare Relawan & BPBD",
    description: dto.description,
    required_skills: JSON.stringify(dto.requiredSkills || []),
    quantity_needed: Number(dto.quantityNeeded || 10),
    quantity_applied: 0,
    quantity_approved: 0,
    schedule_start_date: new Date(dto.scheduleStartDate),
    schedule_end_date: new Date(dto.scheduleEndDate),
    location: dto.location,
    instructions: dto.instructions || "",
    safety_guidelines: dto.safetyGuidelines || "",
    status: "OPEN",
    created_at: new Date(),
  });
  const created = await getVolunteerOpportunityById(id);
  return created!;
}

function mapOpportunityRow(r: Record<string, unknown>): VolunteerOpportunity & { organization: string } {
  return {
    id: String(r.id),
    campaignId: String(r.campaign_id || "vcamp-01"),
    incidentId: String(r.incident_id || "inc-1"),
    incidentTitle: String(r.incident_title || "Tanggap Darurat Bencana"),
    taskTitle: String(r.task_title || "Relawan Lapangan"),
    taskCategory: String(r.task_category || "Lainnya") as VolunteerOpportunity["taskCategory"],
    organization: String(r.organization || "NusaCare Relawan"),
    description: String(r.description || ""),
    requiredSkills: parseArray<string>(r.required_skills),
    quantityNeeded: Number(r.quantity_needed || 10),
    quantityApplied: Number(r.quantity_applied || 0),
    quantityApproved: Number(r.quantity_approved || 0),
    scheduleStartDate: isoString(r.schedule_start_date || r.created_at),
    scheduleEndDate: isoString(r.schedule_end_date || new Date(Date.now() + 5 * 86400 * 1000)),
    location: String(r.location || "Lokasi Penugasan"),
    instructions: String(r.instructions || ""),
    safetyGuidelines: String(r.safety_guidelines || ""),
    status: (String(r.status || "OPEN").toUpperCase() as VolunteerOpportunity["status"]),
    createdAt: isoString(r.created_at),
  };
}

export async function listVolunteerOpportunities(params?: {
  incidentId?: string;
  category?: string;
  search?: string;
}) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_opportunities ORDER BY created_at DESC"
  );
  let items = rows.map(mapOpportunityRow);
  if (params?.incidentId) {
    items = items.filter((o) => o.incidentId === params.incidentId);
  }
  if (params?.category && params.category !== "ALL") {
    items = items.filter((o) => o.taskCategory.toLowerCase().includes(params.category!.toLowerCase()));
  }
  if (params?.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (o) =>
        o.taskTitle.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        o.incidentTitle.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getVolunteerOpportunityById(id: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_opportunities WHERE id = ? LIMIT 1",
    [id]
  );
  return rows.length > 0 ? mapOpportunityRow(rows[0]) : null;
}

export async function getVolunteerSmartMatches(user?: AuthenticatedDbUser | null): Promise<SmartMatchRecommendation[]> {
  const opportunities = await listVolunteerOpportunities();
  const userSkills = (user?.volunteerProfile?.skills || []).map((s) => s.toLowerCase());
  const userArea = (user?.profileArea || user?.location || "").toLowerCase();

  return opportunities
    .filter((opp) => opp.status === "OPEN")
    .map((opp) => {
      const matchedSkills = opp.requiredSkills.filter((req) =>
        userSkills.some((us) => us.includes(req.toLowerCase()) || req.toLowerCase().includes(us))
      );
      const areaMatch =
        userArea.length > 2 &&
        (opp.location.toLowerCase().includes(userArea.split(",")[0].trim()) ||
          userArea.includes("bandung") && opp.location.toLowerCase().includes("bandung"));

      let score = 55;
      if (matchedSkills.length > 0) score += Math.min(30, matchedSkills.length * 18);
      if (areaMatch) score += 12;
      if (opp.quantityApproved < opp.quantityNeeded) score += 3;
      score = Math.min(99, score);

      return {
        opportunity: opp,
        matchScore: score,
        matchedSkills: matchedSkills.length > 0 ? matchedSkills : opp.requiredSkills.slice(0, 1),
        explanation:
          matchedSkills.length > 0
            ? `Kecocokan tinggi (${matchedSkills.join(", ")}) sesuai profil keahlian relawan Anda.`
            : `Dibutuhkan segera di ${opp.location} dengan kuota tersisa ${Math.max(0, opp.quantityNeeded - opp.quantityApproved)} posisi.`,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

function mapApplicationRow(r: Record<string, unknown>) {
  const snapshot = parseJsonSafe<VolunteerProfileSnapshot>(r.profile_snapshot_json, {
    skills: [],
    experience: "",
    availability: "",
    preferredTasks: [],
  });
  return {
    id: String(r.id),
    userId: String(r.user_id),
    userName: String(r.user_name || "Relawan"),
    userEmail: String(r.user_email || ""),
    userPhone: String(r.user_phone || ""),
    opportunityId: String(r.opportunity_id || ""),
    opportunityTitle: String(r.opportunity_title || "Misi Relawan"),
    campaignId: String(r.campaign_id || ""),
    incidentId: String(r.incident_id || ""),
    incidentTitle: String(r.incident_title || ""),
    profileSnapshot: snapshot,
    motivation: String(r.motivation || ""),
    status: String(r.status || "PENDING"),
    reviewNotes: r.review_notes ? String(r.review_notes) : undefined,
    submittedAt: isoString(r.submitted_at || r.created_at),
  };
}

export async function listVolunteerApplications(userId?: string) {
  await ensureUserSchemaReady();
  const rows = userId
    ? await query<Record<string, unknown>[]>(
        "SELECT * FROM volunteer_applications WHERE user_id = ? ORDER BY created_at DESC",
        [userId]
      )
    : await query<Record<string, unknown>[]>(
        "SELECT * FROM volunteer_applications ORDER BY created_at DESC"
      );
  return rows.map(mapApplicationRow);
}

export async function applyAsVolunteer(
  user: AuthenticatedDbUser,
  body: {
    opportunityId: string;
    skills?: string[];
    experience?: string;
    availability?: string;
    preferredTasks?: string[];
    emergencyContact?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    motivation?: string;
    isWaitlist?: boolean;
  }
) {
  await ensureUserSchemaReady();
  const opp = await getVolunteerOpportunityById(body.opportunityId);
  if (!opp) return { error: "Peluang relawan tidak ditemukan", status: 404 as const };
  if (opp.status === "CLOSED") {
    return { error: "Pendaftaran untuk posisi relawan ini telah ditutup.", status: 400 as const };
  }

  const dupRows = await query<{ id: string }[]>(
    "SELECT id FROM volunteer_applications WHERE user_id = ? AND opportunity_id = ? AND status IN ('PENDING','APPROVED','WAITLISTED') LIMIT 1",
    [user.id, opp.id]
  );
  if (dupRows.length > 0) {
    return { error: "Anda sudah mengajukan lamaran aktif untuk posisi relawan ini.", status: 409 as const };
  }

  const isFull = opp.status === "FULL" || opp.quantityApproved >= opp.quantityNeeded;
  if (isFull && !body.isWaitlist) {
    return {
      error: "Kuota relawan telah terpenuhi. Anda dapat mendaftar melalui daftar antrean tunggu (waitlist).",
      status: 409 as const,
    };
  }
  const initialStatus: VolunteerApplicationStatus = isFull ? "WAITLISTED" : "PENDING";

  const appId = `vapp-${Date.now()}`;
  const combinedEmergency =
    body.emergencyContact?.trim() ||
    (body.emergencyContactName
      ? `${body.emergencyContactName}${body.emergencyContactPhone ? ` - ${body.emergencyContactPhone}` : ""}`
      : user.emergencyContactName
      ? `${user.emergencyContactName} - ${user.emergencyContactPhone}`
      : "");

  const snapshot: VolunteerProfileSnapshot = {
    skills: body.skills?.length ? body.skills : user.volunteerProfile.skills,
    experience: body.experience?.trim() || user.volunteerProfile.experience,
    availability: body.availability?.trim() || user.volunteerProfile.availability || "Fleksibel",
    preferredTasks: body.preferredTasks?.length ? body.preferredTasks : [opp.taskCategory],
    emergencyContact: combinedEmergency,
  };

  await insertRowIgnoreSafe("volunteer_applications", {
    id: appId,
    user_id: user.id,
    user_name: user.name,
    user_email: user.email,
    user_phone: user.phone,
    opportunity_id: opp.id,
    opportunity_title: opp.taskTitle,
    campaign_id: opp.campaignId,
    incident_id: opp.incidentId,
    incident_title: opp.incidentTitle,
    profile_snapshot_json: JSON.stringify(snapshot),
    motivation: body.motivation?.trim() || "Siap membantu penanganan kemanusiaan di lapangan.",
    status: initialStatus,
    submitted_at: new Date(),
  });

  await query(
    "UPDATE volunteer_opportunities SET quantity_applied = quantity_applied + 1 WHERE id = ?",
    [opp.id]
  );

  await createUserNotification({
    userId: user.id,
    recipientRole: "user",
    category: "Volunteer Application",
    priority: "MEDIUM",
    source: "Sistem Pendaftaran Relawan NusaCare",
    title: "Pendaftaran Relawan Terkirim",
    message: `Lamaran Anda untuk "${opp.taskTitle}" sedang ditinjau koordinator posko.`,
    sourceType: "volunteer_application",
    sourceId: appId,
    deepLink: `/app/volunteer/${opp.campaignId}`,
  });

  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_applications WHERE id = ? LIMIT 1",
    [appId]
  );
  return { application: mapApplicationRow(rows[0]) };
}

export async function getVolunteerApplicationById(appId: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_applications WHERE id = ? LIMIT 1",
    [appId]
  );
  return rows.length > 0 ? mapApplicationRow(rows[0]) : null;
}

export async function reviewVolunteerApplicationInDb(
  appId: string,
  status: VolunteerApplicationStatus,
  reviewNotes: string | undefined
) {
  await ensureUserSchemaReady();
  const existing = await getVolunteerApplicationById(appId);
  if (!existing) return null;

  await updateRowSafe("volunteer_applications", "id", appId, {
    status,
    ...(reviewNotes !== undefined ? { review_notes: reviewNotes } : {}),
  });

  if (status === "APPROVED" && existing.status !== "APPROVED" && existing.opportunityId) {
    await query(
      "UPDATE volunteer_opportunities SET quantity_approved = quantity_approved + 1, status = IF(quantity_approved + 1 >= quantity_needed, 'FULL', status) WHERE id = ?",
      [existing.opportunityId]
    );
  }

  return getVolunteerApplicationById(appId);
}

export async function assignVolunteerInDb(
  dto: AssignVolunteerDTO & { opportunityId?: string; volunteerId?: string; location?: string },
  officer: { id: string; name: string; role: string }
) {
  await ensureUserSchemaReady();
  const app = dto.applicationId ? await getVolunteerApplicationById(dto.applicationId) : null;
  const effectiveOppId = dto.opportunityId || app?.opportunityId || "";
  const effectiveVolunteerId = dto.volunteerId || app?.userId || "";
  const opp = effectiveOppId ? await getVolunteerOpportunityById(effectiveOppId) : null;
  const userRows = effectiveVolunteerId
    ? await query<Record<string, unknown>[]>(
        "SELECT id, name, phone FROM users WHERE id = ? LIMIT 1",
        [effectiveVolunteerId]
      )
    : [];
  const volUser = userRows[0];
  const id = `vasg-${Date.now()}`;
  await insertRowIgnoreSafe("volunteer_assignments", {
    id,
    application_id: dto.applicationId || null,
    opportunity_id: effectiveOppId || null,
    campaign_id: opp?.campaignId || app?.campaignId || null,
    incident_id: opp?.incidentId || app?.incidentId || null,
    incident_title: opp?.incidentTitle || app?.incidentTitle || null,
    volunteer_id: effectiveVolunteerId,
    volunteer_name: volUser?.name ? String(volUser.name) : app?.userName || "Relawan NusaCare",
    volunteer_phone: volUser?.phone ? String(volUser.phone) : app?.userPhone || "",
    task_title: opp?.taskTitle || app?.opportunityTitle || "Penugasan Lapangan",
    location: dto.location || opp?.location || "",
    start_date: dto.startDate ? new Date(dto.startDate) : opp?.scheduleStartDate ? new Date(opp.scheduleStartDate) : new Date(),
    end_date: dto.endDate ? new Date(dto.endDate) : opp?.scheduleEndDate ? new Date(opp.scheduleEndDate) : new Date(),
    coordinator_name: dto.coordinator?.name || officer.name,
    coordinator_phone: dto.coordinator?.phone || "081399887766",
    team_name: dto.teamName || "Regu Tanggap Darurat",
    safety_instructions: dto.safetyInstructions || "",
    status: "ASSIGNED",
    assigned_at: new Date(),
  });

  if (dto.applicationId) {
    await reviewVolunteerApplicationInDb(
      dto.applicationId,
      "APPROVED",
      `Ditugaskan ke ${dto.teamName || "Regu Lapangan"}`
    );
  }

  if (effectiveVolunteerId) {
    await createUserNotification({
      userId: effectiveVolunteerId,
      recipientRole: "user",
      category: "Volunteer Activity",
      priority: "HIGH",
      source: officer.name,
      title: `Penugasan Relawan: ${opp?.taskTitle || dto.teamName || "Lapangan"}`,
      message: `Anda resmi ditugaskan di ${dto.location || opp?.location || "lokasi posko"} (${dto.teamName || "Regu Lapangan"}).`,
      sourceType: dto.applicationId ? "volunteer_application" : "volunteer_assignment",
      sourceId: dto.applicationId || id,
      deepLink: "/app/volunteer",
    });
  }

  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_assignments WHERE id = ? LIMIT 1",
    [id]
  );
  return mapAssignmentRow(rows[0]);
}

export async function cancelVolunteerApplication(appId: string, userId: string) {
  await ensureUserSchemaReady();
  const existing = await getVolunteerApplicationById(appId);
  if (!existing || existing.userId !== userId) return null;
  await updateRowSafe("volunteer_applications", "id", appId, { status: "CANCELLED" });
  if (existing.status === "APPROVED" && existing.opportunityId) {
    await query(
      "UPDATE volunteer_opportunities SET quantity_approved = GREATEST(0, quantity_approved - 1), status = IF(status = 'FULL' AND GREATEST(0, quantity_approved - 1) < quantity_needed, 'OPEN', status) WHERE id = ?",
      [existing.opportunityId]
    );
  }
  return getVolunteerApplicationById(appId);
}

function mapAssignmentRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    applicationId: String(r.application_id || ""),
    opportunityId: String(r.opportunity_id || ""),
    campaignId: String(r.campaign_id || ""),
    incidentId: String(r.incident_id || ""),
    incidentTitle: String(r.incident_title || ""),
    volunteerId: String(r.volunteer_id),
    volunteerName: String(r.volunteer_name || "Relawan"),
    volunteerPhone: String(r.volunteer_phone || ""),
    taskTitle: String(r.task_title || "Penugasan Lapangan"),
    location: String(r.location || ""),
    startDate: isoString(r.start_date || r.created_at),
    endDate: isoString(r.end_date || r.created_at),
    coordinator: {
      id: "officer-1",
      name: String(r.coordinator_name || "Rian Hidayat, S.T."),
      phone: String(r.coordinator_phone || "081399887766"),
    },
    teamName: String(r.team_name || "Regu Tanggap Cepat"),
    safetyInstructions: String(r.safety_instructions || ""),
    status: String(r.status || "ASSIGNED"),
    checkInTime: r.check_in_time ? isoString(r.check_in_time) : undefined,
    checkOutTime: r.check_out_time ? isoString(r.check_out_time) : undefined,
    assignedAt: isoString(r.assigned_at || r.created_at),
  };
}

export async function listVolunteerAssignments(userId?: string) {
  await ensureUserSchemaReady();
  const rows = userId
    ? await query<Record<string, unknown>[]>(
        "SELECT * FROM volunteer_assignments WHERE volunteer_id = ? ORDER BY created_at DESC",
        [userId]
      )
    : await query<Record<string, unknown>[]>(
        "SELECT * FROM volunteer_assignments ORDER BY created_at DESC"
      );
  return rows.map(mapAssignmentRow);
}

export async function updateVolunteerAssignmentStatus(
  assignmentId: string,
  actorOrUserId: string | { id: string; canManageAll?: boolean },
  action:
    | "CHECK_IN"
    | "START"
    | "CHECK_OUT"
    | "CANCEL"
    | "CHECKED_IN"
    | "IN_PROGRESS"
    | "CHECKED_OUT"
    | "COMPLETED"
    | "CANCELLED"
) {
  await ensureUserSchemaReady();
  const actorId = typeof actorOrUserId === "string" ? actorOrUserId : actorOrUserId.id;
  const canManageAll = typeof actorOrUserId === "object" && Boolean(actorOrUserId.canManageAll);

  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_assignments WHERE id = ? LIMIT 1",
    [assignmentId]
  );
  if (rows.length === 0) return null;
  const existingRow = rows[0];
  if (!canManageAll && String(existingRow.volunteer_id || "") !== actorId) {
    return null;
  }

  const normalized = String(action || "").trim().toUpperCase();
  const updates: Record<string, unknown> = {};
  if (normalized === "CHECK_IN" || normalized === "CHECKED_IN") {
    updates.status = "CHECKED_IN";
    updates.check_in_time = new Date();
  } else if (normalized === "START" || normalized === "IN_PROGRESS") {
    updates.status = "IN_PROGRESS";
  } else if (normalized === "CHECKED_OUT") {
    updates.status = "CHECKED_OUT";
    updates.check_out_time = new Date();
  } else if (normalized === "CHECK_OUT" || normalized === "COMPLETE" || normalized === "COMPLETED") {
    updates.status = "COMPLETED";
    updates.check_out_time = new Date();
  } else if (normalized === "CANCEL" || normalized === "CANCELLED") {
    updates.status = "CANCELLED";
  } else {
    return null;
  }

  await updateRowSafe("volunteer_assignments", "id", assignmentId, updates);
  const updated = await query<Record<string, unknown>[]>(
    "SELECT * FROM volunteer_assignments WHERE id = ? LIMIT 1",
    [assignmentId]
  );
  return mapAssignmentRow(updated[0]);
}

// =========================================================================
// AID & TRACKING DOMAIN
// =========================================================================

function mapAidRequestRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    incidentId: String(r.incident_id || "inc-1"),
    requesterId: String(r.requester_id || "user-1"),
    requesterName: String(r.requester_name || "Pemohon"),
    requesterRole: String(r.requester_role || "User"),
    title: String(r.title || `${String(r.category || "Logistik")} - ${String(r.location_text || "")}`),
    category: String(r.category || "Logistik Khusus"),
    quantity: Number(r.quantity || 1),
    unit: String(r.unit || "Paket"),
    beneficiaryCount: Number(r.beneficiary_count || 0),
    location: String(r.location_text || ""),
    shelterName: String(r.shelter_name || ""),
    urgency: String(r.urgency || "HIGH").toUpperCase() as AidUrgency,
    description: String(r.description || r.urgency_reason || ""),
    urgencyReason: String(r.urgency_reason || r.description || ""),
    attachmentUrl: r.attachment_url ? String(r.attachment_url) : undefined,
    status: String(r.status || "SUBMITTED").toUpperCase() as AidRequestStatus,
    rejectionReason: r.rejection_reason ? String(r.rejection_reason) : undefined,
    assignedSource: r.assigned_source ? String(r.assigned_source) : undefined,
    assignedCourier: r.assigned_courier ? String(r.assigned_courier) : undefined,
    confirmationNote: r.confirmation_note ? String(r.confirmation_note) : undefined,
    issueNote: r.issue_note ? String(r.issue_note) : undefined,
    submittedAt: isoString(r.submitted_at || r.created_at),
    verifiedAt: r.verified_at ? isoString(r.verified_at) : undefined,
    deliveredAt: r.delivered_at ? isoString(r.delivered_at) : undefined,
    receivedAt: r.received_at ? isoString(r.received_at) : undefined,
  };
}

function mapTrackingRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    aidRequestId: String(r.request_id),
    incidentId: String(r.incident_id || "inc-1"),
    eventLabel: String(r.event_label || String(r.status || "Update Pengiriman")),
    status: String(r.status || "PREPARING").toUpperCase() as AidTrackingStatus,
    carrierName: r.carrier_name ? String(r.carrier_name) : undefined,
    driverPhone: r.driver_phone ? String(r.driver_phone) : undefined,
    location: r.current_location ? String(r.current_location) : undefined,
    actor: String(r.actor || "Tim Logistik BPBD"),
    note: r.note ? String(r.note) : undefined,
    proofUrl: r.proof_url ? String(r.proof_url) : undefined,
    timestamp: isoString(r.event_timestamp || r.created_at),
  };
}

export async function listAidRequests(params?: {
  requesterId?: string;
  incidentId?: string;
  status?: string;
  urgency?: string;
  publicOnly?: boolean;
}) {
  await ensureUserSchemaReady();
  let sql = "SELECT * FROM aid_requests WHERE 1=1";
  const bind: unknown[] = [];
  if (params?.requesterId) {
    sql += " AND requester_id = ?";
    bind.push(params.requesterId);
  }
  if (params?.incidentId) {
    sql += " AND incident_id = ?";
    bind.push(params.incidentId);
  }
  sql += " ORDER BY created_at DESC";

  const rows = await query<Record<string, unknown>[]>(sql, bind);
  let items = rows.map(mapAidRequestRow);
  if (params?.publicOnly) {
    const publicStatuses = new Set<string>([
      "VERIFIED",
      "MATCHED",
      "ASSIGNED",
      "IN_DELIVERY",
      "DELIVERED",
      "RECEIVED",
      "UNABLE_TO_FULFILL",
      "EXPIRED",
    ]);
    items = items.filter((a) => publicStatuses.has(a.status));
  }
  if (params?.status && params.status !== "ALL") {
    items = items.filter((a) => a.status === params.status!.toUpperCase());
  }
  if (params?.urgency && params.urgency !== "ALL") {
    items = items.filter((a) => a.urgency === params.urgency!.toUpperCase());
  }
  return items;
}

export async function getAidRequestDetail(id: string) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM aid_requests WHERE id = ? LIMIT 1",
    [id]
  );
  if (rows.length === 0) return null;

  const trackRows = await query<Record<string, unknown>[]>(
    "SELECT * FROM aid_tracking WHERE request_id = ? ORDER BY event_timestamp ASC, created_at ASC",
    [id]
  );

  return {
    ...mapAidRequestRow(rows[0]),
    trackingTimeline: trackRows.map(mapTrackingRow),
  };
}

export async function createAidRequest(
  user: AuthenticatedDbUser,
  body: {
    incidentId: string;
    title?: string;
    category: string;
    quantity: number;
    unit: string;
    beneficiaryCount?: number;
    location: string;
    shelterName?: string;
    urgency: string;
    description: string;
    attachmentUrl?: string;
  }
) {
  await ensureUserSchemaReady();
  const aidId = `aid-${Date.now()}`;
  const title = body.title?.trim() || `${body.category} (${body.quantity} ${body.unit})`;

  await insertRowIgnoreSafe("aid_requests", {
    id: aidId,
    incident_id: body.incidentId || "inc-1",
    requester_id: user.id,
    requester_name: user.name,
    requester_role: "User",
    title,
    category: body.category,
    quantity: Number(body.quantity || 1),
    unit: body.unit || "Paket",
    beneficiary_count: Number(body.beneficiaryCount || body.quantity || 10),
    location_text: body.location.trim(),
    shelter_name: body.shelterName?.trim() || "",
    urgency: (body.urgency || "HIGH").toUpperCase(),
    description: body.description.trim(),
    urgency_reason: body.description.trim(),
    attachment_url: body.attachmentUrl || null,
    status: "SUBMITTED",
    submitted_at: new Date(),
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: `trk-${Date.now()}`,
    request_id: aidId,
    incident_id: body.incidentId || "inc-1",
    status: "PLANNED",
    event_label: "Permohonan Bantuan Diajukan",
    current_location: body.location.trim(),
    actor: user.name,
    note: `${title} diajukan dan menunggu verifikasi petugas.`,
    event_timestamp: new Date(),
  });

  await createUserNotification({
    userId: user.id,
    category: "Aid",
    title: "Permohonan Bantuan Terkirim",
    message: `Pengajuan "${title}" telah diterima sistem logistik BPBD.`,
    sourceType: "aid",
    sourceId: aidId,
    deepLink: `/app/aid/${aidId}`,
  });

  return getAidRequestDetail(aidId);
}

export async function confirmAidReceived(
  aidId: string,
  user: AuthenticatedDbUser,
  body: { note?: string; proofUrl?: string }
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  await updateRowSafe("aid_requests", "id", aidId, {
    status: "RECEIVED",
    received_at: new Date(),
    confirmation_note: body.note?.trim() || "Bantuan telah diterima dengan baik oleh warga/posko.",
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: `trk-rcv-${Date.now()}`,
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "RECEIVED",
    event_label: "Diterima oleh Warga / Pemohon",
    current_location: existing.location,
    actor: user.name,
    note: body.note?.trim() || "Penerimaan logistik dikonfirmasi oleh pemohon.",
    proof_url: body.proofUrl || null,
    event_timestamp: new Date(),
  });

  return getAidRequestDetail(aidId);
}

export async function reportAidDeliveryIssue(
  aidId: string,
  user: AuthenticatedDbUser,
  body: { note: string; proofUrl?: string }
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  await updateRowSafe("aid_requests", "id", aidId, {
    issue_note: body.note.trim(),
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: `trk-iss-${Date.now()}`,
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "ISSUE_REPORTED",
    event_label: "Kendala Pengiriman Dilaporkan",
    current_location: existing.location,
    actor: user.name,
    note: body.note.trim(),
    proof_url: body.proofUrl || null,
    event_timestamp: new Date(),
  });

  return getAidRequestDetail(aidId);
}

export async function listAllAidTracking(aidRequestId?: string) {
  await ensureUserSchemaReady();
  const rows = aidRequestId
    ? await query<Record<string, unknown>[]>(
        "SELECT * FROM aid_tracking WHERE request_id = ? ORDER BY event_timestamp ASC, created_at ASC",
        [aidRequestId]
      )
    : await query<Record<string, unknown>[]>(
        "SELECT * FROM aid_tracking ORDER BY event_timestamp DESC, created_at DESC LIMIT 50"
      );
  return rows.map(mapTrackingRow);
}

function makeTrackingId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function reviseAidRequestInDb(
  aidId: string,
  user: AuthenticatedDbUser,
  body: {
    description?: string;
    quantity?: number;
    location?: string;
    urgencyReason?: string;
    revisionNote?: string;
    attachmentUrl?: string;
  }
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return { error: "NOT_FOUND" as const };

  const canBypassOwner = user.role === "admin" || user.role === "officer";
  if (existing.requesterId !== user.id && !canBypassOwner) {
    return { error: "FORBIDDEN" as const };
  }

  if (["DELIVERED", "RECEIVED", "CANCELLED"].includes(existing.status)) {
    return { error: "INVALID_STATUS" as const };
  }

  const nextDescription = body.description?.trim() || existing.description;
  const nextQuantity =
    body.quantity !== undefined && Number.isFinite(Number(body.quantity)) && Number(body.quantity) > 0
      ? Number(body.quantity)
      : existing.quantity;
  const nextLocation = body.location?.trim() || existing.location;
  const nextUrgencyReason = body.urgencyReason?.trim() || nextDescription;

  await updateRowSafe("aid_requests", "id", aidId, {
    description: nextDescription,
    quantity: nextQuantity,
    location_text: nextLocation,
    urgency_reason: nextUrgencyReason,
    attachment_url: body.attachmentUrl !== undefined ? body.attachmentUrl : existing.attachmentUrl || null,
    rejection_reason: null,
    status: "SUBMITTED",
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-rev"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PLANNED",
    event_label: "Revisi Permohonan Dikirim Pemohon",
    current_location: nextLocation,
    actor: user.name,
    note: body.revisionNote?.trim() || "Data permohonan diperbarui pemohon untuk ditinjau ulang.",
    event_timestamp: new Date(),
  });

  const data = await getAidRequestDetail(aidId);
  return { data };
}

export async function cancelAidRequestInDb(
  aidId: string,
  user: AuthenticatedDbUser,
  reason?: string
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return { error: "NOT_FOUND" as const };

  const canBypassOwner = user.role === "admin" || user.role === "officer";
  if (existing.requesterId !== user.id && !canBypassOwner) {
    return { error: "FORBIDDEN" as const };
  }

  if (["DELIVERED", "RECEIVED", "CANCELLED"].includes(existing.status)) {
    return { error: "INVALID_STATUS" as const };
  }

  const note = reason?.trim() || "Permohonan dibatalkan oleh pemohon.";
  await updateRowSafe("aid_requests", "id", aidId, {
    status: "CANCELLED",
    rejection_reason: note,
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-can"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PLANNED",
    event_label: "Permohonan Bantuan Dibatalkan",
    current_location: existing.location,
    actor: user.name,
    note,
    event_timestamp: new Date(),
  });

  const data = await getAidRequestDetail(aidId);
  return { data };
}

export async function reviewAidRequestInDb(aidId: string, officer: AuthenticatedDbUser) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  await updateRowSafe("aid_requests", "id", aidId, {
    status: "UNDER_REVIEW",
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-rvw"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PLANNED",
    event_label: "Permohonan Sedang Ditinjau Petugas",
    current_location: existing.location,
    actor: officer.name,
    note: `Pemeriksaan awal dimulai oleh ${officer.name}.`,
    event_timestamp: new Date(),
  });

  return getAidRequestDetail(aidId);
}

export async function verifyAidRequestInDb(aidId: string, officer: AuthenticatedDbUser) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  await updateRowSafe("aid_requests", "id", aidId, {
    status: "VERIFIED",
    verified_at: new Date(),
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-ver"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PREPARING",
    event_label: "Permohonan Diverifikasi & Disetujui",
    current_location: existing.location,
    actor: officer.name,
    note: `Kebutuhan logistik divalidasi oleh ${officer.name}.`,
    event_timestamp: new Date(),
  });

  await createUserNotification({
    userId: existing.requesterId,
    category: "Aid",
    title: "Permohonan Bantuan Diverifikasi",
    message: `Permohonan "${existing.category} (${existing.quantity} ${existing.unit})" telah disetujui petugas.`,
    sourceType: "aid",
    sourceId: aidId,
    deepLink: `/app/aid/${aidId}`,
  });

  return getAidRequestDetail(aidId);
}

export async function requestAidInfoInDb(
  aidId: string,
  officer: AuthenticatedDbUser,
  note: string
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  const cleanNote = note.trim() || "Mohon lengkapi rincian atau jumlah kebutuhan posko.";
  await updateRowSafe("aid_requests", "id", aidId, {
    status: "NEEDS_INFO",
    rejection_reason: cleanNote,
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-inf"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PLANNED",
    event_label: "Perlu Informasi Tambahan / Revisi",
    current_location: existing.location,
    actor: officer.name,
    note: cleanNote,
    event_timestamp: new Date(),
  });

  await createUserNotification({
    userId: existing.requesterId,
    category: "Aid",
    priority: "HIGH",
    title: "Permohonan Bantuan Perlu Revisi",
    message: `Permohonan "${existing.category}" memerlukan perbaikan data: ${cleanNote}`,
    sourceType: "aid",
    sourceId: aidId,
    deepLink: `/app/aid/${aidId}`,
  });

  return getAidRequestDetail(aidId);
}

export async function rejectAidRequestInDb(
  aidId: string,
  officer: AuthenticatedDbUser,
  reason: string
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  const cleanReason = reason.trim() || "Data kebutuhan belum memenuhi syarat verifikasi.";
  await updateRowSafe("aid_requests", "id", aidId, {
    status: "REJECTED",
    rejection_reason: cleanReason,
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-rej"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "ISSUE_REPORTED",
    event_label: "Permohonan Ditolak / Perlu Perbaikan",
    current_location: existing.location,
    actor: officer.name,
    note: cleanReason,
    event_timestamp: new Date(),
  });

  await createUserNotification({
    userId: existing.requesterId,
    category: "Aid",
    title: "Pembaruan Status Permohonan Bantuan",
    message: `Permohonan "${existing.category}" ditolak: ${cleanReason}`,
    sourceType: "aid",
    sourceId: aidId,
    deepLink: `/app/aid/${aidId}`,
  });

  return getAidRequestDetail(aidId);
}

export async function matchAidRequestInDb(
  aidId: string,
  officer: AuthenticatedDbUser,
  source: string
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  const cleanSource = source.trim() || "Gudang Logistik BPBD";
  await updateRowSafe("aid_requests", "id", aidId, {
    status: "MATCHED",
    assigned_source: cleanSource,
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-mch"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PREPARING",
    event_label: "Sumber Logistik Dicocokkan",
    current_location: cleanSource,
    actor: officer.name,
    note: `Alokasi logistik disiapkan dari ${cleanSource}.`,
    event_timestamp: new Date(),
  });

  return getAidRequestDetail(aidId);
}

export async function assignAidDeliveryInDb(
  aidId: string,
  officer: AuthenticatedDbUser,
  courier: string
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  const cleanCourier = courier.trim() || "Tim Armada Relawan NusaCare";
  await updateRowSafe("aid_requests", "id", aidId, {
    status: "ASSIGNED",
    assigned_courier: cleanCourier,
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-asg"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "PREPARING",
    event_label: "Kurir / Armada Pengiriman Ditugaskan",
    carrier_name: cleanCourier,
    current_location: existing.assignedSource || existing.location,
    actor: officer.name,
    note: `Armada pengantar: ${cleanCourier}.`,
    event_timestamp: new Date(),
  });

  return getAidRequestDetail(aidId);
}

export async function startAidDeliveryInDb(aidId: string, actor: AuthenticatedDbUser) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  await updateRowSafe("aid_requests", "id", aidId, {
    status: "IN_DELIVERY",
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-dlv"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "DISPATCHED",
    carrier_name: existing.assignedCourier || actor.name,
    event_label: "Bantuan Berangkat Menuju Lokasi",
    current_location: existing.location,
    actor: actor.name,
    note: `Pengiriman dimulai oleh ${actor.name}.`,
    event_timestamp: new Date(),
  });

  await createUserNotification({
    userId: existing.requesterId,
    category: "Aid",
    title: "Bantuan Logistik Dalam Perjalanan",
    message: `Pengiriman "${existing.category} (${existing.quantity} ${existing.unit})" sedang menuju ${existing.location}.`,
    sourceType: "aid",
    sourceId: aidId,
    deepLink: `/app/aid/${aidId}`,
  });

  return getAidRequestDetail(aidId);
}

export async function deliverAidInDb(
  aidId: string,
  actor: AuthenticatedDbUser,
  proofUrl?: string
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(aidId);
  if (!existing) return null;

  await updateRowSafe("aid_requests", "id", aidId, {
    status: "DELIVERED",
    delivered_at: new Date(),
  });

  await insertRowIgnoreSafe("aid_tracking", {
    id: makeTrackingId("trk-arr"),
    request_id: aidId,
    incident_id: existing.incidentId,
    status: "DELIVERED",
    carrier_name: existing.assignedCourier || actor.name,
    event_label: "Bantuan Tiba di Posko / Lokasi Tujuan",
    current_location: existing.location,
    actor: actor.name,
    note: "Logistik telah diserahkan di lokasi tujuan. Menunggu konfirmasi penerimaan.",
    proof_url: proofUrl || null,
    event_timestamp: new Date(),
  });

  await createUserNotification({
    userId: existing.requesterId,
    category: "Aid",
    title: "Bantuan Logistik Telah Tiba",
    message: `Bantuan "${existing.category}" telah tiba di ${existing.location}. Silakan konfirmasi penerimaan.`,
    sourceType: "aid",
    sourceId: aidId,
    deepLink: `/app/aid/${aidId}`,
  });

  return getAidRequestDetail(aidId);
}

export async function addAidTrackingEventInDb(
  actor: AuthenticatedDbUser,
  dto: {
    aidRequestId: string;
    incidentId?: string;
    eventLabel: string;
    status: AidTrackingStatus;
    location?: string;
    note?: string;
    proofUrl?: string;
    carrierName?: string;
  }
) {
  await ensureUserSchemaReady();
  const existing = await getAidRequestDetail(dto.aidRequestId);
  if (!existing) return null;

  const trackId = makeTrackingId("trk");
  const now = new Date();
  await insertRowIgnoreSafe("aid_tracking", {
    id: trackId,
    request_id: dto.aidRequestId,
    incident_id: dto.incidentId || existing.incidentId,
    status: dto.status,
    carrier_name: dto.carrierName || existing.assignedCourier || actor.name,
    event_label: dto.eventLabel.trim(),
    current_location: dto.location?.trim() || existing.location,
    actor: actor.name,
    note: dto.note?.trim() || null,
    proof_url: dto.proofUrl?.trim() || null,
    event_timestamp: now,
  });

  if (dto.status === "DISPATCHED" || dto.status === "IN_TRANSIT" || dto.status === "ARRIVED") {
    if (!["DELIVERED", "RECEIVED", "CANCELLED", "REJECTED"].includes(existing.status)) {
      await updateRowSafe("aid_requests", "id", dto.aidRequestId, {
        status: "IN_DELIVERY",
      });
    }
  } else if (dto.status === "DELIVERED") {
    await updateRowSafe("aid_requests", "id", dto.aidRequestId, {
      status: "DELIVERED",
      delivered_at: now,
    });
  } else if (dto.status === "RECEIVED") {
    await updateRowSafe("aid_requests", "id", dto.aidRequestId, {
      status: "RECEIVED",
      received_at: now,
    });
  }

  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM aid_tracking WHERE id = ? LIMIT 1",
    [trackId]
  );
  return rows.length ? mapTrackingRow(rows[0]) : null;
}

export async function getAidSummaryFromDb(incidentId?: string) {
  const items = await listAidRequests({ incidentId });
  return {
    totalRequests: items.length,
    pendingRequests: items.filter((r) => r.status === "SUBMITTED" || r.status === "UNDER_REVIEW").length,
    verifiedRequests: items.filter((r) =>
      ["VERIFIED", "MATCHED", "ASSIGNED", "IN_DELIVERY"].includes(r.status)
    ).length,
    deliveredRequests: items.filter((r) => r.status === "DELIVERED").length,
    receivedRequests: items.filter((r) => r.status === "RECEIVED").length,
  };
}

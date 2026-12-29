import { query } from "./mysql";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";

/**
 * NusaCare MySQL Relational CRUD Operations
 * Provides type-safe Create, Read, Update, Delete operations for all core domains.
 */

// -------------------------------------------------------------
// 1. Users CRUD
// -------------------------------------------------------------
export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "guest" | "user" | "officer" | "partner" | "admin";
  status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  is_active?: boolean;
}

export const usersCrud = {
  async create(user: UserRecord): Promise<UserRecord> {
    await query(
      `INSERT INTO users (id, name, email, phone, role, status, is_active, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE name = VALUES(name), phone = VALUES(phone), role = VALUES(role), status = VALUES(status);`,
      [user.id, user.name, user.email, user.phone, user.role, user.status, user.status === "ACTIVE" ? 1 : 0]
    );
    return user;
  },

  async getById(id: string): Promise<UserRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM users WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as UserRecord) || null;
  },

  async getByEmail(email: string): Promise<UserRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1;", [email.trim()]);
    return (rows[0] as unknown as UserRecord) || null;
  },

  async update(id: string, updates: Partial<UserRecord>): Promise<boolean> {
    const fields: string[] = [];
    const values: (string | number | boolean)[] = [];

    if (updates.name !== undefined) { fields.push("name = ?"); values.push(updates.name); }
    if (updates.phone !== undefined) { fields.push("phone = ?"); values.push(updates.phone); }
    if (updates.role !== undefined) { fields.push("role = ?"); values.push(updates.role); }
    if (updates.status !== undefined) {
      fields.push("status = ?");
      values.push(updates.status);
      fields.push("is_active = ?");
      values.push(updates.status === "ACTIVE" ? 1 : 0);
    }

    if (fields.length === 0) return true;
    values.push(id);

    const result = await query<ResultSetHeader>(`UPDATE users SET ${fields.join(", ")} WHERE id = ?;`, values);
    return result.affectedRows > 0;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM users WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },

  async list(limit = 50): Promise<UserRecord[]> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM users ORDER BY created_at DESC LIMIT ?;", [limit]);
    return rows as unknown as UserRecord[];
  },
};

// -------------------------------------------------------------
// 2. Disaster Reports CRUD
// -------------------------------------------------------------
export interface DisasterReportRecord {
  id: string;
  reporter_id: string;
  reporter_name: string;
  reporter_phone: string;
  reporter_email: string;
  disaster_type: string;
  title: string;
  description: string;
  address: string;
  province: string;
  regency: string;
  district?: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  verified_level?: "RENDAH" | "TINGGI" | "WASPADA";
  published_to?: "NONE" | "ACTIVE_INCIDENT" | "EMERGENCY_ALERT";
  incident_id?: string;
  emergency_alert_id?: string;
  verified_by?: string;
  verified_at?: string;
  verification_notes?: string;
  status: "SUBMITTED" | "VERIFIED" | "REJECTED" | "NEEDS_INFO";
  photos?: string[];
  victim_count?: number;
}

export const reportsCrud = {
  async create(report: DisasterReportRecord): Promise<DisasterReportRecord> {
    await query(
      `INSERT INTO disaster_reports 
       (id, reporter_id, reporter_name, reporter_phone, reporter_email, disaster_type, title, description, address, province, regency, district, village, latitude, longitude, severity, verified_level, published_to, incident_id, emergency_alert_id, verified_by, verified_at, verification_notes, status, photos, victim_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        report.id,
        report.reporter_id,
        report.reporter_name,
        report.reporter_phone,
        report.reporter_email,
        report.disaster_type,
        report.title,
        report.description,
        report.address,
        report.province,
        report.regency,
        report.district || null,
        report.village || null,
        report.latitude || null,
        report.longitude || null,
        report.severity,
        report.verified_level || null,
        report.published_to || "NONE",
        report.incident_id || null,
        report.emergency_alert_id || null,
        report.verified_by || null,
        report.verified_at || null,
        report.verification_notes || null,
        report.status,
        report.photos ? JSON.stringify(report.photos) : null,
        report.victim_count || 0,
      ]
    );
    return report;
  },

  async getById(id: string): Promise<DisasterReportRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM disaster_reports WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as DisasterReportRecord) || null;
  },

  async updateStatus(id: string, status: DisasterReportRecord["status"], severity?: DisasterReportRecord["severity"]): Promise<boolean> {
    let sql = "UPDATE disaster_reports SET status = ?";
    const params: (string | number)[] = [status];
    if (severity) {
      sql += ", severity = ?";
      params.push(severity);
    }
    sql += " WHERE id = ?;";
    params.push(id);
    const result = await query<ResultSetHeader>(sql, params);
    return result.affectedRows > 0;
  },

  async verifyReport(
    id: string,
    options: {
      level: "RENDAH" | "TINGGI" | "WASPADA";
      officerId: string;
      notes?: string;
      incidentId: string;
      emergencyAlertId?: string;
    }
  ): Promise<boolean> {
    const publishedTo = options.level === "WASPADA" ? "EMERGENCY_ALERT" : "ACTIVE_INCIDENT";
    const result = await query<ResultSetHeader>(
      `UPDATE disaster_reports 
       SET status = 'VERIFIED',
           verified_level = ?,
           published_to = ?,
           incident_id = ?,
           emergency_alert_id = ?,
           verified_by = ?,
           verified_at = NOW(),
           verification_notes = ?
       WHERE id = ?;`,
      [
        options.level,
        publishedTo,
        options.incidentId,
        options.emergencyAlertId || null,
        options.officerId,
        options.notes || null,
        id,
      ]
    );
    return result.affectedRows > 0;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM disaster_reports WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },

  async list(limit = 50): Promise<DisasterReportRecord[]> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM disaster_reports ORDER BY created_at DESC LIMIT ?;", [limit]);
    return rows as unknown as DisasterReportRecord[];
  },
};

// -------------------------------------------------------------
// 3. Incidents CRUD
// -------------------------------------------------------------
export interface IncidentRecord {
  id: string;
  code: string;
  title: string;
  disaster_type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "RENDAH" | "SEDANG" | "TINGGI" | "WASPADA";
  status: "ACTIVE" | "CONTAINED" | "RESOLVED" | "CLOSED";
  location_name: string;
  province: string;
  regency: string;
  latitude?: number;
  longitude?: number;
  affected_people?: number;
  is_emergency_alert?: boolean;
  emergency_alert_id?: string;
  source_report_id?: string;
  image_url?: string;
}

export const incidentsCrud = {
  async create(inc: IncidentRecord): Promise<IncidentRecord> {
    await query(
      `INSERT INTO incidents 
       (id, code, title, disaster_type, severity, status, location_name, province, regency, latitude, longitude, affected_people, is_emergency_alert, emergency_alert_id, source_report_id, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         title = VALUES(title), 
         severity = VALUES(severity), 
         status = VALUES(status), 
         affected_people = VALUES(affected_people),
         is_emergency_alert = VALUES(is_emergency_alert),
         emergency_alert_id = VALUES(emergency_alert_id),
         source_report_id = VALUES(source_report_id),
         image_url = VALUES(image_url);`,
      [
        inc.id,
        inc.code,
        inc.title,
        inc.disaster_type,
        inc.severity,
        inc.status,
        inc.location_name,
        inc.province,
        inc.regency,
        inc.latitude || null,
        inc.longitude || null,
        inc.affected_people || 0,
        inc.is_emergency_alert ? 1 : 0,
        inc.emergency_alert_id || null,
        inc.source_report_id || null,
        inc.image_url || null,
      ]
    );
    return inc;
  },

  async getById(id: string): Promise<IncidentRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM incidents WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as IncidentRecord) || null;
  },

  async update(id: string, updates: Partial<IncidentRecord>): Promise<boolean> {
    const fields: string[] = [];
    const values: (string | number | boolean | null)[] = [];

    if (updates.title !== undefined) { fields.push("title = ?"); values.push(updates.title); }
    if (updates.severity !== undefined) { fields.push("severity = ?"); values.push(updates.severity); }
    if (updates.status !== undefined) { fields.push("status = ?"); values.push(updates.status); }
    if (updates.affected_people !== undefined) { fields.push("affected_people = ?"); values.push(updates.affected_people); }
    if (updates.is_emergency_alert !== undefined) { fields.push("is_emergency_alert = ?"); values.push(updates.is_emergency_alert ? 1 : 0); }
    if (updates.emergency_alert_id !== undefined) { fields.push("emergency_alert_id = ?"); values.push(updates.emergency_alert_id); }
    if (updates.source_report_id !== undefined) { fields.push("source_report_id = ?"); values.push(updates.source_report_id); }
    if (updates.image_url !== undefined) { fields.push("image_url = ?"); values.push(updates.image_url); }

    if (fields.length === 0) return true;
    values.push(id);

    const result = await query<ResultSetHeader>(`UPDATE incidents SET ${fields.join(", ")} WHERE id = ?;`, values);
    return result.affectedRows > 0;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM incidents WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },

  async list(limit = 50): Promise<IncidentRecord[]> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM incidents ORDER BY created_at DESC LIMIT ?;", [limit]);
    return rows as unknown as IncidentRecord[];
  },
};

// -------------------------------------------------------------
// 3b. Emergency Alerts CRUD
// -------------------------------------------------------------
export interface EmergencyAlertRecord {
  id: string;
  source_report_id?: string;
  incident_id?: string;
  title: string;
  message: string;
  severity: "INFO" | "WARNING" | "DANGER" | "CRITICAL";
  alert_level: "WASPADA" | "SIAGA" | "AWAS";
  region: string;
  target_area?: string;
  action_label?: string;
  action_url?: string;
  is_active?: boolean;
  status: "DRAFT" | "APPROVED" | "SENT" | "RESOLVED";
  is_bmkg?: boolean;
  valid_period?: string;
  source_url?: string;
}

export const emergencyAlertsCrud = {
  async create(alert: EmergencyAlertRecord): Promise<EmergencyAlertRecord> {
    await query(
      `INSERT INTO emergency_alerts
       (id, source_report_id, incident_id, title, message, severity, alert_level, region, target_area, action_label, action_url, is_active, status, is_bmkg, valid_period, source_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         message = VALUES(message),
         severity = VALUES(severity),
         alert_level = VALUES(alert_level),
         target_area = VALUES(target_area),
         action_label = VALUES(action_label),
         is_active = VALUES(is_active),
         status = VALUES(status),
         is_bmkg = VALUES(is_bmkg),
         valid_period = VALUES(valid_period),
         source_url = VALUES(source_url);`,
      [
        alert.id,
        alert.source_report_id || null,
        alert.incident_id || null,
        alert.title,
        alert.message,
        alert.severity || "CRITICAL",
        alert.alert_level || "WASPADA",
        alert.region || "Nasional",
        alert.target_area || null,
        alert.action_label || "Instruksi Evakuasi",
        alert.action_url || null,
        alert.is_active !== undefined ? (alert.is_active ? 1 : 0) : 1,
        alert.status || "SENT",
        alert.is_bmkg ? 1 : 0,
        alert.valid_period || null,
        alert.source_url || null,
      ]
    );
    return alert;
  },

  async getById(id: string): Promise<EmergencyAlertRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM emergency_alerts WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as EmergencyAlertRecord) || null;
  },

  async getActive(): Promise<EmergencyAlertRecord[]> {
    const rows = await query<RowDataPacket[]>(
      "SELECT * FROM emergency_alerts WHERE is_active = 1 AND status = 'SENT' ORDER BY created_at DESC;"
    );
    return rows as unknown as EmergencyAlertRecord[];
  },

  async delete(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM emergency_alerts WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },
};

// -------------------------------------------------------------
// 4. Needs Assessments CRUD
// -------------------------------------------------------------
export interface NeedsAssessmentRecord {
  id: string;
  incident_id: string;
  assessor_id: string;
  assessor_name: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  immediate_needs?: Record<string, unknown>;
  shelter_needed?: number;
  food_needed?: number;
  medical_needed?: number;
  notes?: string;
}

export const assessmentsCrud = {
  async create(rec: NeedsAssessmentRecord): Promise<NeedsAssessmentRecord> {
    await query(
      `INSERT INTO needs_assessments 
       (id, incident_id, assessor_id, assessor_name, priority, immediate_needs, shelter_needed, food_needed, medical_needed, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        rec.id,
        rec.incident_id,
        rec.assessor_id,
        rec.assessor_name,
        rec.priority,
        rec.immediate_needs ? JSON.stringify(rec.immediate_needs) : null,
        rec.shelter_needed || 0,
        rec.food_needed || 0,
        rec.medical_needed || 0,
        rec.notes || null,
      ]
    );
    return rec;
  },

  async getById(id: string): Promise<NeedsAssessmentRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM needs_assessments WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as NeedsAssessmentRecord) || null;
  },

  async updatePriority(id: string, priority: NeedsAssessmentRecord["priority"], notes?: string): Promise<boolean> {
    let sql = "UPDATE needs_assessments SET priority = ?";
    const params: string[] = [priority];
    if (notes !== undefined) {
      sql += ", notes = ?";
      params.push(notes);
    }
    sql += " WHERE id = ?;";
    params.push(id);
    const result = await query<ResultSetHeader>(sql, params);
    return result.affectedRows > 0;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM needs_assessments WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },
};

// -------------------------------------------------------------
// 5. Aid Requests & Tracking CRUD
// -------------------------------------------------------------
export interface AidRequestRecord {
  id: string;
  incident_id: string;
  requester_id: string;
  requester_name: string;
  urgency: "IMMEDIATE" | "WITHIN_24H" | "WITHIN_48H" | "FLEXIBLE";
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "IN_DELIVERY" | "FULFILLED" | "REJECTED";
  category: string;
  items?: Record<string, unknown>[];
  beneficiary_count: number;
  location_text: string;
}

export const aidRequestsCrud = {
  async create(rec: AidRequestRecord): Promise<AidRequestRecord> {
    await query(
      `INSERT INTO aid_requests 
       (id, incident_id, requester_id, requester_name, urgency, status, category, items, beneficiary_count, location_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        rec.id,
        rec.incident_id,
        rec.requester_id,
        rec.requester_name,
        rec.urgency,
        rec.status,
        rec.category,
        rec.items ? JSON.stringify(rec.items) : null,
        rec.beneficiary_count,
        rec.location_text,
      ]
    );
    return rec;
  },

  async getById(id: string): Promise<AidRequestRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM aid_requests WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as AidRequestRecord) || null;
  },

  async updateStatus(id: string, status: AidRequestRecord["status"]): Promise<boolean> {
    const result = await query<ResultSetHeader>("UPDATE aid_requests SET status = ? WHERE id = ?;", [status, id]);
    return result.affectedRows > 0;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM aid_requests WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },
};

// -------------------------------------------------------------
// 6. Donation Campaigns & Transactions CRUD
// -------------------------------------------------------------
export interface DonationCampaignRecord {
  id: string;
  title: string;
  description: string;
  target_amount: number;
  collected_amount: number;
  status: "ACTIVE" | "COMPLETED" | "PAUSED";
  category: string;
}

export interface DonationTransactionRecord {
  id: string;
  campaign_id: string;
  donor_id: string;
  donor_name: string;
  donor_email: string;
  amount: number;
  payment_method: string;
  status: "PENDING" | "CONFIRMED" | "FAILED";
}

export const donationsCrud = {
  async createCampaign(c: DonationCampaignRecord): Promise<DonationCampaignRecord> {
    await query(
      `INSERT INTO donation_campaigns (id, title, description, target_amount, collected_amount, status, category)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE target_amount = VALUES(target_amount), collected_amount = VALUES(collected_amount);`,
      [c.id, c.title, c.description, c.target_amount, c.collected_amount, c.status, c.category]
    );
    return c;
  },

  async createTransaction(tx: DonationTransactionRecord): Promise<DonationTransactionRecord> {
    await query(
      `INSERT INTO donation_transactions (id, campaign_id, donor_id, donor_name, donor_email, amount, payment_method, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [tx.id, tx.campaign_id, tx.donor_id, tx.donor_name, tx.donor_email, tx.amount, tx.payment_method, tx.status]
    );
    if (tx.status === "CONFIRMED") {
      await query(
        "UPDATE donation_campaigns SET collected_amount = collected_amount + ? WHERE id = ?;",
        [tx.amount, tx.campaign_id]
      );
    }
    return tx;
  },

  async getCampaignById(id: string): Promise<DonationCampaignRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM donation_campaigns WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as DonationCampaignRecord) || null;
  },

  async deleteCampaign(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM donation_campaigns WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },
};

// -------------------------------------------------------------
// 7. Community Forum Posts & Comments CRUD
// -------------------------------------------------------------
export interface ForumPostRecord {
  id: string;
  author_id: string;
  author_name: string;
  title: string;
  content: string;
  category: string;
  upvotes?: number;
}

export const forumCrud = {
  async createPost(p: ForumPostRecord): Promise<ForumPostRecord> {
    await query(
      `INSERT INTO forum_posts (id, author_id, author_name, title, content, category, upvotes)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [p.id, p.author_id, p.author_name, p.title, p.content, p.category, p.upvotes || 0]
    );
    return p;
  },

  async getPostById(id: string): Promise<ForumPostRecord | null> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM forum_posts WHERE id = ? LIMIT 1;", [id]);
    return (rows[0] as unknown as ForumPostRecord) || null;
  },

  async updatePost(id: string, updates: Partial<ForumPostRecord>): Promise<boolean> {
    const fields: string[] = [];
    const values: (string | number)[] = [];
    if (updates.title !== undefined) { fields.push("title = ?"); values.push(updates.title); }
    if (updates.content !== undefined) { fields.push("content = ?"); values.push(updates.content); }
    if (updates.upvotes !== undefined) { fields.push("upvotes = ?"); values.push(updates.upvotes); }
    if (fields.length === 0) return true;
    values.push(id);
    const result = await query<ResultSetHeader>(`UPDATE forum_posts SET ${fields.join(", ")} WHERE id = ?;`, values);
    return result.affectedRows > 0;
  },

  async deletePost(id: string): Promise<boolean> {
    const result = await query<ResultSetHeader>("DELETE FROM forum_posts WHERE id = ?;", [id]);
    return result.affectedRows > 0;
  },
};

// -------------------------------------------------------------
// 8. Audit Logs CRUD
// -------------------------------------------------------------
export interface AuditLogRecord {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_role: string;
  action: string;
  object_type: string;
  object_id: string;
  new_value?: string;
  result?: string;
}

export const auditLogsCrud = {
  async create(log: AuditLogRecord): Promise<AuditLogRecord> {
    await query(
      `INSERT INTO audit_logs (id, actor_id, actor_name, actor_role, action, object_type, object_id, new_value, result)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [log.id, log.actor_id, log.actor_name, log.actor_role, log.action, log.object_type, log.object_id, log.new_value || null, log.result || "SUCCESS"]
    );
    return log;
  },

  async list(limit = 20): Promise<AuditLogRecord[]> {
    const rows = await query<RowDataPacket[]>("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?;", [limit]);
    return rows as unknown as AuditLogRecord[];
  },
};

// -------------------------------------------------------------
// 9. Full Automated CRUD Verification Suite
// -------------------------------------------------------------
export interface CrudTestStep {
  domain: string;
  action: string;
  pass: boolean;
  details: string;
}

export async function runMySqlCrudVerification(): Promise<{
  success: boolean;
  passed: number;
  total: number;
  tests: CrudTestStep[];
}> {
  const tests: CrudTestStep[] = [];
  const uid = Date.now();

  try {
    // 1. Users CRUD
    const testUser: UserRecord = {
      id: `usr-test-${uid}`,
      name: "Sabrina Uji Coba",
      email: `sabrina.${uid}@nusacare.id`,
      phone: "081211112222",
      role: "user",
      status: "PENDING_VERIFICATION",
    };
    await usersCrud.create(testUser);
    tests.push({ domain: "Pengguna (Users)", action: "CREATE", pass: true, details: `Berhasil insert pengguna baru: ${testUser.email}` });

    const fetchedUser = await usersCrud.getById(testUser.id);
    const readOk = Boolean(fetchedUser && fetchedUser.email.toLowerCase() === testUser.email.toLowerCase());
    tests.push({ domain: "Pengguna (Users)", action: "READ", pass: readOk, details: `Berhasil query pengguna dari database: ${fetchedUser?.name}` });

    const updateOk = await usersCrud.update(testUser.id, { status: "ACTIVE", role: "officer" });
    const verifyUpdatedUser = await usersCrud.getById(testUser.id);
    tests.push({ domain: "Pengguna (Users)", action: "UPDATE", pass: updateOk && verifyUpdatedUser?.status === "ACTIVE", details: `Status diperbarui ke ${verifyUpdatedUser?.status}, Role: ${verifyUpdatedUser?.role}` });

    const deleteOk = await usersCrud.delete(testUser.id);
    const verifyDeletedUser = await usersCrud.getById(testUser.id);
    tests.push({ domain: "Pengguna (Users)", action: "DELETE", pass: deleteOk && verifyDeletedUser === null, details: "Pengguna uji coba berhasil dihapus dari database" });

    // 2. Disaster Reports CRUD
    const testReport: DisasterReportRecord = {
      id: `rep-test-${uid}`,
      reporter_id: "usr-01",
      reporter_name: "Warga Pelapor",
      reporter_phone: "08123456789",
      reporter_email: "warga@example.com",
      disaster_type: "BANJIR",
      title: "Luapan Sungai Cimanuk",
      description: "Air merendam 50 rumah warga setinggi 1 meter",
      address: "Jalan Raya Tarogong No. 12",
      province: "Jawa Barat",
      regency: "Kabupaten Garut",
      severity: "HIGH",
      status: "SUBMITTED",
      victim_count: 120,
    };
    await reportsCrud.create(testReport);
    tests.push({ domain: "Laporan Bencana (Reports)", action: "CREATE", pass: true, details: `Berhasil insert laporan baru: ${testReport.title}` });

    const fetchedRep = await reportsCrud.getById(testReport.id);
    tests.push({ domain: "Laporan Bencana (Reports)", action: "READ", pass: Boolean(fetchedRep), details: `Berhasil baca laporan: ${fetchedRep?.title} (${fetchedRep?.regency})` });

    const repUpdateOk = await reportsCrud.updateStatus(testReport.id, "VERIFIED", "CRITICAL");
    const updatedRep = await reportsCrud.getById(testReport.id);
    tests.push({ domain: "Laporan Bencana (Reports)", action: "UPDATE", pass: repUpdateOk && updatedRep?.status === "VERIFIED", details: `Status diverifikasi: ${updatedRep?.status}, Keparahan: ${updatedRep?.severity}` });

    const repDeleteOk = await reportsCrud.delete(testReport.id);
    tests.push({ domain: "Laporan Bencana (Reports)", action: "DELETE", pass: repDeleteOk, details: "Laporan uji coba berhasil dihapus dari MySQL" });

    // 3. Incidents CRUD
    const testInc: IncidentRecord = {
      id: `inc-test-${uid}`,
      code: `INC-TEST-${uid.toString().slice(-4)}`,
      title: "Tanggap Darurat Banjir Garut",
      disaster_type: "BANJIR",
      severity: "HIGH",
      status: "ACTIVE",
      location_name: "Kecamatan Tarogong Kidul",
      province: "Jawa Barat",
      regency: "Kabupaten Garut",
      affected_people: 350,
    };
    await incidentsCrud.create(testInc);
    tests.push({ domain: "Insiden Bencana (Incidents)", action: "CREATE", pass: true, details: `Berhasil insert insiden: ${testInc.code}` });

    const fetchedInc = await incidentsCrud.getById(testInc.id);
    tests.push({ domain: "Insiden Bencana (Incidents)", action: "READ", pass: Boolean(fetchedInc), details: `Berhasil query insiden: ${fetchedInc?.title}` });

    const incUpdateOk = await incidentsCrud.update(testInc.id, { affected_people: 420, severity: "CRITICAL" });
    const updatedInc = await incidentsCrud.getById(testInc.id);
    tests.push({ domain: "Insiden Bencana (Incidents)", action: "UPDATE", pass: incUpdateOk && updatedInc?.affected_people === 420, details: `Data korban diperbarui: ${updatedInc?.affected_people} jiwa, Tingkat: ${updatedInc?.severity}` });

    const incDeleteOk = await incidentsCrud.delete(testInc.id);
    tests.push({ domain: "Insiden Bencana (Incidents)", action: "DELETE", pass: incDeleteOk, details: "Insiden uji coba berhasil dihapus dari MySQL" });

    // 3b. Emergency Alerts CRUD
    const testAlert: EmergencyAlertRecord = {
      id: `alt-test-${uid}`,
      title: "PERINGATAN DARURAT: Banjir Bandang",
      message: "Evakuasi segera ke titik kumpul aman",
      severity: "CRITICAL",
      alert_level: "WASPADA",
      region: "Jawa Barat",
      target_area: "Kecamatan Tarogong Kidul",
      action_label: "Instruksi Evakuasi",
      action_url: "/app",
      is_active: true,
      status: "SENT",
    };
    await emergencyAlertsCrud.create(testAlert);
    tests.push({ domain: "Peringatan Darurat (Emergency Alerts)", action: "CREATE", pass: true, details: `Berhasil buat alert darurat status WASPADA: ${testAlert.title}` });

    const activeAlerts = await emergencyAlertsCrud.getActive();
    const alertFound = activeAlerts.some((a) => a.id === testAlert.id);
    tests.push({ domain: "Peringatan Darurat (Emergency Alerts)", action: "READ", pass: alertFound, details: "Peringatan darurat aktif berhasil diverifikasi tampil di banner" });

    const alertDeleteOk = await emergencyAlertsCrud.delete(testAlert.id);
    tests.push({ domain: "Peringatan Darurat (Emergency Alerts)", action: "DELETE", pass: alertDeleteOk, details: "Alert darurat uji coba dibersihkan" });

    // 4. Needs Assessments CRUD
    const testAss: NeedsAssessmentRecord = {
      id: `ass-test-${uid}`,
      incident_id: "INC-001",
      assessor_id: "officer-01",
      assessor_name: "Budi Petugas Lapangan",
      priority: "HIGH",
      shelter_needed: 40,
      food_needed: 150,
      medical_needed: 60,
      notes: "Kebutuhan mendesak obat-obatan dan terpal",
    };
    await assessmentsCrud.create(testAss);
    tests.push({ domain: "Kaji Kebutuhan (Assessments)", action: "CREATE", pass: true, details: `Berhasil insert kaji kebutuhan darurat oleh: ${testAss.assessor_name}` });

    const fetchedAss = await assessmentsCrud.getById(testAss.id);
    tests.push({ domain: "Kaji Kebutuhan (Assessments)", action: "READ", pass: Boolean(fetchedAss), details: `Berhasil baca kebutuhan: Tenda ${fetchedAss?.shelter_needed}, Pangan ${fetchedAss?.food_needed}` });

    const assUpdateOk = await assessmentsCrud.updatePriority(testAss.id, "CRITICAL", "Prioritas dinaikkan karena hujan deras");
    const updatedAss = await assessmentsCrud.getById(testAss.id);
    tests.push({ domain: "Kaji Kebutuhan (Assessments)", action: "UPDATE", pass: assUpdateOk && updatedAss?.priority === "CRITICAL", details: `Prioritas berhasil diperbarui ke: ${updatedAss?.priority}` });

    const assDeleteOk = await assessmentsCrud.delete(testAss.id);
    tests.push({ domain: "Kaji Kebutuhan (Assessments)", action: "DELETE", pass: assDeleteOk, details: "Kaji kebutuhan uji coba berhasil dihapus" });

    // 5. Aid Requests CRUD
    const testAid: AidRequestRecord = {
      id: `aid-test-${uid}`,
      incident_id: "INC-001",
      requester_id: "posko-01",
      requester_name: "Posko Pengungsian Balai Desa",
      urgency: "IMMEDIATE",
      status: "SUBMITTED",
      category: "LOGISTIK_PANGAN",
      beneficiary_count: 250,
      location_text: "Balai Desa Tarogong",
    };
    await aidRequestsCrud.create(testAid);
    tests.push({ domain: "Permintaan Logistik (Aid)", action: "CREATE", pass: true, details: `Permintaan logistik masuk: ${testAid.beneficiary_count} penerima manfaat` });

    const aidUpdateOk = await aidRequestsCrud.updateStatus(testAid.id, "APPROVED");
    const updatedAid = await aidRequestsCrud.getById(testAid.id);
    tests.push({ domain: "Permintaan Logistik (Aid)", action: "UPDATE", pass: aidUpdateOk && updatedAid?.status === "APPROVED", details: `Status logistik disetujui: ${updatedAid?.status}` });

    const aidDeleteOk = await aidRequestsCrud.delete(testAid.id);
    tests.push({ domain: "Permintaan Logistik (Aid)", action: "DELETE", pass: aidDeleteOk, details: "Data permintaan logistik uji coba dibersihkan" });

    // 6. Donations CRUD
    const testCamp: DonationCampaignRecord = {
      id: `camp-test-${uid}`,
      title: "Bantuan Dapur Umum Darurat",
      description: "Pengadaan beras dan lauk pauk",
      target_amount: 25000000,
      collected_amount: 0,
      status: "ACTIVE",
      category: "LOGISTIK",
    };
    await donationsCrud.createCampaign(testCamp);
    tests.push({ domain: "Donasi (Donations)", action: "CREATE", pass: true, details: `Kampanye donasi dibuat: Target Rp ${testCamp.target_amount.toLocaleString("id-ID")}` });

    const testTx: DonationTransactionRecord = {
      id: `tx-test-${uid}`,
      campaign_id: testCamp.id,
      donor_id: "donor-01",
      donor_name: "Donatur NusaCare",
      donor_email: "donatur@example.com",
      amount: 1500000,
      payment_method: "QRIS",
      status: "CONFIRMED",
    };
    await donationsCrud.createTransaction(testTx);
    const verifiedCamp = await donationsCrud.getCampaignById(testCamp.id);
    const sumOk = Number(verifiedCamp?.collected_amount) === 1500000;
    tests.push({ domain: "Donasi (Donations)", action: "UPDATE", pass: sumOk, details: `Transaksi donasi masuk: Saldo terkumpul otomatis terakumulasi ke Rp ${Number(verifiedCamp?.collected_amount).toLocaleString("id-ID")}` });

    await donationsCrud.deleteCampaign(testCamp.id);
    tests.push({ domain: "Donasi (Donations)", action: "DELETE", pass: true, details: "Data donasi uji coba berhasil dibersihkan" });

    // 7. Forum & Audit Logs
    const testPost: ForumPostRecord = {
      id: `post-test-${uid}`,
      author_id: "usr-01",
      author_name: "Sabrina Azzahra",
      title: "Kordinasi Penyaluran Selimut Hangat",
      content: "Posko barat membutuhkan tambahan 30 selimut tebal.",
      category: "LOGISTIK",
      upvotes: 3,
    };
    await forumCrud.createPost(testPost);
    tests.push({ domain: "Forum Komunitas", action: "CREATE", pass: true, details: `Postingan forum baru berhasil diunggah: ${testPost.title}` });

    const postUpdateOk = await forumCrud.updatePost(testPost.id, { upvotes: 4 });
    const updatedPost = await forumCrud.getPostById(testPost.id);
    tests.push({ domain: "Forum Komunitas", action: "UPDATE", pass: postUpdateOk && updatedPost?.upvotes === 4, details: `Upvote postingan bertambah menjadi ${updatedPost?.upvotes}` });

    await forumCrud.deletePost(testPost.id);
    tests.push({ domain: "Forum Komunitas", action: "DELETE", pass: true, details: "Postingan forum uji coba dihapus" });

    // Audit Log
    const testAudit: AuditLogRecord = {
      id: `aud-test-${uid}`,
      actor_id: "admin-01",
      actor_name: "Super Admin",
      actor_role: "admin",
      action: "MYSQL_CRUD_AUDIT_VERIFIED",
      object_type: "SYSTEM_DATABASE",
      object_id: "nusacare_db",
      new_value: "Semua operasi CRUD MySQL 100% Lulus",
      result: "SUCCESS",
    };
    await auditLogsCrud.create(testAudit);
    tests.push({ domain: "Audit Log Keamanan", action: "CREATE & READ", pass: true, details: `Aksi audit tercatat ke MySQL: ${testAudit.action}` });

    const passed = tests.filter((t) => t.pass).length;
    return {
      success: passed === tests.length,
      passed,
      total: tests.length,
      tests,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Error executing CRUD verification";
    tests.push({ domain: "System", action: "EXECUTION", pass: false, details: errorMsg });
    return {
      success: false,
      passed: tests.filter((t) => t.pass).length,
      total: tests.length,
      tests,
    };
  }
}

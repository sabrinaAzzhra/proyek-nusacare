import { getPool, initDatabaseSchema, query } from "@/lib/db/mysql";
import {
  getTableColumnInfo,
  tableExists,
} from "./rowHelpers";
import { seedUserRoleDefaults } from "./userRoleSeed";

const globalForMigration = globalThis as unknown as {
  ncUserSchemaReadyPromise?: Promise<void>;
  ncUserSchemaReadyDone?: boolean;
};

async function ensureColumns(
  tableName: string,
  definitions: { name: string; ddl: string }[]
): Promise<void> {
  if (!(await tableExists(tableName))) return;
  const cols = await getTableColumnInfo(tableName);
  for (const def of definitions) {
    if (!cols.has(def.name.toLowerCase())) {
      await query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${def.name}\` ${def.ddl}`);
    }
  }
}

async function widenRestrictedEnumColumns(
  tableName: string,
  columnNames: string[]
): Promise<void> {
  if (!(await tableExists(tableName))) return;
  const cols = await getTableColumnInfo(tableName);
  for (const colName of columnNames) {
    const info = cols.get(colName.toLowerCase());
    if (info && info.Type.toLowerCase().startsWith("enum(")) {
      const nullable = info.Null === "YES" ? "NULL" : "NOT NULL";
      const defaultClause =
        info.Default !== null
          ? ` DEFAULT '${info.Default.replace(/'/g, "''")}'`
          : info.Null === "YES"
            ? " DEFAULT NULL"
            : "";
      await query(
        `ALTER TABLE \`${tableName}\` MODIFY COLUMN \`${info.Field}\` VARCHAR(64) ${nullable}${defaultClause}`
      );
    }
  }
}

async function ensureUniqueCompositeIndex(
  tableName: string,
  indexName: string,
  columns: string[]
): Promise<void> {
  if (!(await tableExists(tableName))) return;
  const rows = await query<{ Key_name: string }[]>(
    `SHOW INDEX FROM \`${tableName}\` WHERE Key_name = ?`,
    [indexName]
  );
  if (Array.isArray(rows) && rows.length > 0) return;

  const colList = columns.map((c) => `\`${c}\``).join(", ");
  const dupGroups = await query<Record<string, unknown>[]>(
    `SELECT ${colList}, COUNT(*) AS cnt FROM \`${tableName}\` GROUP BY ${colList} HAVING cnt > 1 LIMIT 1`
  );
  if (Array.isArray(dupGroups) && dupGroups.length > 0) {
    // Preserve existing legacy data rather than failing startup if duplicates already exist
    return;
  }

  await query(
    `ALTER TABLE \`${tableName}\` ADD UNIQUE KEY \`${indexName}\` (${colList})`
  );
}

async function applyUserRoleSchemaMigrations(): Promise<void> {
  const pool = getPool();

  // Ensure all baseline tables from schema.sql exist on fresh databases (e.g., new production DB)
  const hasCoreTables =
    (await tableExists("users")) &&
    (await tableExists("incidents")) &&
    (await tableExists("disaster_reports"));
  if (!hasCoreTables) {
    await initDatabaseSchema();
  }

  // Create any supporting tables missing from baseline schema.sql
  await pool.query(`
    CREATE TABLE IF NOT EXISTS volunteer_campaigns (
      id VARCHAR(64) PRIMARY KEY,
      incident_id VARCHAR(64) NULL,
      incident_title VARCHAR(255) NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NULL,
      location VARCHAR(255) NULL,
      target_volunteers INT NOT NULL DEFAULT 10,
      current_volunteers INT NOT NULL DEFAULT 0,
      status VARCHAR(64) NOT NULL DEFAULT 'ACTIVE',
      start_date DATETIME NULL,
      end_date DATETIME NULL,
      created_by_id VARCHAR(64) NULL,
      created_by_name VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS volunteer_opportunities (
      id VARCHAR(64) PRIMARY KEY,
      campaign_id VARCHAR(64) NULL,
      incident_id VARCHAR(64) NULL,
      incident_title VARCHAR(255) NULL,
      task_title VARCHAR(255) NOT NULL,
      task_category VARCHAR(100) NOT NULL,
      organization VARCHAR(255) NULL DEFAULT 'NusaCare Relawan',
      description TEXT NULL,
      required_skills LONGTEXT NULL,
      quantity_needed INT NOT NULL DEFAULT 10,
      quantity_applied INT NOT NULL DEFAULT 0,
      quantity_approved INT NOT NULL DEFAULT 0,
      schedule_start_date DATETIME NULL,
      schedule_end_date DATETIME NULL,
      location VARCHAR(255) NOT NULL,
      instructions TEXT NULL,
      safety_guidelines TEXT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS volunteer_applications (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      user_name VARCHAR(255) NULL,
      user_email VARCHAR(255) NULL,
      user_phone VARCHAR(50) NULL,
      opportunity_id VARCHAR(64) NULL,
      opportunity_title VARCHAR(255) NULL,
      campaign_id VARCHAR(64) NULL,
      incident_id VARCHAR(64) NULL,
      incident_title VARCHAR(255) NULL,
      profile_snapshot_json LONGTEXT NULL,
      motivation TEXT NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'PENDING',
      review_notes TEXT NULL,
      submitted_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS volunteer_assignments (
      id VARCHAR(64) PRIMARY KEY,
      application_id VARCHAR(64) NULL,
      opportunity_id VARCHAR(64) NULL,
      campaign_id VARCHAR(64) NULL,
      incident_id VARCHAR(64) NULL,
      incident_title VARCHAR(255) NULL,
      volunteer_id VARCHAR(64) NOT NULL,
      volunteer_name VARCHAR(255) NULL,
      volunteer_phone VARCHAR(50) NULL,
      task_title VARCHAR(255) NULL,
      location VARCHAR(255) NULL,
      start_date DATETIME NULL,
      end_date DATETIME NULL,
      coordinator_name VARCHAR(255) NULL,
      coordinator_phone VARCHAR(50) NULL,
      team_name VARCHAR(255) NULL,
      safety_instructions TEXT NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'ASSIGNED',
      check_in_time DATETIME NULL,
      check_out_time DATETIME NULL,
      assigned_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS volunteer_updates (
      id VARCHAR(64) PRIMARY KEY,
      campaign_id VARCHAR(64) NOT NULL,
      opportunity_id VARCHAR(64) NULL,
      incident_id VARCHAR(64) NULL,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      activity_result TEXT NULL,
      documentation_urls_json LONGTEXT NULL,
      author_id VARCHAR(64) NOT NULL,
      author_name VARCHAR(255) NOT NULL,
      author_role VARCHAR(64) NOT NULL DEFAULT 'officer',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS official_updates (
      id VARCHAR(64) PRIMARY KEY,
      incident_id VARCHAR(64) NOT NULL,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      media_url TEXT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
      author_id VARCHAR(64) NULL,
      author_name VARCHAR(255) NULL,
      author_role VARCHAR(100) NULL DEFAULT 'Petugas Lapangan',
      published_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      recipient_role VARCHAR(64) NULL,
      category VARCHAR(80) NOT NULL,
      priority VARCHAR(32) NULL DEFAULT 'MEDIUM',
      source_name VARCHAR(120) NULL,
      external_id VARCHAR(190) NULL,
      scope_json LONGTEXT NULL,
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'UNREAD',
      source_type VARCHAR(50) NULL,
      source_id VARCHAR(64) NULL,
      deep_link VARCHAR(255) NULL,
      read_at DATETIME NULL,
      archived_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notification_recipients (
      id VARCHAR(64) PRIMARY KEY,
      notification_id VARCHAR(64) NOT NULL,
      recipient_id VARCHAR(64) NOT NULL,
      recipient_role VARCHAR(64) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'UNREAD',
      read_at DATETIME NULL,
      archived_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notification_preferences (
      user_id VARCHAR(64) PRIMARY KEY,
      in_app_enabled TINYINT(1) NOT NULL DEFAULT 1,
      email_enabled TINYINT(1) NOT NULL DEFAULT 1,
      citizen_report_enabled TINYINT(1) NOT NULL DEFAULT 1,
      bmkg_enabled TINYINT(1) NOT NULL DEFAULT 1,
      bnpb_bpbd_enabled TINYINT(1) NOT NULL DEFAULT 1,
      volunteer_enabled TINYINT(1) NOT NULL DEFAULT 1,
      system_enabled TINYINT(1) NOT NULL DEFAULT 1,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notification_logs (
      id VARCHAR(64) PRIMARY KEY,
      notification_id VARCHAR(64) NOT NULL,
      recipient_id VARCHAR(64) NOT NULL,
      recipient_email VARCHAR(255) NULL,
      channel VARCHAR(32) NOT NULL DEFAULT 'EMAIL',
      provider VARCHAR(32) NULL,
      status VARCHAR(32) NOT NULL,
      error_message TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS external_source_logs (
      id VARCHAR(64) PRIMARY KEY,
      source VARCHAR(32) NOT NULL,
      status VARCHAR(32) NOT NULL,
      records_fetched INT NOT NULL DEFAULT 0,
      records_inserted INT NOT NULL DEFAULT 0,
      notifications_sent INT NOT NULL DEFAULT 0,
      error_message TEXT NULL,
      synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS forum_comments (
      id VARCHAR(64) PRIMARY KEY,
      post_id VARCHAR(64) NOT NULL,
      author_id VARCHAR(64) NOT NULL,
      author_name VARCHAR(255) NOT NULL,
      author_role VARCHAR(64) NULL DEFAULT 'user',
      content TEXT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS forum_likes (
      id VARCHAR(64) PRIMARY KEY,
      post_id VARCHAR(64) NOT NULL,
      user_id VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_forum_like (post_id, user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS forum_reports (
      id VARCHAR(64) PRIMARY KEY,
      target_type VARCHAR(20) NOT NULL,
      target_id VARCHAR(64) NOT NULL,
      post_id VARCHAR(64) NULL,
      reported_content TEXT NULL,
      target_author_name VARCHAR(255) NULL,
      reporter_id VARCHAR(64) NOT NULL,
      reporter_name VARCHAR(255) NULL,
      reason VARCHAR(50) NOT NULL,
      reason_detail TEXT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'PENDING_REVIEW',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Ensure nullable/defaulted columns across existing baseline tables
  await ensureColumns("users", [
    { name: "location", ddl: "VARCHAR(255) NULL" },
    { name: "profile_area", ddl: "VARCHAR(255) NULL" },
    { name: "bio", ddl: "TEXT NULL" },
    { name: "avatar_url", ddl: "TEXT NULL" },
    { name: "volunteer_skills", ddl: "TEXT NULL" },
    { name: "volunteer_availability", ddl: "VARCHAR(255) NULL" },
    { name: "volunteer_experience", ddl: "TEXT NULL" },
    { name: "volunteer_preferred_tasks", ddl: "TEXT NULL" },
    { name: "emergency_contact_name", ddl: "VARCHAR(255) NULL" },
    { name: "emergency_contact_phone", ddl: "VARCHAR(50) NULL" },
    { name: "settings_json", ddl: "LONGTEXT NULL" },
    { name: "scopes_json", ddl: "LONGTEXT NULL" },
  ]);

  await ensureColumns("otp_verifications", [
    { name: "purpose", ddl: "VARCHAR(50) NULL DEFAULT 'REGISTER'" },
  ]);

  await ensureColumns("disaster_reports", [
    { name: "impacts", ddl: "TEXT NULL" },
    { name: "occurred_at", ddl: "DATETIME NULL" },
    { name: "reference_number", ddl: "VARCHAR(64) NULL" },
    { name: "screening_json", ddl: "LONGTEXT NULL" },
    { name: "matching_json", ddl: "LONGTEXT NULL" },
    { name: "timeline_json", ddl: "LONGTEXT NULL" },
    { name: "evidence_json", ddl: "LONGTEXT NULL" },
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "verified_level", ddl: "VARCHAR(32) NULL" },
    { name: "published_to", ddl: "VARCHAR(32) NULL" },
    { name: "emergency_alert_id", ddl: "VARCHAR(64) NULL" },
    { name: "scope_json", ddl: "LONGTEXT NULL" },
  ]);

  await ensureColumns("incidents", [
    { name: "description", ddl: "TEXT NULL" },
    { name: "impacts", ddl: "TEXT NULL" },
    { name: "occurred_at", ddl: "DATETIME NULL" },
    { name: "assessment_status", ddl: "VARCHAR(32) NULL DEFAULT 'IN_PROGRESS'" },
    { name: "priority", ddl: "VARCHAR(32) NULL" },
    { name: "responsible_officer_name", ddl: "VARCHAR(255) NULL" },
    { name: "responsible_officer_email", ddl: "VARCHAR(255) NULL" },
    { name: "source_report_id", ddl: "VARCHAR(64) NULL" },
    { name: "image_url", ddl: "TEXT NULL" },
    { name: "photos", ddl: "LONGTEXT NULL" },
    { name: "timeline_json", ddl: "LONGTEXT NULL" },
    { name: "verified_level", ddl: "VARCHAR(32) NULL" },
  ]);

  await ensureColumns("emergency_alerts", [
    { name: "source", ddl: "VARCHAR(32) NULL DEFAULT 'INTERNAL'" },
    { name: "alert_level", ddl: "VARCHAR(32) NULL DEFAULT 'SIAGA'" },
    { name: "action_label", ddl: "VARCHAR(120) NULL" },
    { name: "action_url", ddl: "VARCHAR(255) NULL" },
    { name: "valid_period", ddl: "VARCHAR(120) NULL" },
    { name: "source_url", ddl: "TEXT NULL" },
    { name: "external_id", ddl: "VARCHAR(128) NULL" },
    { name: "seen_by_json", ddl: "LONGTEXT NULL" },
    { name: "seen_count", ddl: "INT NOT NULL DEFAULT 0" },
  ]);

  await ensureColumns("donation_campaigns", [
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_title", ddl: "VARCHAR(255) NULL" },
    { name: "disaster_type", ddl: "VARCHAR(128) NULL" },
    { name: "location", ddl: "VARCHAR(255) NULL" },
    { name: "organizer", ddl: "VARCHAR(255) NULL DEFAULT 'NusaCare Peduli & BPBD'" },
    { name: "donor_count", ddl: "INT NOT NULL DEFAULT 0" },
    { name: "purpose", ddl: "TEXT NULL" },
    { name: "beneficiary_description", ddl: "TEXT NULL" },
    { name: "start_date", ddl: "DATETIME NULL" },
    { name: "end_date", ddl: "DATETIME NULL" },
    { name: "image_url", ddl: "TEXT NULL" },
    { name: "transparency_summary", ddl: "TEXT NULL" },
    { name: "fund_progress_source", ddl: "VARCHAR(255) NULL" },
    { name: "needs_breakdown_json", ddl: "LONGTEXT NULL" },
    { name: "updates_json", ddl: "LONGTEXT NULL" },
    { name: "documentation_urls_json", ddl: "LONGTEXT NULL" },
    { name: "bank_accounts_json", ddl: "LONGTEXT NULL" },
    { name: "allocations_json", ddl: "LONGTEXT NULL" },
    { name: "usages_json", ddl: "LONGTEXT NULL" },
  ]);

  await ensureColumns("donation_transactions", [
    { name: "reference_number", ddl: "VARCHAR(64) NULL" },
    { name: "campaign_title", ddl: "VARCHAR(255) NULL" },
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_title", ddl: "VARCHAR(255) NULL" },
    { name: "donor_phone", ddl: "VARCHAR(50) NULL" },
    { name: "fee", ddl: "DECIMAL(15,2) NOT NULL DEFAULT 0" },
    { name: "is_anonymous", ddl: "TINYINT(1) NOT NULL DEFAULT 0" },
    { name: "notes", ddl: "TEXT NULL" },
    { name: "prayer_notes", ddl: "TEXT NULL" },
    { name: "payment_details_json", ddl: "LONGTEXT NULL" },
    { name: "payment_proof_url", ddl: "TEXT NULL" },
    { name: "paid_at", ddl: "DATETIME NULL" },
    { name: "verified_at", ddl: "DATETIME NULL" },
    { name: "verified_by", ddl: "VARCHAR(64) NULL" },
    { name: "verified_by_name", ddl: "VARCHAR(191) NULL" },
    { name: "verification_note", ddl: "TEXT NULL" },
  ]);

  await ensureColumns("volunteer_campaigns", [
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_title", ddl: "VARCHAR(255) NULL" },
    { name: "disaster_type", ddl: "VARCHAR(128) NULL" },
    { name: "location", ddl: "VARCHAR(255) NULL" },
    { name: "image_url", ddl: "TEXT NULL" },
    { name: "is_general_activity", ddl: "TINYINT(1) NOT NULL DEFAULT 0" },
    { name: "activity_result_summary", ddl: "TEXT NULL" },
    { name: "documentation_urls_json", ddl: "LONGTEXT NULL" },
    { name: "start_date", ddl: "DATETIME NULL" },
    { name: "end_date", ddl: "DATETIME NULL" },
  ]);

  await ensureColumns("notifications", [
    { name: "recipient_role", ddl: "VARCHAR(64) NULL" },
    { name: "priority", ddl: "VARCHAR(32) NULL DEFAULT 'MEDIUM'" },
    { name: "source_name", ddl: "VARCHAR(120) NULL" },
    { name: "external_id", ddl: "VARCHAR(190) NULL" },
    { name: "scope_json", ddl: "LONGTEXT NULL" },
  ]);

  await ensureColumns("volunteer_applications", [
    { name: "opportunity_id", ddl: "VARCHAR(64) NULL" },
    { name: "opportunity_title", ddl: "VARCHAR(255) NULL" },
    { name: "campaign_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_title", ddl: "VARCHAR(255) NULL" },
    { name: "user_name", ddl: "VARCHAR(255) NULL" },
    { name: "user_email", ddl: "VARCHAR(255) NULL" },
    { name: "user_phone", ddl: "VARCHAR(50) NULL" },
    { name: "profile_snapshot_json", ddl: "LONGTEXT NULL" },
    { name: "motivation", ddl: "TEXT NULL" },
    { name: "review_notes", ddl: "TEXT NULL" },
    { name: "submitted_at", ddl: "DATETIME NULL" },
  ]);

  await ensureColumns("volunteer_assignments", [
    { name: "application_id", ddl: "VARCHAR(64) NULL" },
    { name: "opportunity_id", ddl: "VARCHAR(64) NULL" },
    { name: "campaign_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_title", ddl: "VARCHAR(255) NULL" },
    { name: "volunteer_id", ddl: "VARCHAR(64) NULL" },
    { name: "volunteer_name", ddl: "VARCHAR(255) NULL" },
    { name: "volunteer_phone", ddl: "VARCHAR(50) NULL" },
    { name: "task_title", ddl: "VARCHAR(255) NULL" },
    { name: "location", ddl: "VARCHAR(255) NULL" },
    { name: "start_date", ddl: "DATETIME NULL" },
    { name: "end_date", ddl: "DATETIME NULL" },
    { name: "coordinator_name", ddl: "VARCHAR(255) NULL" },
    { name: "coordinator_phone", ddl: "VARCHAR(50) NULL" },
    { name: "team_name", ddl: "VARCHAR(255) NULL" },
    { name: "safety_instructions", ddl: "TEXT NULL" },
    { name: "check_in_time", ddl: "DATETIME NULL" },
    { name: "check_out_time", ddl: "DATETIME NULL" },
    { name: "assigned_at", ddl: "DATETIME NULL" },
  ]);

  await ensureColumns("aid_requests", [
    { name: "requester_role", ddl: "VARCHAR(100) NULL DEFAULT 'User'" },
    { name: "title", ddl: "VARCHAR(255) NULL" },
    { name: "quantity", ddl: "INT NULL DEFAULT 1" },
    { name: "unit", ddl: "VARCHAR(64) NULL DEFAULT 'Paket'" },
    { name: "description", ddl: "TEXT NULL" },
    { name: "urgency_reason", ddl: "TEXT NULL" },
    { name: "shelter_name", ddl: "VARCHAR(255) NULL" },
    { name: "attachment_url", ddl: "TEXT NULL" },
    { name: "assigned_source", ddl: "VARCHAR(255) NULL" },
    { name: "assigned_courier", ddl: "VARCHAR(255) NULL" },
    { name: "rejection_reason", ddl: "TEXT NULL" },
    { name: "confirmation_note", ddl: "TEXT NULL" },
    { name: "issue_note", ddl: "TEXT NULL" },
    { name: "submitted_at", ddl: "DATETIME NULL" },
    { name: "verified_at", ddl: "DATETIME NULL" },
    { name: "delivered_at", ddl: "DATETIME NULL" },
    { name: "received_at", ddl: "DATETIME NULL" },
  ]);

  await ensureColumns("aid_tracking", [
    { name: "event_label", ddl: "VARCHAR(255) NULL" },
    { name: "actor", ddl: "VARCHAR(255) NULL" },
    { name: "note", ddl: "TEXT NULL" },
    { name: "proof_url", ddl: "TEXT NULL" },
    { name: "event_timestamp", ddl: "DATETIME NULL" },
  ]);

  await ensureColumns("official_updates", [
    { name: "author_role", ddl: "VARCHAR(100) NULL DEFAULT 'Petugas Lapangan'" },
    { name: "media_url", ddl: "TEXT NULL" },
    { name: "status", ddl: "VARCHAR(32) NULL DEFAULT 'PUBLISHED'" },
    { name: "published_at", ddl: "DATETIME NULL" },
  ]);

  await ensureColumns("forum_posts", [
    { name: "author_role", ddl: "VARCHAR(64) NULL DEFAULT 'user'" },
    { name: "incident_id", ddl: "VARCHAR(64) NULL" },
    { name: "incident_title", ddl: "VARCHAR(255) NULL" },
    { name: "location_tag", ddl: "VARCHAR(255) NULL" },
    { name: "attachment_name", ddl: "VARCHAR(255) NULL" },
    { name: "attachments_json", ddl: "LONGTEXT NULL" },
    { name: "is_official", ddl: "TINYINT(1) NOT NULL DEFAULT 0" },
    { name: "official_source", ddl: "VARCHAR(255) NULL" },
    { name: "status", ddl: "VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED'" },
    { name: "comments_count", ddl: "INT NOT NULL DEFAULT 0" },
  ]);

  await ensureColumns("forum_comments", [
    { name: "author_role", ddl: "VARCHAR(64) NULL DEFAULT 'user'" },
    { name: "status", ddl: "VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED'" },
  ]);

  // Widen restrictive ENUM columns so citizen-role workflow states persist cleanly
  await widenRestrictedEnumColumns("disaster_reports", ["status", "severity", "disaster_type"]);
  await widenRestrictedEnumColumns("incidents", ["status", "severity", "disaster_type"]);
  await widenRestrictedEnumColumns("donation_campaigns", ["status", "category"]);
  await widenRestrictedEnumColumns("donation_transactions", ["status", "payment_method"]);
  await ensureUniqueCompositeIndex("donation_transactions", "uq_donation_user_event", [
    "donor_id",
    "campaign_id",
  ]);
  await widenRestrictedEnumColumns("volunteer_campaigns", ["status"]);
  await widenRestrictedEnumColumns("volunteer_applications", ["status"]);
  await widenRestrictedEnumColumns("volunteer_assignments", ["status"]);
  await widenRestrictedEnumColumns("aid_requests", ["status", "urgency", "category"]);
  await widenRestrictedEnumColumns("aid_tracking", ["status"]);
  await widenRestrictedEnumColumns("emergency_alerts", ["status", "urgency"]);
  await widenRestrictedEnumColumns("forum_posts", ["category", "status"]);
  await widenRestrictedEnumColumns("forum_comments", ["status"]);

  await seedUserRoleDefaults();
}

export async function ensureUserSchemaReady(force = false): Promise<void> {
  if (!force && globalForMigration.ncUserSchemaReadyDone) return;
  if (force) {
    globalForMigration.ncUserSchemaReadyDone = false;
    globalForMigration.ncUserSchemaReadyPromise = undefined;
  }

  if (!globalForMigration.ncUserSchemaReadyPromise) {
    globalForMigration.ncUserSchemaReadyPromise = applyUserRoleSchemaMigrations()
      .then(() => {
        globalForMigration.ncUserSchemaReadyDone = true;
      })
      .catch((err) => {
        globalForMigration.ncUserSchemaReadyPromise = undefined;
        throw err;
      });
  }

  await globalForMigration.ncUserSchemaReadyPromise;
}

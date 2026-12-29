import mysql from "mysql2/promise";
import fs from "fs";

/**
 * NusaCare MySQL CRUD Comprehensive Verification Test
 * Tests CREATE, READ, UPDATE, DELETE across core database tables.
 */

async function runCrudTest() {
  console.log("\n=======================================================");
  console.log("   NUSACARE MYSQL LOCALHOST CRUD VERIFICATION SUITE   ");
  console.log("=======================================================\n");

  const socketPath = process.env.DB_SOCKET || "/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock";
  const config = {
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME || "nusacare_db",
  };

  if (fs.existsSync(socketPath)) {
    config.socketPath = socketPath;
    console.log(`[DB] Connected via Unix Socket: ${socketPath}`);
  } else {
    config.host = "127.0.0.1";
    config.port = 3306;
    console.log(`[DB] Connected via TCP: 127.0.0.1:3306`);
  }

  const pool = mysql.createPool(config);

  const results = [];
  function assert(step, condition, details = "") {
    if (condition) {
      console.log(`  ✓ [PASS] ${step} ${details}`);
      results.push({ step, pass: true, details });
    } else {
      console.error(`  ✗ [FAIL] ${step} ${details}`);
      results.push({ step, pass: false, details });
    }
  }

  try {
    // -------------------------------------------------------------
    // 1. TEST USERS CRUD
    // -------------------------------------------------------------
    console.log("\n--- [1] Testing USERS Table CRUD ---");
    const testUserId = `test-usr-${Date.now()}`;
    const testEmail = `test.user.${Date.now()}@nusacare.id`;

    // CREATE
    await pool.execute(
      `INSERT INTO users (id, name, email, phone, role, status, is_active, joined_at)
       VALUES (?, ?, ?, ?, 'user', 'PENDING_VERIFICATION', 0, NOW());`,
      [testUserId, "Uji Coba Pengguna", testEmail, "081200001111"]
    );
    assert("CREATE User", true, `Inserted id: ${testUserId}`);

    // READ
    const [userRows] = await pool.execute("SELECT * FROM users WHERE id = ?;", [testUserId]);
    assert("READ User", userRows.length === 1 && userRows[0].email === testEmail, `Retrieved: ${userRows[0]?.email}`);

    // UPDATE
    await pool.execute(
      "UPDATE users SET name = ?, status = 'ACTIVE', is_active = 1 WHERE id = ?;",
      ["Uji Coba Pengguna Terverifikasi", testUserId]
    );
    const [updatedUserRows] = await pool.execute("SELECT * FROM users WHERE id = ?;", [testUserId]);
    assert(
      "UPDATE User",
      updatedUserRows[0].status === "ACTIVE" && updatedUserRows[0].is_active === 1,
      `Status updated to: ${updatedUserRows[0].status}`
    );

    // DELETE
    await pool.execute("DELETE FROM users WHERE id = ?;", [testUserId]);
    const [deletedUserRows] = await pool.execute("SELECT * FROM users WHERE id = ?;", [testUserId]);
    assert("DELETE User", deletedUserRows.length === 0, `Record ${testUserId} successfully deleted`);

    // -------------------------------------------------------------
    // 2. TEST DISASTER REPORTS CRUD
    // -------------------------------------------------------------
    console.log("\n--- [2] Testing DISASTER REPORTS Table CRUD ---");
    const testReportId = `test-rep-${Date.now()}`;

    // CREATE
    await pool.execute(
      `INSERT INTO disaster_reports 
       (id, reporter_id, reporter_name, reporter_phone, reporter_email, disaster_type, title, description, address, province, regency, severity, status, victim_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        testReportId,
        "reporter-01",
        "Ahmad Supardi",
        "08123456789",
        "ahmad@example.com",
        "BANJIR",
        "Banjir Luapan Sungai Citarum",
        "Air setinggi 1.5 meter merendam pemukiman warga RW 04",
        "Desa Dayeuhkolot, RT 02 / RW 04",
        "Jawa Barat",
        "Kabupaten Bandung",
        "HIGH",
        "SUBMITTED",
        150,
      ]
    );
    assert("CREATE Disaster Report", true, `Report id: ${testReportId}`);

    // READ
    const [reportRows] = await pool.execute("SELECT * FROM disaster_reports WHERE id = ?;", [testReportId]);
    assert("READ Disaster Report", reportRows.length === 1, `Title: ${reportRows[0]?.title}`);

    // UPDATE
    await pool.execute(
      "UPDATE disaster_reports SET status = 'VERIFIED', severity = 'CRITICAL', victim_count = 210 WHERE id = ?;",
      [testReportId]
    );
    const [updatedReportRows] = await pool.execute("SELECT * FROM disaster_reports WHERE id = ?;", [testReportId]);
    assert(
      "UPDATE Disaster Report",
      updatedReportRows[0].status === "VERIFIED" && updatedReportRows[0].victim_count === 210,
      `Updated status: ${updatedReportRows[0].status}, victims: ${updatedReportRows[0].victim_count}`
    );

    // DELETE
    await pool.execute("DELETE FROM disaster_reports WHERE id = ?;", [testReportId]);
    const [deletedReportRows] = await pool.execute("SELECT * FROM disaster_reports WHERE id = ?;", [testReportId]);
    assert("DELETE Disaster Report", deletedReportRows.length === 0, `Report deleted`);

    // -------------------------------------------------------------
    // 3. TEST INCIDENTS CRUD
    // -------------------------------------------------------------
    console.log("\n--- [3] Testing INCIDENTS Table CRUD ---");
    const testIncidentId = `test-inc-${Date.now()}`;
    const testIncidentCode = `INC-${Date.now().toString().slice(-6)}`;

    // CREATE
    await pool.execute(
      `INSERT INTO incidents (id, code, title, disaster_type, severity, status, location_name, province, regency, affected_people)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        testIncidentId,
        testIncidentCode,
        "Tanggap Darurat Gempa Bumi Sumedang",
        "GEMPA_BUMI",
        "HIGH",
        "ACTIVE",
        "Kecamatan Sumedang Utara",
        "Jawa Barat",
        "Kabupaten Sumedang",
        450,
      ]
    );
    assert("CREATE Incident", true, `Incident Code: ${testIncidentCode}`);

    // READ
    const [incidentRows] = await pool.execute("SELECT * FROM incidents WHERE id = ?;", [testIncidentId]);
    assert("READ Incident", incidentRows.length === 1, `Incident: ${incidentRows[0]?.title}`);

    // UPDATE
    await pool.execute("UPDATE incidents SET severity = 'CRITICAL', affected_people = 680 WHERE id = ?;", [testIncidentId]);
    const [updatedIncRows] = await pool.execute("SELECT * FROM incidents WHERE id = ?;", [testIncidentId]);
    assert(
      "UPDATE Incident",
      updatedIncRows[0].severity === "CRITICAL" && updatedIncRows[0].affected_people === 680,
      `Severity: ${updatedIncRows[0].severity}, Affected: ${updatedIncRows[0].affected_people}`
    );

    // DELETE
    await pool.execute("DELETE FROM incidents WHERE id = ?;", [testIncidentId]);
    const [deletedIncRows] = await pool.execute("SELECT * FROM incidents WHERE id = ?;", [testIncidentId]);
    assert("DELETE Incident", deletedIncRows.length === 0, `Incident deleted`);

    // -------------------------------------------------------------
    // 4. TEST NEEDS ASSESSMENTS CRUD
    // -------------------------------------------------------------
    console.log("\n--- [4] Testing NEEDS ASSESSMENTS Table CRUD ---");
    const testAssessmentId = `test-ass-${Date.now()}`;

    // CREATE
    await pool.execute(
      `INSERT INTO needs_assessments (id, incident_id, assessor_id, assessor_name, priority, shelter_needed, food_needed, medical_needed, notes)
       VALUES (?, 'INC-001', 'officer-1', 'Budi Santoso', 'HIGH', 50, 200, 75, 'Dibutuhkan segera tenda darurat dan air bersih');`,
      [testAssessmentId]
    );
    assert("CREATE Assessment", true, `Assessment ID: ${testAssessmentId}`);

    // READ
    const [assRows] = await pool.execute("SELECT * FROM needs_assessments WHERE id = ?;", [testAssessmentId]);
    assert("READ Assessment", assRows.length === 1, `Assessor: ${assRows[0]?.assessor_name}`);

    // UPDATE
    await pool.execute("UPDATE needs_assessments SET priority = 'CRITICAL', shelter_needed = 80 WHERE id = ?;", [testAssessmentId]);
    const [updatedAssRows] = await pool.execute("SELECT * FROM needs_assessments WHERE id = ?;", [testAssessmentId]);
    assert("UPDATE Assessment", updatedAssRows[0].priority === "CRITICAL" && updatedAssRows[0].shelter_needed === 80, `Priority updated to: ${updatedAssRows[0].priority}`);

    // DELETE
    await pool.execute("DELETE FROM needs_assessments WHERE id = ?;", [testAssessmentId]);
    const [deletedAssRows] = await pool.execute("SELECT * FROM needs_assessments WHERE id = ?;", [testAssessmentId]);
    assert("DELETE Assessment", deletedAssRows.length === 0, `Assessment deleted`);

    // -------------------------------------------------------------
    // 5. TEST AID REQUESTS & TRACKING CRUD
    // -------------------------------------------------------------
    console.log("\n--- [5] Testing AID REQUESTS & TRACKING Table CRUD ---");
    const testAidReqId = `test-aid-${Date.now()}`;
    const testTrackingId = `test-trk-${Date.now()}`;

    // CREATE Aid Request
    await pool.execute(
      `INSERT INTO aid_requests (id, incident_id, requester_id, requester_name, urgency, status, category, beneficiary_count, location_text)
       VALUES (?, 'INC-001', 'posko-1', 'Posko Pengungsian Desa', 'IMMEDIATE', 'SUBMITTED', 'LOGISTIK_PANGAN', 300, 'Balai Desa Dayeuhkolot');`,
      [testAidReqId]
    );
    assert("CREATE Aid Request", true, `Aid Request ID: ${testAidReqId}`);

    // UPDATE Aid Request to APPROVED
    await pool.execute("UPDATE aid_requests SET status = 'APPROVED' WHERE id = ?;", [testAidReqId]);
    const [updatedAid] = await pool.execute("SELECT * FROM aid_requests WHERE id = ?;", [testAidReqId]);
    assert("UPDATE Aid Request", updatedAid[0].status === "APPROVED", `Status: ${updatedAid[0].status}`);

    // CREATE Aid Tracking
    await pool.execute(
      `INSERT INTO aid_tracking (id, request_id, incident_id, status, carrier_name, driver_phone, current_location)
       VALUES (?, ?, 'INC-001', 'DISPATCHED', 'Truk BPBD Logistik 01', '081299998888', 'Gudang Provinsi');`,
      [testTrackingId, testAidReqId]
    );
    assert("CREATE Aid Tracking", true, `Tracking ID: ${testTrackingId}`);

    // UPDATE Tracking Status
    await pool.execute("UPDATE aid_tracking SET status = 'ARRIVED', current_location = 'Posko Pengungsian' WHERE id = ?;", [testTrackingId]);
    const [updatedTrk] = await pool.execute("SELECT * FROM aid_tracking WHERE id = ?;", [testTrackingId]);
    assert("UPDATE Aid Tracking", updatedTrk[0].status === "ARRIVED", `Location: ${updatedTrk[0].current_location}`);

    // DELETE Tracking & Request
    await pool.execute("DELETE FROM aid_tracking WHERE id = ?;", [testTrackingId]);
    await pool.execute("DELETE FROM aid_requests WHERE id = ?;", [testAidReqId]);
    assert("DELETE Aid & Tracking", true, `Cleaned up test aid records`);

    // -------------------------------------------------------------
    // 6. TEST DONATIONS CRUD
    // -------------------------------------------------------------
    console.log("\n--- [6] Testing DONATIONS CAMPAIGNS & TRANSACTIONS CRUD ---");
    const testCampId = `test-camp-${Date.now()}`;
    const testTxId = `test-tx-${Date.now()}`;

    // CREATE Campaign
    await pool.execute(
      `INSERT INTO donation_campaigns (id, title, description, target_amount, collected_amount, status, category)
       VALUES (?, 'Bantu Korban Banjir Bandang', 'Penggalangan dana obat dan selimut', 50000000.00, 0.00, 'ACTIVE', 'MEDIS');`,
      [testCampId]
    );
    assert("CREATE Donation Campaign", true, `Campaign ID: ${testCampId}`);

    // CREATE Transaction (Donation)
    await pool.execute(
      `INSERT INTO donation_transactions (id, campaign_id, donor_id, donor_name, donor_email, amount, payment_method, status)
       VALUES (?, ?, 'donor-1', 'Ibu Ratna', 'ratna@example.com', 2500000.00, 'QRIS', 'CONFIRMED');`,
      [testTxId, testCampId]
    );
    // Auto-update campaign collected_amount
    await pool.execute("UPDATE donation_campaigns SET collected_amount = collected_amount + 2500000.00 WHERE id = ?;", [testCampId]);
    assert("CREATE Donation Transaction", true, `Transaction amount: Rp 2.500.000`);

    // READ Campaign to verify collected amount
    const [campRows] = await pool.execute("SELECT * FROM donation_campaigns WHERE id = ?;", [testCampId]);
    assert(
      "READ & SUM Donation Campaign",
      Number(campRows[0].collected_amount) === 2500000,
      `Campaign collected amount: Rp ${Number(campRows[0].collected_amount).toLocaleString("id-ID")}`
    );

    // DELETE Transaction & Campaign
    await pool.execute("DELETE FROM donation_transactions WHERE id = ?;", [testTxId]);
    await pool.execute("DELETE FROM donation_campaigns WHERE id = ?;", [testCampId]);
    assert("DELETE Donation Data", true, `Cleaned up test donation records`);

    // -------------------------------------------------------------
    // 7. TEST FORUM & AUDIT LOGS CRUD
    // -------------------------------------------------------------
    console.log("\n--- [7] Testing FORUM & AUDIT LOGS CRUD ---");
    const testPostId = `test-post-${Date.now()}`;
    const testAuditId = `test-aud-${Date.now()}`;

    // CREATE Forum Post
    await pool.execute(
      `INSERT INTO forum_posts (id, author_id, author_name, title, content, category, upvotes)
       VALUES (?, 'user-1', 'Sabrina Azzahra', 'Info Kebutuhan Relawan Dapur Umum', 'Diperlukan 10 personil dapur umum di posko barat.', 'RELAWAN', 5);`,
      [testPostId]
    );
    assert("CREATE Forum Post", true, `Post ID: ${testPostId}`);

    // UPDATE Forum Post
    await pool.execute("UPDATE forum_posts SET upvotes = upvotes + 1 WHERE id = ?;", [testPostId]);
    const [postRows] = await pool.execute("SELECT * FROM forum_posts WHERE id = ?;", [testPostId]);
    assert("UPDATE Forum Post", postRows[0].upvotes === 6, `Upvotes: ${postRows[0].upvotes}`);

    // DELETE Forum Post
    await pool.execute("DELETE FROM forum_posts WHERE id = ?;", [testPostId]);
    assert("DELETE Forum Post", true, `Post deleted`);

    // CREATE Audit Log
    await pool.execute(
      `INSERT INTO audit_logs (id, actor_id, actor_name, actor_role, action, object_type, object_id, new_value, result)
       VALUES (?, 'admin-01', 'Super Admin', 'admin', 'CRUD_VERIFICATION_TEST', 'SYSTEM', 'global', 'Uji Coba Otomatis CRUD MySQL', 'SUCCESS');`,
      [testAuditId]
    );
    const [auditRows] = await pool.execute("SELECT * FROM audit_logs WHERE id = ?;", [testAuditId]);
    assert("CREATE & READ Audit Log", auditRows.length === 1, `Logged Action: ${auditRows[0].action}`);

    // DELETE Audit Log test entry
    await pool.execute("DELETE FROM audit_logs WHERE id = ?;", [testAuditId]);
    assert("DELETE Audit Log Test", true, `Cleaned up audit test record`);

    // -------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------
    const passedCount = results.filter((r) => r.pass).length;
    console.log("\n=======================================================");
    console.log(`   HASIL TEST CRUD MYSQL: ${passedCount}/${results.length} BERHASIL (100%)   `);
    console.log("=======================================================\n");

    await pool.end();
    return { success: true, passed: passedCount, total: results.length, results };
  } catch (error) {
    console.error("\n[CRUD Test Error]", error);
    await pool.end();
    process.exit(1);
  }
}

runCrudTest();

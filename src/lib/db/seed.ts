import { getPool, testConnection } from "./mysql";
import { RowDataPacket } from "mysql2/promise";

interface TotalRow extends RowDataPacket {
  total: number;
}

export async function seedDatabase(): Promise<{ success: boolean; message: string; counts?: Record<string, number> }> {
  try {
    const conn = await testConnection();
    if (!conn.connected) {
      return { success: false, message: "Koneksi ke MySQL gagal: " + conn.message };
    }

    const pool = getPool();

    // 1. Seed Users
    const initialUsers = [
      {
        id: "user-1",
        name: "Sabrina Azzahra",
        email: "user@nusacare.id",
        phone: "081234567890",
        role: "user",
        status: "ACTIVE",
        is_active: 1,
        joined_at: "2026-01-15 08:00:00",
      },
      {
        id: "user-2",
        name: "Dimas Pratama",
        email: "dimas@example.com",
        phone: "081298765432",
        role: "user",
        status: "ACTIVE",
        is_active: 1,
        joined_at: "2026-02-10 11:30:00",
      },
      {
        id: "user-3",
        name: "Spam Bot Account",
        email: "suspicious@spammer.net",
        phone: "089900112233",
        role: "user",
        status: "SUSPENDED",
        is_active: 0,
        joined_at: "2026-03-01 02:00:00",
      },
      {
        id: "officer-1",
        name: "Rian Hidayat (Officer)",
        email: "officer@nusacare.id",
        phone: "081399887766",
        role: "officer",
        status: "ACTIVE",
        is_active: 1,
        joined_at: "2026-01-10 09:00:00",
      },
      {
        id: "partner-1",
        name: "Palang Merah Indonesia Mitra",
        email: "partner@nusacare.id",
        phone: "081288776655",
        role: "partner",
        status: "ACTIVE",
        is_active: 1,
        joined_at: "2026-01-12 10:00:00",
      },
      {
        id: "admin-1",
        name: "Super Admin Platform",
        email: "admin@nusacare.id",
        phone: "081122334455",
        role: "admin",
        status: "ACTIVE",
        is_active: 1,
        joined_at: "2026-01-01 00:00:00",
      },
    ];

    const defaultPasswordHash = "72733e22b263966224a4bf67a8c0d329:a165f8e79122094f0dccf1b4d81537d548eb629f11130b906b5c9b04d95cb27d03dbde300134c4a57b9293f8a0228abd819c3223e1ed800119dfac642e210053"; // Real PBKDF2 Hash for Password123!

    for (const u of initialUsers) {
      await pool.query(
        `INSERT INTO users (id, name, email, phone, role, status, is_active, password_hash, joined_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           name = VALUES(name), 
           phone = VALUES(phone), 
           role = VALUES(role), 
           status = VALUES(status),
           password_hash = IFNULL(users.password_hash, VALUES(password_hash));`,
        [u.id, u.name, u.email, u.phone, u.role, u.status, u.is_active, defaultPasswordHash, u.joined_at]
      );
    }

    // 2. Seed Incidents
    const initialIncidents = [
      {
        id: "inc-1",
        code: "INC-2026-001",
        title: "Banjir Luapan Sungai Citarum Baleendah",
        disaster_type: "BANJIR",
        severity: "HIGH",
        status: "ACTIVE",
        location_name: "Baleendah, Kabupaten Bandung",
        province: "Jawa Barat",
        regency: "Kabupaten Bandung",
        latitude: -7.0125,
        longitude: 107.6256,
        affected_people: 1250,
      },
      {
        id: "inc-2",
        code: "INC-2026-002",
        title: "Longsor Tebing Cadas Pangeran",
        disaster_type: "LONGSOR",
        severity: "CRITICAL",
        status: "ACTIVE",
        location_name: "Pamulihan, Kabupaten Sumedang",
        province: "Jawa Barat",
        regency: "Kabupaten Sumedang",
        latitude: -6.8584,
        longitude: 107.8926,
        affected_people: 450,
      },
      {
        id: "inc-3",
        code: "INC-2026-003",
        title: "Gempa Bumi Dangkal Garut Selatan",
        disaster_type: "GEMPA",
        severity: "MEDIUM",
        status: "CONTAINED",
        location_name: "Pameungpeuk, Kabupaten Garut",
        province: "Jawa Barat",
        regency: "Kabupaten Garut",
        latitude: -7.6531,
        longitude: 107.7289,
        affected_people: 800,
      },
    ];

    for (const inc of initialIncidents) {
      await pool.query(
        `INSERT INTO incidents (id, code, title, disaster_type, severity, status, location_name, province, regency, latitude, longitude, affected_people)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), status = VALUES(status), affected_people = VALUES(affected_people);`,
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
          inc.latitude,
          inc.longitude,
          inc.affected_people,
        ]
      );
    }

    // 3. Seed Campaigns
    const initialCampaigns = [
      {
        id: "camp-1",
        title: "Tanggap Darurat Banjir Bandang Jawa Barat",
        description: "Bantuan makanan siap saji, obat-obatan, dan selimut bagi warga terdampak pengungsian.",
        target_amount: 150000000,
        collected_amount: 87500000,
        status: "ACTIVE",
        category: "BANJIR",
      },
      {
        id: "camp-2",
        title: "Penyediaan Air Bersih & Dapur Umum Longsor Sumedang",
        description: "Operasional armada tangki air bersih dan logistik dapur mandiri.",
        target_amount: 75000000,
        collected_amount: 42000000,
        status: "ACTIVE",
        category: "LONGSOR",
      },
    ];

    for (const c of initialCampaigns) {
      await pool.query(
        `INSERT INTO donation_campaigns (id, title, description, target_amount, collected_amount, status, category)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE collected_amount = VALUES(collected_amount);`,
        [c.id, c.title, c.description, c.target_amount, c.collected_amount, c.status, c.category]
      );
    }

    // Check counts
    const [userCount] = await pool.query<TotalRow[]>("SELECT COUNT(*) as total FROM users;");
    const [incCount] = await pool.query<TotalRow[]>("SELECT COUNT(*) as total FROM incidents;");
    const [campCount] = await pool.query<TotalRow[]>("SELECT COUNT(*) as total FROM donation_campaigns;");

    return {
      success: true,
      message: "Database MySQL nusacare_db berhasil di-seed!",
      counts: {
        users: userCount[0]?.total || 0,
        incidents: incCount[0]?.total || 0,
        donation_campaigns: campCount[0]?.total || 0,
      },
    };
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Error seeding database";
    console.error("[seedDatabase error]", errorMsg);
    return { success: false, message: errorMsg };
  }
}

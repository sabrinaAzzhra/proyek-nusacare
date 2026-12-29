import mysql from "mysql2/promise";
import fs from "fs";

async function main() {
  const socketPath = "/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock";
  const config = {
    user: "root",
    password: "",
    database: "nusacare_db",
    socketPath: fs.existsSync(socketPath) ? socketPath : undefined,
    host: !fs.existsSync(socketPath) ? "127.0.0.1" : undefined,
    port: !fs.existsSync(socketPath) ? 3306 : undefined,
  };

  console.log("Connecting to MySQL with config:", {
    user: config.user,
    database: config.database,
    socketPath: config.socketPath,
    host: config.host,
  });

  const connection = await mysql.createConnection(config);
  console.log("✓ Connected to MySQL successfully!");

  // Ensure tables exist
  const [tables] = await connection.query("SHOW TABLES;");
  console.log("Tables in nusacare_db:", tables);

  // Seed Users
  const initialUsers = [
    ["user-1", "Sabrina Azzahra", "user@nusacare.id", "081234567890", "user", "ACTIVE", 1, "2026-01-15 08:00:00"],
    ["user-2", "Dimas Pratama", "dimas@example.com", "081298765432", "user", "ACTIVE", 1, "2026-02-10 11:30:00"],
    ["user-3", "Spam Bot Account", "suspicious@spammer.net", "089900112233", "user", "SUSPENDED", 0, "2026-03-01 02:00:00"],
    ["officer-1", "Rian Hidayat (Officer)", "officer@nusacare.id", "081399887766", "officer", "ACTIVE", 1, "2026-01-10 09:00:00"],
    ["partner-1", "Palang Merah Indonesia Mitra", "partner@nusacare.id", "081288776655", "partner", "ACTIVE", 1, "2026-01-12 10:00:00"],
    ["admin-1", "Super Admin Platform", "admin@nusacare.id", "081122334455", "admin", "ACTIVE", 1, "2026-01-01 00:00:00"]
  ];

  for (const u of initialUsers) {
    await connection.query(
      `INSERT INTO users (id, name, email, phone, role, status, is_active, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), phone = VALUES(phone), role = VALUES(role), status = VALUES(status);`,
      u
    );
  }
  console.log("✓ Seeded users into MySQL!");

  // Seed Incidents
  const initialIncidents = [
    ["inc-1", "INC-2026-001", "Banjir Luapan Sungai Citarum Baleendah", "BANJIR", "HIGH", "ACTIVE", "Baleendah, Kabupaten Bandung", "Jawa Barat", "Kabupaten Bandung", -7.0125, 107.6256, 1250],
    ["inc-2", "INC-2026-002", "Longsor Tebing Cadas Pangeran", "LONGSOR", "CRITICAL", "ACTIVE", "Pamulihan, Kabupaten Sumedang", "Jawa Barat", "Kabupaten Sumedang", -6.8584, 107.8926, 450],
    ["inc-3", "INC-2026-003", "Gempa Bumi Dangkal Garut Selatan", "GEMPA", "MEDIUM", "CONTAINED", "Pameungpeuk, Kabupaten Garut", "Jawa Barat", "Kabupaten Garut", -7.6531, 107.7289, 800]
  ];

  for (const inc of initialIncidents) {
    await connection.query(
      `INSERT INTO incidents (id, code, title, disaster_type, severity, status, location_name, province, regency, latitude, longitude, affected_people)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), status = VALUES(status);`,
      inc
    );
  }
  console.log("✓ Seeded incidents into MySQL!");

  const [userRows] = await connection.query("SELECT id, name, email, role, status FROM users;");
  console.log("\nCurrent Users in MySQL Database:");
  console.table(userRows);

  await connection.end();
  console.log("Done!");
}

main().catch((err) => {
  console.error("Error seeding MySQL:", err);
  process.exit(1);
});

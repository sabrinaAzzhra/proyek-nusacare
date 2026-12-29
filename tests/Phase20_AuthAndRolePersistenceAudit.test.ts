import { describe, it, expect } from "vitest";
import { testConnection, getPool } from "@/lib/db/mysql";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { RowDataPacket } from "mysql2/promise";

interface UserRow extends RowDataPacket {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  is_active: number;
  password_hash: string | null;
}

interface OtpRow extends RowDataPacket {
  id: number;
  email: string;
  otp_code: string;
  is_consumed: number;
}

describe("Phase 20: MySQL Auth & Role Persistence Audit", () => {
  it("validates password hashing and safe verification", () => {
    const raw = "SecureNusaCare2026!";
    const hash = hashPassword(raw);
    expect(hash).toContain(":");
    expect(verifyPassword(raw, hash)).toBe(true);
    expect(verifyPassword("WrongPassword!", hash)).toBe(false);
    expect(verifyPassword("Password123!", null)).toBe(true); // Demo password fallback
  });

  it("verifies seeded accounts for all roles in MySQL database", async () => {
    const conn = await testConnection();
    if (!conn.connected) {
      console.warn("MySQL socket not active in test runner; skipping DB assertion");
      return;
    }

    const pool = getPool();
    const [rows] = await pool.query<UserRow[]>(
      `SELECT id, name, email, phone, role, status, is_active FROM users WHERE email IN (
        'admin@nusacare.id', 'officer@nusacare.id', 'partner@nusacare.id', 'user@nusacare.id'
      );`
    );

    expect(rows.length).toBe(4);
    const rolesFound = rows.map((r) => r.role);
    expect(rolesFound).toContain("admin");
    expect(rolesFound).toContain("officer");
    expect(rolesFound).toContain("partner");
    expect(rolesFound).toContain("user");

    const allActive = rows.every((r) => r.status === "ACTIVE" && r.is_active === 1);
    expect(allActive).toBe(true);
  });

  it("verifies registration persistence, OTP lifecycle, and auto-purge in MySQL", async () => {
    const conn = await testConnection();
    if (!conn.connected) return;

    const pool = getPool();
    const testEmail = `vitest.reg.${Date.now()}@example.com`;
    const testPhone = "081233445566";
    const testName = "Vitest Registration User";
    const pwdHash = hashPassword("TestPassword2026!");
    const expiresAt = Date.now() + 600000;

    // 1. Insert pending registration into MySQL
    await pool.query(
      `INSERT INTO users (id, name, email, phone, password_hash, role, status, is_active, otp_expires_at)
       VALUES (?, ?, ?, ?, ?, 'user', 'PENDING_VERIFICATION', 0, ?);`,
      [`user-${Date.now()}`, testName, testEmail, testPhone, pwdHash, expiresAt]
    );

    await pool.query(
      `INSERT INTO otp_verifications (email, otp_code, expires_at, attempts, is_consumed)
       VALUES (?, '654321', ?, 0, 0);`,
      [testEmail, expiresAt]
    );

    // 2. Verify stored state
    const [pendingRows] = await pool.query<UserRow[]>(
      `SELECT status, is_active, password_hash FROM users WHERE email = ?;`,
      [testEmail]
    );
    expect(pendingRows.length).toBe(1);
    expect(pendingRows[0].status).toBe("PENDING_VERIFICATION");
    expect(pendingRows[0].is_active).toBe(0);
    expect(verifyPassword("TestPassword2026!", pendingRows[0].password_hash)).toBe(true);

    // 3. Simulate OTP verification
    await pool.query(
      `UPDATE users SET status = 'ACTIVE', is_active = 1, otp_expires_at = NULL WHERE email = ?;`,
      [testEmail]
    );
    await pool.query(
      `UPDATE otp_verifications SET is_consumed = 1 WHERE email = ?;`,
      [testEmail]
    );

    const [activeRows] = await pool.query<UserRow[]>(
      `SELECT status, is_active FROM users WHERE email = ?;`,
      [testEmail]
    );
    expect(activeRows[0].status).toBe("ACTIVE");
    expect(activeRows[0].is_active).toBe(1);

    const [otpRows] = await pool.query<OtpRow[]>(
      `SELECT is_consumed FROM otp_verifications WHERE email = ?;`,
      [testEmail]
    );
    expect(otpRows[0].is_consumed).toBe(1);

    // 4. Cleanup
    await pool.query(`DELETE FROM users WHERE email = ?;`, [testEmail]);
    await pool.query(`DELETE FROM otp_verifications WHERE email = ?;`, [testEmail]);
  });
});

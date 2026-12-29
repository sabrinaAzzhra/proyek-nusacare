import { describe, it, expect } from "vitest";
import { runMySqlCrudVerification } from "@/lib/db/crud";
import { testConnection } from "@/lib/db/mysql";

describe("Phase 19: MySQL Localhost CRUD Verification Audit", () => {
  it("should successfully connect to MySQL Localhost (nusacare_db)", async () => {
    const conn = await testConnection();
    expect(conn.connected).toBe(true);
    expect(conn.database).toBe("nusacare_db");
    expect(conn.tables && conn.tables.length).toBeGreaterThanOrEqual(7);
  });

  it("should execute full CRUD operations across all core entities in MySQL", async () => {
    const result = await runMySqlCrudVerification();
    expect(result.success).toBe(true);
    expect(result.passed).toBe(result.total);
    expect(result.total).toBeGreaterThanOrEqual(20);

    // Verify key domain actions passed
    const userCreate = result.tests.find((t) => t.domain.includes("Users") && t.action === "CREATE");
    expect(userCreate?.pass).toBe(true);

    const reportUpdate = result.tests.find((t) => t.domain.includes("Reports") && t.action === "UPDATE");
    expect(reportUpdate?.pass).toBe(true);

    const incidentCrud = result.tests.find((t) => t.domain.includes("Incidents") && t.action === "UPDATE");
    expect(incidentCrud?.pass).toBe(true);

    const donationUpdate = result.tests.find((t) => t.domain.includes("Donations") && t.action === "UPDATE");
    expect(donationUpdate?.pass).toBe(true);
  });
});

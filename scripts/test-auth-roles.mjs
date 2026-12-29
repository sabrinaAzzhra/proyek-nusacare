import mysql from "mysql2/promise";

const BASE_URL = "http://localhost:3000";
const SOCKET_PATH = "/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock";

async function runAuthRoleTests() {
  console.log("==================================================================");
  console.log("   NusaCare Comprehensive Auth & Role Lifecycle Audit (MySQL)    ");
  console.log("==================================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ✗ [FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Direct MySQL Connection & Seed Verification
  const connection = await mysql.createConnection({
    socketPath: SOCKET_PATH,
    user: "root",
    password: "",
    database: "nusacare_db",
  });

  console.log("1. Checking Seeded Users in MySQL:");
  const [dbUsers] = await connection.query("SELECT id, name, email, role, status FROM users ORDER BY role, id;");
  console.table(dbUsers);
  assert(dbUsers.length >= 5, `Expected at least 5 users in database, found ${dbUsers.length}`);

  // 2. Test Login for All Roles via API (http://localhost:3000/api/auth/login)
  console.log("\n2. Testing Login for All Core Roles via API:");

  const rolesToTest = [
    { role: "admin", identifier: "admin@nusacare.id", expectedDest: "/admin", name: "Super Admin Platform" },
    { role: "officer", identifier: "officer@nusacare.id", expectedDest: "/officer", name: "Rian Hidayat (Officer)" },
    { role: "partner", identifier: "partner@nusacare.id", expectedDest: "/partner", name: "Palang Merah Indonesia Mitra" },
    { role: "user", identifier: "user@nusacare.id", expectedDest: "/app", name: "Sabrina Azzahra" },
  ];

  for (const item of rolesToTest) {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: item.identifier,
        password: "Password123!",
      }),
    });

    const data = await res.json();
    assert(res.status === 200, `Login ${item.role} returned HTTP 200`);
    assert(data.success === true, `Login ${item.role} success is true`);
    assert(data.user?.role === item.role, `User role from DB is '${item.role}' (got '${data.user?.role}')`);
    assert(data.destination === item.expectedDest, `Target destination is '${item.expectedDest}'`);
  }

  // 3. Test Login with Phone Number (Alternative identifier)
  console.log("\n3. Testing Login with Phone Number:");
  const phoneLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "081234567890", // Sabrina Azzahra's phone
      password: "Password123!",
    }),
  });
  const phoneLoginData = await phoneLoginRes.json();
  assert(phoneLoginRes.status === 200, "Login using phone number returned HTTP 200");
  assert(phoneLoginData.user?.email === "user@nusacare.id", "Authenticated correct user via phone");

  // 4. Test Login Security Controls
  console.log("\n4. Testing Login Security Controls (Wrong Password, Suspended, Nonexistent):");

  // 4a. Wrong Password
  const wrongPwdRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "admin@nusacare.id",
      password: "wrongpassword123",
    }),
  });
  assert(wrongPwdRes.status === 401, "Wrong password rejected with HTTP 401");

  // 4b. Suspended Account
  const suspendedRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "suspicious@spammer.net",
      password: "Password123!",
    }),
  });
  assert(suspendedRes.status === 403, "Suspended account rejected with HTTP 403");

  // 4c. Nonexistent Account
  const notFoundRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: "nonexistent.account@example.com",
      password: "Password123!",
    }),
  });
  assert(notFoundRes.status === 401, "Nonexistent account rejected with HTTP 401");

  // 5. Test Full Registration Flow & Database Persistence
  console.log("\n5. Testing New User Registration & Database Persistence:");

  const testEmail = `newuser.${Date.now()}@example.com`;
  const testPhone = "081987654321";
  const testPassword = "MySecurePassword2026!";
  const testName = "Budi Hartono";

  // Step 5a: Register (send-otp)
  console.log(`  -> Submitting registration for: ${testEmail}...`);
  const regRes = await fetch(`${BASE_URL}/api/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: testEmail,
      name: testName,
      phone: testPhone,
      password: testPassword,
    }),
  });
  const regData = await regRes.json();
  assert(regRes.status === 200, "Registration send-otp returned HTTP 200");
  assert(regData.success === true, "send-otp returned success: true");

  // Step 5b: Verify user record directly in MySQL database
  const [createdRows] = await connection.query(
    "SELECT id, name, email, phone, role, status, is_active, password_hash FROM users WHERE email = ?;",
    [testEmail]
  );
  assert(createdRows.length === 1, `User was persisted in MySQL 'users' table (found ${createdRows.length} row)`);
  const newUser = createdRows[0];
  assert(newUser?.name === testName, `User name matches '${testName}'`);
  assert(newUser?.phone === testPhone, `User phone matches '${testPhone}'`);
  assert(newUser?.status === "PENDING_VERIFICATION", "User status is 'PENDING_VERIFICATION' before OTP");
  assert(newUser?.is_active === 0, "User is_active is 0 before OTP");
  assert(Boolean(newUser?.password_hash), "Password was securely hashed and stored in database");

  // Step 5c: Verify OTP record in MySQL database
  const [otpRows] = await connection.query(
    "SELECT id, email, otp_code, is_consumed, expires_at FROM otp_verifications WHERE email = ? ORDER BY id DESC LIMIT 1;",
    [testEmail]
  );
  assert(otpRows.length === 1, "OTP was persisted in MySQL 'otp_verifications' table");
  const otpCode = otpRows[0]?.otp_code;
  assert(Boolean(otpCode) && otpCode.length === 6, `Valid 6-digit OTP code generated (${otpCode})`);

  // Step 5d: Attempt login before OTP verification -> Must be blocked
  console.log("  -> Verifying login is blocked while PENDING_VERIFICATION...");
  const prematureLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: testEmail,
      password: testPassword,
    }),
  });
  const prematureData = await prematureLoginRes.json();
  assert(prematureLoginRes.status === 403, "Login rejected with HTTP 403 while PENDING_VERIFICATION");
  assert(prematureData.code === "PENDING_VERIFICATION", "Error code is PENDING_VERIFICATION");

  // Step 5e: Verify OTP code via /api/auth/verify-otp
  console.log(`  -> Verifying OTP (${otpCode}) for ${testEmail}...`);
  const verifyRes = await fetch(`${BASE_URL}/api/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: testEmail,
      otp: otpCode,
    }),
  });
  const verifyData = await verifyRes.json();
  assert(verifyRes.status === 200, "verify-otp returned HTTP 200");
  assert(verifyData.success === true, "verify-otp returned success: true");

  // Step 5f: Check user status in MySQL after verification
  const [activeRows] = await connection.query(
    "SELECT id, name, email, status, is_active FROM users WHERE email = ?;",
    [testEmail]
  );
  assert(activeRows[0]?.status === "ACTIVE", "User status in MySQL transitioned to 'ACTIVE'");
  assert(activeRows[0]?.is_active === 1, "User is_active in MySQL became 1");

  // Step 5g: Login with newly registered and activated account
  console.log("  -> Logging in with newly activated account...");
  const postVerifyLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: testEmail,
      password: testPassword,
    }),
  });
  const postVerifyData = await postVerifyLoginRes.json();
  assert(postVerifyLoginRes.status === 200, "Newly registered user can log in with HTTP 200");
  assert(postVerifyData.success === true, "Login returned success: true");
  assert(postVerifyData.user?.email === testEmail, "Logged in user matches registered email");
  assert(postVerifyData.user?.role === "user", "Assigned role is 'user'");
  assert(postVerifyData.destination === "/app", "Citizen destination is '/app'");

  // 6. Test Registration Cancellation & Auto-Deletion
  console.log("\n6. Testing Registration Cancellation & Auto-Purge from Database:");
  const cancelEmail = `cancelled.${Date.now()}@example.com`;

  await fetch(`${BASE_URL}/api/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: cancelEmail,
      name: "Temporary User",
      phone: "081999888777",
      password: "TestPassword123!",
    }),
  });

  const [preCancelUser] = await connection.query("SELECT id FROM users WHERE email = ?;", [cancelEmail]);
  assert(preCancelUser.length === 1, "Temporary user created in MySQL before cancel");

  // Cancel registration
  const cancelRes = await fetch(`${BASE_URL}/api/auth/cancel-registration`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: cancelEmail,
      reason: "User cancelled during test",
    }),
  });
  const cancelData = await cancelRes.json();
  assert(cancelRes.status === 200, "cancel-registration returned HTTP 200");
  assert(cancelData.success === true, "cancel-registration returned success: true");

  const [postCancelUser] = await connection.query("SELECT id FROM users WHERE email = ?;", [cancelEmail]);
  assert(postCancelUser.length === 0, "Unverified user completely purged from MySQL 'users' table");

  const [postCancelOtp] = await connection.query("SELECT id FROM otp_verifications WHERE email = ?;", [cancelEmail]);
  assert(postCancelOtp.length === 0, "Unverified OTP completely purged from MySQL 'otp_verifications' table");

  // Cleanup test user
  await connection.query("DELETE FROM users WHERE email = ?;", [testEmail]);
  await connection.query("DELETE FROM otp_verifications WHERE email = ?;", [testEmail]);
  await connection.end();

  console.log("\n==================================================================");
  console.log(`Summary: Passed: ${passed} | Failed: ${failed}`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runAuthRoleTests().catch((err) => {
  console.error("Fatal test error:", err);
  process.exit(1);
});

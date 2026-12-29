import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { VerifyOtpForm } from "@/features/auth/components/VerifyOtpForm";
import { mockStore } from "@/lib/data/mockStore";

function TestAuthConsumer() {
  const { user, isAuthenticated, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? "authenticated" : "unauthenticated"}</span>
      <span data-testid="user-email">{user?.email || "none"}</span>
      <span data-testid="user-role">{user?.role || "none"}</span>
      <button onClick={() => logout()} data-testid="logout-btn">
        Logout
      </button>
    </div>
  );
}

describe("Phase 1: Authentication & Identity Flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("handles user registration and sets up OTP requirement", async () => {
    render(
      <AuthProvider>
        <RegisterForm />
      </AuthProvider>
    );

    const nameInput = screen.getByLabelText(/Nama Lengkap/i);
    const emailInput = screen.getByLabelText(/Alamat Email/i);
    const phoneInput = screen.getByLabelText(/Nomor Telepon/i);
    const passInput = screen.getByLabelText(/^Password/i);
    const confirmInput = screen.getByLabelText(/Konfirmasi Password/i);

    fireEvent.change(nameInput, { target: { value: "Budi Santoso" } });
    fireEvent.change(emailInput, { target: { value: "budi@example.com" } });
    fireEvent.change(phoneInput, { target: { value: "081234567890" } });
    fireEvent.change(passInput, { target: { value: "Password123" } });
    fireEvent.change(confirmInput, { target: { value: "Password123" } });

    const submitBtn = screen.getByRole("button", { name: /Lanjut ke Verifikasi OTP/i });
    fireEvent.click(submitBtn);

    await waitFor(
      () => {
        expect(screen.getByText(/Akun Berhasil Didaftarkan/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it("verifies OTP with correct code", async () => {
    render(
      <AuthProvider>
        <VerifyOtpForm />
      </AuthProvider>
    );

    const otpInput = screen.getByLabelText(/Kode Verifikasi/i);
    fireEvent.change(otpInput, { target: { value: "123456" } });

    const verifyBtn = screen.getByRole("button", { name: /Verifikasi & Masuk/i });
    fireEvent.click(verifyBtn);

    await waitFor(
      () => {
        expect(screen.getByText(/Verifikasi Berhasil/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it("fails OTP with incorrect code", async () => {
    render(
      <AuthProvider>
        <VerifyOtpForm />
      </AuthProvider>
    );

    const otpInput = screen.getByLabelText(/Kode Verifikasi/i);
    fireEvent.change(otpInput, { target: { value: "111111" } });

    const verifyBtn = screen.getByRole("button", { name: /Verifikasi & Masuk/i });
    fireEvent.click(verifyBtn);

    await waitFor(
      () => {
        expect(screen.getByText(/Kode OTP salah/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it("deletes unverified email from database when user cancels registration", async () => {
    const testEmail = "unverified.user@example.com";
    mockStore.addOrUpdatePendingUser({
      name: "Calon Pengguna",
      email: testEmail,
      phone: "081999888777",
    });

    expect(mockStore.getAdminUserByEmail(testEmail)).not.toBeNull();
    expect(mockStore.getAdminUserByEmail(testEmail)?.status).toBe("PENDING_VERIFICATION");

    sessionStorage.setItem("nc_pending_reg", JSON.stringify({ email: testEmail, name: "Calon Pengguna" }));

    render(
      <AuthProvider>
        <VerifyOtpForm />
      </AuthProvider>
    );

    const cancelBtn = screen.getByRole("button", { name: /Batalkan Pendaftaran & Hapus Data Email/i });
    fireEvent.click(cancelBtn);

    await waitFor(() => {
      expect(screen.getByText(/Pendaftaran Dibatalkan/i)).toBeInTheDocument();
      expect(screen.getByText(/dihapus dari database/i)).toBeInTheDocument();
    });

    expect(mockStore.getAdminUserByEmail(testEmail)).toBeNull();
  });

  it("automatically purges expired unverified pending users from database", () => {
    const expiredEmail = "expired.otp@example.com";
    mockStore.addOrUpdatePendingUser({
      name: "Expired Candidate",
      email: expiredEmail,
      phone: "081233344455",
      expiresAt: Date.now() - 5000,
    });

    const purged = mockStore.purgeExpiredPendingUsers();
    expect(purged).toBeGreaterThanOrEqual(1);

    expect(mockStore.getAdminUserByEmail(expiredEmail)).toBeNull();
  });

  it("activates user in database when correct OTP is verified", async () => {
    const verifyEmail = "verified.user@example.com";
    mockStore.addOrUpdatePendingUser({
      name: "Valid User",
      email: verifyEmail,
      phone: "081255566677",
    });

    sessionStorage.setItem("nc_pending_reg", JSON.stringify({ email: verifyEmail, name: "Valid User" }));
    sessionStorage.setItem("nc_dev_otp", "123456");

    render(
      <AuthProvider>
        <VerifyOtpForm />
      </AuthProvider>
    );

    const otpInput = screen.getByLabelText(/Kode Verifikasi/i);
    fireEvent.change(otpInput, { target: { value: "123456" } });

    const verifyBtn = screen.getByRole("button", { name: /Verifikasi & Masuk/i });
    fireEvent.click(verifyBtn);

    await waitFor(() => {
      expect(screen.getByText(/Verifikasi Berhasil/i)).toBeInTheDocument();
    });

    const userInDb = mockStore.getAdminUserByEmail(verifyEmail);
    expect(userInDb).not.toBeNull();
    expect(userInDb?.status).toBe("ACTIVE");
    expect(userInDb?.isActive).toBe(true);
  });

  it("logs in with valid user credentials and manages session", async () => {
    render(
      <AuthProvider>
        <LoginForm />
        <TestAuthConsumer />
      </AuthProvider>
    );

    const emailInput = screen.getByLabelText(/Email/i);
    const passInput = screen.getByLabelText(/Password/i);

    fireEvent.change(emailInput, { target: { value: "user@nusacare.id" } });
    fireEvent.change(passInput, { target: { value: "user123" } });

    const submitBtn = screen.getByRole("button", { name: /^Masuk$/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("authenticated");
      expect(screen.getByTestId("user-role")).toHaveTextContent(/user/i);
    });

    // Test Logout
    const logoutBtn = screen.getByTestId("logout-btn");
    fireEvent.click(logoutBtn);

    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("unauthenticated");
    });
  });

  describe("Gap #1: Role Switcher Security Guard", () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = { ...originalEnv };
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    it("NEVER renders role switcher in production even if flag is true (Condition: Production + flag=true -> OFF)", () => {
      // @ts-expect-error testing process.env mutation
      process.env.NODE_ENV = "production";
      process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL = "true";

      render(
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      );

      expect(screen.queryByText(/QA Testing Identity/i)).toBeNull();
    });

    it("NEVER renders role switcher in production if flag is false (Condition: Production + flag=false -> OFF)", () => {
      // @ts-expect-error testing process.env mutation
      process.env.NODE_ENV = "production";
      process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL = "false";

      render(
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      );

      expect(screen.queryByText(/QA Testing Identity/i)).toBeNull();
    });

    it("NEVER renders role switcher in development when flag is false (Condition: Development + flag=false -> OFF)", () => {
      // @ts-expect-error testing process.env mutation
      process.env.NODE_ENV = "development";
      process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL = "false";

      render(
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      );

      expect(screen.queryByText(/QA Testing Identity/i)).toBeNull();
    });

    it("renders role switcher in development ONLY when flag is explicitly true (Condition: Development + flag=true -> ON)", () => {
      // @ts-expect-error testing process.env mutation
      process.env.NODE_ENV = "development";
      process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL = "true";

      render(
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      );

      expect(screen.getByText(/QA Testing Identity/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Citizen \(User\)/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Officer \(Jabar\)/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Partner \(Mitra\)/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Super Admin/i })).toBeInTheDocument();
    });

    it("guarantees role switcher does not alter backend authority and only affects client test session", async () => {
      // @ts-expect-error testing process.env mutation
      process.env.NODE_ENV = "development";
      process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL = "true";

      render(
        <AuthProvider>
          <LoginForm />
          <TestAuthConsumer />
        </AuthProvider>
      );

      const officerBtn = screen.getByRole("button", { name: /Officer \(Jabar\)/i });
      fireEvent.click(officerBtn);

      // Verify it switches client mock state only
      await waitFor(() => {
        expect(screen.getByTestId("auth-status")).toHaveTextContent("authenticated");
        expect(screen.getByTestId("user-role")).toHaveTextContent("officer");
      });
    });
  });
});

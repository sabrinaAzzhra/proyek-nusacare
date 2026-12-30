import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";
import { Navbar } from "@/components/layout/Navbar";
import { LoginForm } from "@/features/auth/components/LoginForm";
import UserHomePage from "@/app/(user)/app/page";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/login",
}));

function CurrentAuthViewer() {
  const { role, isAuthenticated, user } = useAuth();
  return (
    <div>
      <span data-testid="test-role">{role}</span>
      <span data-testid="test-auth">{isAuthenticated ? "logged_in" : "guest"}</span>
      <span data-testid="test-user-name">{user?.name || "none"}</span>
    </div>
  );
}

describe("Dev QA Switcher & Login Flow Verification", () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockClear();
    process.env.NODE_ENV = "development";
    process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL = "true";
  });

  it("switches to User role and navigates to /app when clicking USER in Navbar Dev QA", async () => {
    render(
      <AuthProvider>
        <Navbar />
        <CurrentAuthViewer />
      </AuthProvider>
    );

    const userBtn = screen.getByRole("button", { name: /^user$/i });
    fireEvent.click(userBtn);

    await waitFor(() => {
      expect(screen.getByTestId("test-role")).toHaveTextContent("user");
      expect(screen.getByTestId("test-auth")).toHaveTextContent("logged_in");
      expect(mockPush).toHaveBeenCalledWith("/app");
    });
  });

  it("switches to Officer role and navigates to /officer when clicking OFFICER in Navbar Dev QA", async () => {
    render(
      <AuthProvider>
        <Navbar />
        <CurrentAuthViewer />
      </AuthProvider>
    );

    const officerBtn = screen.getByRole("button", { name: /^officer$/i });
    fireEvent.click(officerBtn);

    await waitFor(() => {
      expect(screen.getByTestId("test-role")).toHaveTextContent("officer");
      expect(screen.getByTestId("test-auth")).toHaveTextContent("logged_in");
      expect(mockPush).toHaveBeenCalledWith("/officer");
    });
  });

  it("switches to Partner role and navigates to /partner when clicking PARTNER in Navbar Dev QA", async () => {
    render(
      <AuthProvider>
        <Navbar />
        <CurrentAuthViewer />
      </AuthProvider>
    );

    const partnerBtn = screen.getByRole("button", { name: /^partner$/i });
    fireEvent.click(partnerBtn);

    await waitFor(() => {
      expect(screen.getByTestId("test-role")).toHaveTextContent("partner");
      expect(mockPush).toHaveBeenCalledWith("/partner");
    });
  });

  it("switches to Admin role and navigates to /admin when clicking ADMIN in Navbar Dev QA", async () => {
    render(
      <AuthProvider>
        <Navbar />
        <CurrentAuthViewer />
      </AuthProvider>
    );

    const adminBtn = screen.getByRole("button", { name: /^admin$/i });
    fireEvent.click(adminBtn);

    await waitFor(() => {
      expect(screen.getByTestId("test-role")).toHaveTextContent("admin");
      expect(mockPush).toHaveBeenCalledWith("/admin");
    });
  });

  it("switches to Guest and navigates to / when clicking GUEST in Navbar Dev QA", async () => {
    // Pre-populate with user
    localStorage.setItem("nc_role", "user");

    render(
      <AuthProvider>
        <Navbar />
        <CurrentAuthViewer />
      </AuthProvider>
    );

    const guestBtn = screen.getByRole("button", { name: /^guest$/i });
    fireEvent.click(guestBtn);

    await waitFor(() => {
      expect(screen.getByTestId("test-role")).toHaveTextContent("guest");
      expect(screen.getByTestId("test-auth")).toHaveTextContent("guest");
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });

  it("switches to Citizen (User) and navigates to /app from LoginForm QA Panel", async () => {
    render(
      <AuthProvider>
        <LoginForm />
        <CurrentAuthViewer />
      </AuthProvider>
    );

    const citizenBtn = screen.getByRole("button", { name: /Citizen \(User\)/i });
    fireEvent.click(citizenBtn);

    await waitFor(() => {
      expect(screen.getByTestId("test-role")).toHaveTextContent("user");
      expect(screen.getByTestId("test-user-name")).toHaveTextContent("Sabrina Azzahra (Warga)");
      expect(mockPush).toHaveBeenCalledWith("/app");
    });
  });

  it("renders UserHomePage cleanly without throwing any runtime errors", async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <UserHomePage />
        </AuthProvider>
      </ToastProvider>
    );

    expect(screen.getByText(/Ringkasan Aktivitas Anda/i)).toBeInTheDocument();
    expect(screen.getByText(/Status Aktivitas Terbaru/i)).toBeInTheDocument();
    expect(screen.getByText(/Informasi & Eksplorasi Publik/i)).toBeInTheDocument();
  });
});

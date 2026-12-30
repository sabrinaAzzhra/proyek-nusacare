import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  PUBLIC_NAV_ITEMS,
  USER_NAV_GROUPS,
  OFFICER_NAV_GROUPS,
  ADMIN_NAV_GROUPS,
  PARTNER_NAV_GROUPS,
} from "@/config/navigation";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { LoginForm } from "@/features/auth/components/LoginForm";
import UserHomePage from "@/app/(user)/app/page";

const mockPush = vi.fn();
const mockUsePathname = vi.fn(() => "/app");

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => mockUsePathname(),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

describe("Guest vs USER Navigation, Dashboard & Role Preservation", () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockClear();
    mockUsePathname.mockReturnValue("/app");
    window.history.replaceState({}, "", "/");
  });

  it("defines exact 5 PUBLIC_NAV_ITEMS and Guest Navbar actions (Masuk & Daftar)", () => {
    expect(PUBLIC_NAV_ITEMS.map((item) => item.title)).toEqual([
      "Home",
      "Disaster Map",
      "Campaign",
      "Relawan",
      "Forum",
    ]);

    render(
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    );

    expect(screen.getAllByRole("link", { name: "Home" })[0]).toHaveAttribute("href", "/");
    expect(screen.getAllByRole("link", { name: "Disaster Map" })[0]).toHaveAttribute("href", "/map");
    expect(screen.getAllByRole("link", { name: "Campaign" })[0]).toHaveAttribute("href", "/campaigns");
    expect(screen.getAllByRole("link", { name: "Relawan" })[0]).toHaveAttribute("href", "/volunteers");
    expect(screen.getAllByRole("link", { name: "Forum" })[0]).toHaveAttribute("href", "/forum");
    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Daftar" })).toHaveAttribute("href", "/register");
  });

  it("defines strict USER_NAV_GROUPS with DASHBOARD, AKTIVITAS SAYA, AKUN and no repeated public nav items", () => {
    expect(USER_NAV_GROUPS.map((g) => g.groupTitle)).toEqual([
      "DASHBOARD",
      "AKTIVITAS SAYA",
      "AKUN",
    ]);

    expect(USER_NAV_GROUPS[0].items.map((i) => ({ title: i.title, href: i.href }))).toEqual([
      { title: "Dashboard", href: "/app" },
    ]);

    expect(USER_NAV_GROUPS[1].items.map((i) => ({ title: i.title, href: i.href }))).toEqual([
      { title: "Laporan Saya", href: "/app/reports" },
      { title: "Donasi Saya", href: "/app/donations" },
      { title: "Relawan", href: "/app/volunteer" },
      { title: "Permohonan Bantuan", href: "/app/aid" },
      { title: "Forum Saya", href: "/app/activity?tab=forum" },
    ]);

    expect(USER_NAV_GROUPS[2].items.map((i) => ({ title: i.title, href: i.href }))).toEqual([
      { title: "Notifications", href: "/app/notifications" },
      { title: "Profile", href: "/app/profile" },
      { title: "Settings", href: "/app/settings" },
      { title: "Logout", href: "#logout" },
    ]);

    const primaryTitles = USER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
    expect(primaryTitles).not.toContain("Home");
    expect(primaryTitles).not.toContain("Disaster Map");
    expect(primaryTitles).not.toContain("Campaign");
    expect(primaryTitles).not.toContain("Explore");
  });

  it("preserves OFFICER, PARTNER, and ADMIN navigation architectures unchanged", () => {
    expect(OFFICER_NAV_GROUPS.map((g) => g.groupTitle).filter(Boolean)).toEqual([
      "REPORTING",
      "ASSISTANCE",
      "OPERATIONS",
      "COMMUNITY",
      "ANALYTICS",
    ]);
    expect(PARTNER_NAV_GROUPS.map((g) => g.groupTitle).filter(Boolean)).toEqual([
      "MY OPERATIONS",
      "ASSISTANCE",
      "FIELD",
      "MAP & ALERTS",
    ]);
    expect(ADMIN_NAV_GROUPS.map((g) => g.groupTitle).filter(Boolean)).toEqual([
      "USER & ACCESS",
      "OPERATIONS",
      "ANALYTICS",
      "GOVERNANCE",
      "SYSTEM",
    ]);
  });

  it("renders USER Sidebar with secondary Akses Publik links and handles Logout action", async () => {
    localStorage.setItem("nc_role", "user");

    render(
      <AuthProvider>
        <Sidebar />
      </AuthProvider>
    );

    expect(screen.getByText("AKTIVITAS SAYA")).toBeInTheDocument();
    expect(screen.getByText("AKUN")).toBeInTheDocument();
    expect(screen.getByText("Akses Publik")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Disaster Map" })).toHaveAttribute("href", "/map");
    expect(screen.getByRole("link", { name: "Campaign" })).toHaveAttribute("href", "/campaigns");

    const logoutBtns = screen.getAllByRole("button", { name: /^Logout$/i });
    expect(logoutBtns.length).toBeGreaterThan(0);

    fireEvent.click(logoutBtns[0]);
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });

  it("renders personalized USER Dashboard with 4 activity cards and empty states", async () => {
    localStorage.setItem("nc_role", "user");
    localStorage.setItem(
      "nc_user",
      JSON.stringify({
        id: "user-test-1",
        name: "Sabrina Azzahra",
        email: "sabrina@nusacare.id",
        role: "user",
        scopes: [{ level: "national" }],
      })
    );

    render(
      <ToastProvider>
        <AuthProvider>
          <UserHomePage />
        </AuthProvider>
      </ToastProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { level: 2, name: /Sabrina Azzahra/i })
      ).toBeInTheDocument();
    });
    expect(screen.getByText("Ringkasan Aktivitas Anda")).toBeInTheDocument();
    expect(screen.getByText("Laporan Bencana")).toBeInTheDocument();
    expect(screen.getAllByText("Donasi Saya").length).toBeGreaterThan(0);
    expect(screen.getByText("Aktivitas Forum")).toBeInTheDocument();
    expect(screen.getByText("Status Aktivitas Terbaru")).toBeInTheDocument();
    expect(screen.getByText("Informasi & Eksplorasi Publik")).toBeInTheDocument();
  });

  it("shows clear login prompt banner when Guest is redirected with ?reason=forum_interaction or report_required", async () => {
    window.history.replaceState({}, "", "/login?reason=forum_interaction&next=/forum/post-1");

    render(
      <AuthProvider>
        <LoginForm />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Silakan masuk terlebih dahulu untuk membuat diskusi, berkomentar, atau melaporkan konten forum/i)
      ).toBeInTheDocument();
    });
  });
});

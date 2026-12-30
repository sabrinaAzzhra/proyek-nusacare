import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MobileShell } from "@/components/layout/MobileShell";
import { DisasterMarker } from "@/components/maps/DisasterMarker";
import { MapContainer } from "@/components/maps/MapContainer";
import {
  PUBLIC_NAV_ITEMS,
  USER_BOTTOM_NAV_ITEMS,
  OFFICER_NAV_GROUPS,
  PARTNER_NAV_GROUPS,
  ADMIN_NAV_GROUPS,
} from "@/config/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { AuthProvider } from "@/lib/auth/AuthContext";

// Mock next/navigation router
const mockPush = vi.fn();
const mockBack = vi.fn();
const mockUsePathname = vi.fn(() => "/app/incidents");

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: mockBack,
    prefetch: vi.fn(),
  }),
  usePathname: () => mockUsePathname(),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

describe("Phase 6: Navigation, Back Fallback, & Map Polish", () => {
  // 1. Navigation Architecture Lock
  describe("Navigation Architecture & Groupings", () => {
    it("locks public, officer, partner, and super admin navigation items according to the blueprint", () => {
      // Public / Guest
      expect(PUBLIC_NAV_ITEMS.map((i) => i.title)).toContain("Home");
      expect(PUBLIC_NAV_ITEMS.map((i) => i.title)).toContain("Disaster Map");

      // User Bottom Nav (5 items)
      expect(USER_BOTTOM_NAV_ITEMS.map((i) => i.title)).toEqual([
        "Home",
        "Explore",
        "Activity",
        "Notifications",
        "Profile",
      ]);

      // Officer
      const officerTitles = OFFICER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(officerTitles).toContain("Dashboard");
      expect(officerTitles).toContain("Reports");
      expect(officerTitles).toContain("Incidents");
      expect(officerTitles).toContain("Disaster Map");

      // Partner
      const partnerTitles = PARTNER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(partnerTitles).toContain("Dashboard");
      expect(partnerTitles).toContain("Assigned Incidents");
      expect(partnerTitles).toContain("Verification");
      expect(partnerTitles).toContain("Disaster Map");

      // Super Admin
      const adminTitles = ADMIN_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(adminTitles).toContain("Dashboard");
      expect(adminTitles).toContain("Users");
      expect(adminTitles).toContain("NusaCare Officers");
      expect(adminTitles).toContain("Partners");
      expect(adminTitles).toContain("Audit Log");
    });
  });

  // 2. MobileShell Safe Back Navigation
  describe("MobileShell Safe Back Navigation", () => {
    it("falls back to fallbackHref when window history is insufficient", () => {
      // History length <= 2 triggers safe fallback route
      Object.defineProperty(window, "history", {
        writable: true,
        value: { length: 1, back: mockBack },
      });

      render(
        <MobileShell title="Detail Laporan" showBack={true} fallbackHref="/app/reports">
          <p>Isi Laporan</p>
        </MobileShell>
      );

      const backBtn = screen.getByLabelText("Kembali");
      fireEvent.click(backBtn);

      expect(mockPush).toHaveBeenCalledWith("/app/reports");
    });

    it("auto-determines contextual parent fallback when fallbackHref is omitted", () => {
      Object.defineProperty(window, "history", {
        writable: true,
        value: { length: 1, back: mockBack },
      });

      render(
        <MobileShell title="Detail Insiden" showBack={true}>
          <p>Isi Insiden</p>
        </MobileShell>
      );

      const backBtn = screen.getByLabelText("Kembali");
      fireEvent.click(backBtn);

      // Current pathname is mocked as "/app/incidents", so fallback defaults to "/app/incidents"
      expect(mockPush).toHaveBeenCalledWith("/app/incidents");
    });
  });

  // 3. DisasterMarker States & Selection
  describe("DisasterMarker Component Polish", () => {
    it("renders marker with pulse aura and reacts to selection scale and halo", () => {
      const handleClick = vi.fn();
      const { rerender } = render(
        <DisasterMarker
          id="marker-1"
          type="banjir"
          title="Banjir Bandang"
          status="critical"
          isSelected={false}
          onClick={handleClick}
        />
      );

      const marker = screen.getByRole("button", { name: /Marker bencana: Banjir Bandang/i });
      expect(marker).toBeInTheDocument();
      expect(marker.getAttribute("data-scale")).toBe("1.0");

      fireEvent.click(marker);
      expect(handleClick).toHaveBeenCalledTimes(1);

      // Rerender as selected
      rerender(
        <DisasterMarker
          id="marker-1"
          type="banjir"
          title="Banjir Bandang"
          status="critical"
          isSelected={true}
          onClick={handleClick}
        />
      );

      // Selected marker scale class: must be scale-[1.15] (within locked 1.12–1.18x range)
      expect(marker.className).toContain("scale-[1.15]");
      expect(marker.className).not.toContain("scale-125");
      expect(marker.getAttribute("data-scale")).toBe("1.15");

      const scaleVal = parseFloat(marker.getAttribute("data-scale") || "0");
      expect(scaleVal).toBeGreaterThanOrEqual(1.12);
      expect(scaleVal).toBeLessThanOrEqual(1.18);
    });
  });

  // 4. Map Alternative List View Toggle (Accessibility Fallback)
  describe("MapContainer List View Toggle", () => {
    it("toggles between visual canvas and accessible incident list fallback", () => {
      render(<MapContainer />);

      // Find list view toggle button
      const toggleBtn = screen.getByLabelText("Tampilkan mode daftar alternatif");
      expect(toggleBtn).toBeInTheDocument();

      fireEvent.click(toggleBtn);

      // Mode changed to list view
      expect(screen.getByText("Mode Aksesibilitas")).toBeInTheDocument();
      expect(screen.getByText(/Daftar Insiden Terverifikasi/i)).toBeInTheDocument();

      // Toggle back to map
      const mapBtn = screen.getByLabelText("Tampilkan mode peta interaktif");
      fireEvent.click(mapBtn);
      expect(screen.queryByText("Mode Aksesibilitas")).not.toBeInTheDocument();
    });
  });

  // 5. Sidebar Active Item State Precision
  describe("Sidebar Active Item State Precision", () => {
    it("highlights only Laporan Saya and NOT Dashboard when path is /app/reports", () => {
      mockUsePathname.mockReturnValue("/app/reports");
      render(
        <AuthProvider>
          <Sidebar />
        </AuthProvider>
      );

      const dashboardLinks = screen.getAllByRole("link", { name: /^Dashboard$/i });
      const reportLinks = screen.getAllByRole("link", { name: /Laporan Saya/i });

      // Dashboard link MUST NOT have the active gradient class
      expect(dashboardLinks[0].className).not.toContain("bg-nc-gradient");
      // Laporan Saya link MUST have the active gradient class
      expect(reportLinks[0].className).toContain("bg-nc-gradient");
    });
  });
});

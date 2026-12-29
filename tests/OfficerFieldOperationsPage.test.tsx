import { describe, it, expect, beforeEach, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import OfficerFieldOperationsPage from "@/app/(officer)/officer/field-operations/page";
import { mockStore } from "@/lib/data/mockStore";
import { AuthProvider } from "@/lib/auth/AuthContext";

// Mock next/navigation
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/officer/field-operations",
}));

describe("Officer Field Operations Page", () => {
  beforeEach(() => {
    localStorage.clear();
    mockStore.reset();
    pushMock.mockClear();
  });

  const renderOfficerPage = (role: "officer" | "user" = "officer") => {
    localStorage.setItem("nc_role", role);
    if (role === "officer") {
      localStorage.setItem(
        "nc_user",
        JSON.stringify({
          id: "off-demo",
          name: "Demo Officer",
          email: "officer@nusacare.id",
          role: "officer",
          permissions: ["field_task.manage", "field.update", "field.verify"],
          scopes: [{ type: "national", name: "Nasional" }],
          isActive: true,
        })
      );
    } else {
      localStorage.setItem(
        "nc_user",
        JSON.stringify({
          id: "user-1",
          name: "Warga Biasa",
          email: "user@nusacare.id",
          role: "user",
          permissions: ["report.create"],
          scopes: [{ type: "national", name: "Nasional" }],
          isActive: true,
        })
      );
    }

    return render(
      <AuthProvider>
        <OfficerFieldOperationsPage />
      </AuthProvider>
    );
  };

  it("renders page header, stat cards, and initial field tasks for authorized officer", async () => {
    renderOfficerPage("officer");

    expect(
      await screen.findByText(/Operasi & Tugas Lapangan \(Field Operations\)/i)
    ).toBeInTheDocument();

    expect(screen.getByText(/Total Tugas/i)).toBeInTheDocument();
    expect(screen.getByText(/Perlu Ditinjau/i)).toBeInTheDocument();
    expect(screen.getByText(/Buat Penugasan Baru/i)).toBeInTheDocument();

    // Verify initial mock store field tasks appear
    expect(await screen.findByText(/FT-2026-001/i)).toBeInTheDocument();
    expect(screen.getByText(/FT-2026-002/i)).toBeInTheDocument();
  });

  it("allows officer to open create task modal", async () => {
    renderOfficerPage("officer");

    const createBtn = await screen.findByText(/Buat Penugasan Baru/i);
    fireEvent.click(createBtn);

    expect(await screen.findByText(/Buat Penugasan Lapangan Baru/i)).toBeInTheDocument();
  });

  it("displays permission denied for non-officer user", async () => {
    renderOfficerPage("user");

    expect(
      await screen.findByText(/Akses Terbatas: Operasi Lapangan/i)
    ).toBeInTheDocument();
  });

  it("allows officer to view task details modal", async () => {
    renderOfficerPage("officer");

    // Click on detail button of first task
    const detailButtons = await screen.findAllByTitle(/Lihat rincian lengkap tugas/i);
    expect(detailButtons.length).toBeGreaterThan(0);
    fireEvent.click(detailButtons[0]);

    expect(await screen.findByText(/Detail Tugas Lapangan/i)).toBeInTheDocument();
  });

  it("allows officer to open review modal for submitted task", async () => {
    renderOfficerPage("officer");

    // FT-2026-002 is SUBMITTED, so it has "Tinjau Bukti" button
    const reviewButtons = await screen.findAllByText(/Tinjau Bukti/i);
    expect(reviewButtons.length).toBeGreaterThan(0);
    fireEvent.click(reviewButtons[0]);

    expect(await screen.findByText(/Tinjau & Validasi Temuan Lapangan/i)).toBeInTheDocument();
    expect(screen.getByText(/Keputusan Tinjauan Komando/i)).toBeInTheDocument();
  });

  it("renders full field findings text without truncation", async () => {
    renderOfficerPage("officer");

    // Verify the full findings text is rendered in the DOM
    expect(
      await screen.findByText(/200 paket telah diserahkan langsung kepada koordinator posko pengungsian Bapak Dedi/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/IGD mengalami retak struktural ringan, layanan dialihkan ke tenda darurat BPBD/i)
    ).toBeInTheDocument();
  });
});

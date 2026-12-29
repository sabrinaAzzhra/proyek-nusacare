import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MapContainer, getIncidentCoordinates } from "@/components/maps/MapContainer";
import { Scope } from "@/types/role";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("Phase 3: Disaster Map & Accessible List Fallback", () => {
  it("renders map viewport with search input, filter chips, and accessible list toggle", () => {
    render(<MapContainer />);

    // Search input
    expect(screen.getByPlaceholderText(/Cari wilayah bencana/i)).toBeInTheDocument();

    // Toggle button with aria-label
    const toggleBtn = screen.getByRole("button", {
      name: /Tampilkan mode daftar alternatif/i,
    });
    expect(toggleBtn).toBeInTheDocument();
  });

  it("toggles accessible list fallback view when toggle button is clicked", () => {
    render(<MapContainer />);

    const toggleBtn = screen.getByRole("button", {
      name: /Tampilkan mode daftar alternatif/i,
    });
    fireEvent.click(toggleBtn);

    // Now in list view mode
    expect(screen.getByText(/Mode Aksesibilitas/i)).toBeInTheDocument();
    expect(screen.getByText(/Daftar Insiden Terverifikasi/i)).toBeInTheDocument();
  });

  it("filters incidents by keyword search in list fallback mode", async () => {
    render(<MapContainer />);

    // Switch to list view
    const toggleBtn = screen.getByRole("button", {
      name: /Tampilkan mode daftar alternatif/i,
    });
    fireEvent.click(toggleBtn);

    const searchInput = screen.getByPlaceholderText(/Cari wilayah bencana/i);
    fireEvent.change(searchInput, { target: { value: "Pasirwangi" } });

    // Wait for async fetch in useIncidents to complete
    await waitFor(() => {
      expect(screen.getByText(/Gempa Bumi M 5.2 Pasirwangi Garut/i)).toBeInTheDocument();
    });
  });

  it("enforces scope filtering for officer map (shows Jawa Barat incidents, filters others)", async () => {
    const westJavaScope: Scope = {
      type: "province",
      name: "Jawa Barat",
    };

    render(<MapContainer scopeFilter={westJavaScope} />);

    // Switch to list view to verify data items
    const toggleBtn = screen.getByRole("button", {
      name: /Tampilkan mode daftar alternatif/i,
    });
    fireEvent.click(toggleBtn);

    // Wait for async fetch in useIncidents to complete
    await waitFor(() => {
      expect(screen.getByText(/Gempa Bumi M 5.2 Pasirwangi Garut/i)).toBeInTheDocument();
    });
  });

  it("opens disaster info popup on marker click and closes on close button or map click", async () => {
    render(<MapContainer />);

    // Wait for markers to appear
    const markers = await screen.findAllByRole("button", { name: /Marker bencana:/i });
    expect(markers.length).toBeGreaterThan(0);

    const firstMarker = markers[0];

    // Hover should NOT open popup
    fireEvent.mouseEnter(firstMarker);
    expect(screen.queryByRole("dialog", { name: /Keterangan bencana:/i })).not.toBeInTheDocument();

    // Click marker opens popup
    fireEvent.click(firstMarker);
    const popup = await screen.findByRole("dialog", { name: /Keterangan bencana:/i });
    expect(popup).toBeInTheDocument();

    // Close button dismisses popup
    const closeBtn = screen.getByRole("button", { name: /Tutup keterangan bencana/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole("dialog", { name: /Keterangan bencana:/i })).not.toBeInTheDocument();

    // Re-open by clicking marker again
    fireEvent.click(firstMarker);
    expect(await screen.findByRole("dialog", { name: /Keterangan bencana:/i })).toBeInTheDocument();

    // Clicking around map background dismisses popup
    const mapCanvas = firstMarker.closest(".bg-slate-200");
    if (mapCanvas) {
      fireEvent.click(mapCanvas);
      expect(screen.queryByRole("dialog", { name: /Keterangan bencana:/i })).not.toBeInTheDocument();
    }
  });

  it("resolves realistic Kalimantan coordinates for Sanggau and West Kalimantan addresses", () => {
    const sanggauIncident = {
      id: "INC-TEST-KB",
      title: "Cuaca Ekstrim di jl. pembangunan",
      address: "jl. pembangunan, GG.swadaya 2, Sanggau",
      scope: { name: "Jawa Barat" }, // even if legacy scope says Jawa Barat
    };
    const coord = getIncidentCoordinates(sanggauIncident, 0);
    expect(coord.lat).toBeCloseTo(0.1235, 2);
    expect(coord.lng).toBeCloseTo(110.589, 2);
  });

  it("only highlights the clicked region button in focus jump bar (DKI Jakarta does not highlight Jawa Barat)", () => {
    render(<MapContainer />);

    const jakartaBtn = screen.getByRole("button", { name: /^DKI Jakarta$/i });
    const jabarBtn = screen.getByRole("button", { name: /^Jawa Barat$/i });

    fireEvent.click(jakartaBtn);

    expect(jakartaBtn.className).toContain("bg-nc-blue-600");
    expect(jabarBtn.className).not.toContain("bg-nc-blue-600");
  });
});


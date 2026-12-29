import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { calculateDisasterRisk } from "@/lib/risk/disasterRisk";
import { MapContainer } from "@/components/maps/MapContainer";
import { IncidentMapSheet } from "@/components/maps/IncidentMapSheet";
import { Incident } from "@/types/incident";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("Phase 15: Disaster Risk Assessment (Penilaian Tingkat Risiko Bencana)", () => {
  const sampleIncidentCritical: Incident = {
    id: "INC-TEST-1",
    title: "Gempa Bumi M 6.5 Sesar Lembang",
    disasterType: "Gempa Bumi",
    priority: "Critical",
    status: "Aktif",
    address: "Lembang, Bandung Barat",
    description: "Gempa dangkal merusak puluhan bangunan dan jembatan.",
    casualties: 12,
    injured: 45,
    displaced: 350,
    scope: { type: "regency", name: "Bandung Barat" },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const sampleIncidentModerate: Incident = {
    id: "INC-TEST-2",
    title: "Banjir Genangan Bojongsoang",
    disasterType: "Banjir",
    priority: "Moderate",
    status: "Aktif",
    address: "Bojongsoang, Kabupaten Bandung",
    description: "Genangan air setinggi 40cm di jalan raya.",
    casualties: 0,
    injured: 0,
    displaced: 15,
    scope: { type: "regency", name: "Bandung" },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const sampleIncidentLow: Incident = {
    id: "INC-TEST-3",
    title: "Pohon Tumbang Terpaan Angin",
    disasterType: "Cuaca Ekstrim",
    priority: "Low",
    status: "Terkendali",
    address: "Dago, Kota Bandung",
    description: "Pohon tumbang menutup sebagian jalur trotoar.",
    casualties: 0,
    injured: 0,
    displaced: 0,
    scope: { type: "city", name: "Bandung" },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  describe("1. Risk Assessment Mathematical & Domain Logic", () => {
    it("classifies severe earthquakes with critical priority as HIGH risk", () => {
      const assessment = calculateDisasterRisk(sampleIncidentCritical);
      expect(assessment.level).toBe("HIGH");
      expect(assessment.levelLabel).toBe("Tinggi");
      expect(assessment.score).toBeGreaterThanOrEqual(70);
      expect(assessment.hazardIndex).toBeGreaterThanOrEqual(4);
      expect(assessment.recommendation).toContain("Evakuasi segera");
    });

    it("evaluates moderate flooding with proper vulnerability and capacity indices", () => {
      const assessment = calculateDisasterRisk(sampleIncidentModerate);
      expect(["MEDIUM", "LOW"]).toContain(assessment.level);
      expect(assessment.hazardIndex).toBeGreaterThanOrEqual(1);
      expect(assessment.vulnerabilityIndex).toBeGreaterThanOrEqual(1);
      expect(assessment.capacityIndex).toBeGreaterThanOrEqual(1);
    });

    it("evaluates minor weather incident as LOW risk with monitoring recommendation", () => {
      const assessment = calculateDisasterRisk(sampleIncidentLow);
      expect(assessment.level).toBe("LOW");
      expect(assessment.levelLabel).toBe("Rendah");
      expect(assessment.score).toBeLessThanOrEqual(45);
      expect(assessment.recommendation).toContain("Pemantauan rutin");
    });
  });

  describe("2. MapContainer Interactive Risk Panel & Filters", () => {
    it("renders the 'Tingkat Risiko' button on map layer bar", () => {
      render(<MapContainer />);
      const riskToggleBtn = screen.getByRole("button", {
        name: /Penilaian Tingkat Risiko Bencana/i,
      });
      expect(riskToggleBtn).toBeInTheDocument();
      expect(riskToggleBtn).toHaveTextContent("Tingkat Risiko");
    });

    it("toggles the floating BNPB/InaRISK disaster risk panel on click", () => {
      render(<MapContainer />);
      const riskToggleBtn = screen.getByRole("button", {
        name: /Penilaian Tingkat Risiko Bencana/i,
      });

      // Initially closed
      expect(screen.queryByText("Penilaian Risiko Bencana")).not.toBeInTheDocument();

      // Open panel
      fireEvent.click(riskToggleBtn);
      expect(screen.getByText("Penilaian Risiko Bencana")).toBeInTheDocument();
      expect(screen.getByText("Standar BNPB & InaRISK")).toBeInTheDocument();
      expect(screen.getByText(/Risiko = \(Bahaya × Kerentanan\) \/ Kapasitas/i)).toBeInTheDocument();

      // Filter options within panel
      expect(screen.getByRole("button", { name: "Filter Risiko Tinggi" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Filter Risiko Sedang" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Filter Risiko Rendah" })).toBeInTheDocument();

      // Close panel via close button
      const closeBtn = screen.getByLabelText("Tutup panel risiko");
      fireEvent.click(closeBtn);
      expect(screen.queryByText("Penilaian Risiko Bencana")).not.toBeInTheDocument();
    });

    it("filters incidents on the map when a specific risk level is selected", async () => {
      render(<MapContainer />);
      const riskToggleBtn = screen.getByRole("button", {
        name: /Penilaian Tingkat Risiko Bencana/i,
      });
      fireEvent.click(riskToggleBtn);

      const highRiskFilter = screen.getByRole("button", { name: "Filter Risiko Tinggi" });
      fireEvent.click(highRiskFilter);

      // Risk toggle button reflects active filter badge
      expect(riskToggleBtn).toHaveTextContent("HIGH");
    });
  });

  describe("3. Map Markers & Popup Dialog Risk Display", () => {
    it("displays risk pill on individual markers and risk breakdown in popup dialog", async () => {
      render(<MapContainer />);

      // Find markers
      const markers = await screen.findAllByRole("button", { name: /Marker bencana:/i });
      expect(markers.length).toBeGreaterThan(0);

      const firstMarker = markers[0];
      // Verify risk label exists inside marker
      expect(firstMarker.textContent).toMatch(/Tinggi|Sedang|Rendah/i);

      // Open popup
      fireEvent.click(firstMarker);
      const popup = await screen.findByRole("dialog", { name: /Keterangan bencana:/i });
      expect(popup).toBeInTheDocument();

      // Popup contains risk level breakdown
      expect(popup.textContent).toMatch(/Tingkat Risiko:/i);
      expect(popup.textContent).toMatch(/Skor/i);
      expect(popup.textContent).toMatch(/Bahaya/i);
      expect(popup.textContent).toMatch(/Kerentanan/i);
      expect(popup.textContent).toMatch(/Kapasitas/i);
    });
  });

  describe("4. IncidentMapSheet Detailed Risk Section", () => {
    it("renders full risk assessment card with parameters and recommendations in sheet", () => {
      const riskAssessment = calculateDisasterRisk(sampleIncidentCritical);
      render(
        <IncidentMapSheet
          isOpen={true}
          onClose={vi.fn()}
          onViewDetail={vi.fn()}
          incident={{
            id: sampleIncidentCritical.id,
            title: sampleIncidentCritical.title,
            location: sampleIncidentCritical.address || "",
            timestamp: "Baru saja",
            status: "critical",
            statusLabel: "Tanggap Kritis",
            summary: sampleIncidentCritical.description || "",
            hasDonation: true,
            hasVolunteer: true,
            riskAssessment,
          }}
        />
      );

      expect(screen.getByText("Penilaian Tingkat Risiko Bencana")).toBeInTheDocument();
      expect(screen.getByText("Standar BNPB / InaRISK")).toBeInTheDocument();
      expect(screen.getByText(/Tingkat Tinggi/i)).toBeInTheDocument();
      expect(screen.getByText("Rekomendasi Tindakan & Mitigasi:")).toBeInTheDocument();
      expect(screen.getByText(riskAssessment.recommendation)).toBeInTheDocument();
    });
  });
});

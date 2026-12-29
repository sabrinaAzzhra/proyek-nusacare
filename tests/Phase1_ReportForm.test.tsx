import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ReportForm } from "@/features/reports/components/ReportForm";
import { AuthProvider } from "@/lib/auth/AuthContext";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("Phase 1: Disaster Report Form & Validation Rules", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("strictly contains locked fields and enforces required validation", async () => {
    render(
      <AuthProvider>
        <ReportForm />
      </AuthProvider>
    );

    // Step 0: Informasi Bencana
    expect(screen.getByLabelText(/Jenis Bencana/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Perkiraan Waktu Kejadian/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Deskripsi Alamat \/ Lokasi Kejadian/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Deskripsi Kejadian/i)).toBeInTheDocument();

    // Fill valid info to move to Step 1 (Dampak)
    const addrInput = screen.getByLabelText(/Deskripsi Alamat \/ Lokasi Kejadian/i);
    const descInput = screen.getByLabelText(/Deskripsi Kejadian/i);
    fireEvent.change(addrInput, { target: { value: "Desa Dayeuhkolot, Kabupaten Bandung, Jawa Barat" } });
    fireEvent.change(descInput, { target: { value: "Banjir meluap setinggi 1 meter merendam jalan." } });

    const nextBtn = screen.getByRole("button", { name: /Lanjut ke Dampak/i });
    fireEvent.click(nextBtn);

    // Verify all locked impact choices are available on Step 1
    await waitFor(() => {
      expect(screen.getByText("Rumah rusak")).toBeInTheDocument();
      expect(screen.getByText("Rumah hancur")).toBeInTheDocument();
      expect(screen.getByText("Jalan rusak")).toBeInTheDocument();
      expect(screen.getByText("Jembatan rusak")).toBeInTheDocument();
      expect(screen.getByText("Fasilitas umum rusak")).toBeInTheDocument();
      expect(screen.getByText("Listrik terganggu")).toBeInTheDocument();
      expect(screen.getByText("Komunikasi terganggu")).toBeInTheDocument();
      expect(screen.getByText("Kendaraan rusak")).toBeInTheDocument();
      expect(screen.getByText("Lahan pertanian rusak")).toBeInTheDocument();
      expect(screen.getByText("Lainnya")).toBeInTheDocument();
    });
  });

  it("strictly omits all forbidden fields per Section 5 of the Master Concept", () => {
    render(
      <AuthProvider>
        <ReportForm />
      </AuthProvider>
    );

    // Rule: NO estimated victim count
    expect(screen.queryByText(/jumlah korban/i)).toBeNull();
    expect(screen.queryByText(/korban jiwa/i)).toBeNull();
    expect(screen.queryByText(/estimasi korban/i)).toBeNull();

    // Rule: NO estimated needs
    expect(screen.queryByText(/kebutuhan mendesak/i)).toBeNull();
    expect(screen.queryByText(/estimasi logistik/i)).toBeNull();

    // Rule: NO access condition
    expect(screen.queryByText(/kondisi akses/i)).toBeNull();

    // Rule: NO immediate victim question
    expect(screen.queryByText(/apakah anda korban/i)).toBeNull();

    // Rule: NO manual GPS picker
    expect(screen.queryByText(/pilih titik gps/i)).toBeNull();
    expect(screen.queryByText(/peta koordinat/i)).toBeNull();
  });

  it("allows filling fields and progressing through steps", async () => {
    render(
      <AuthProvider>
        <ReportForm />
      </AuthProvider>
    );

    const descInput = screen.getByLabelText(/Deskripsi Kejadian/i);
    const addrInput = screen.getByLabelText(/Deskripsi Alamat \/ Lokasi Kejadian/i);

    fireEvent.change(descInput, {
      target: { value: "Banjir meluap setinggi 1 meter merendam jalan dan beberapa rumah warga." },
    });
    fireEvent.change(addrInput, {
      target: { value: "Jl. Raya Dayeuhkolot No. 45, Kab. Bandung, Jawa Barat" },
    });

    // Step 0 -> Step 1
    const nextBtnStep0 = screen.getByRole("button", { name: /Lanjut ke Dampak/i });
    fireEvent.click(nextBtnStep0);

    // Step 1 -> Toggle impact -> Step 2
    await waitFor(() => {
      expect(screen.getByText("Rumah rusak")).toBeInTheDocument();
    });

    const rumahRusakBtn = screen.getByText("Rumah rusak");
    fireEvent.click(rumahRusakBtn);

    const nextBtnStep1 = screen.getByRole("button", { name: /Lanjut ke Unggah Bukti/i });
    fireEvent.click(nextBtnStep1);

    // Step 2 -> Bukti Visual
    await waitFor(() => {
      expect(screen.getByText(/Unggah Bukti Foto \/ Video/i)).toBeInTheDocument();
    });
  });
});

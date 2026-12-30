import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { CampaignDetailView } from "@/features/donations/components/CampaignDetailView";
import { mockStore } from "@/lib/data/mockStore";
import { USER_NAV_GROUPS } from "@/config/navigation";
import { DonationCampaign } from "@/types/donations";

describe("Donation Information & Transparency Revision", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  it("clamps progress bar at 100% when collectedAmount exceeds targetAmount while preserving actual numbers", () => {
    const overfundedCampaign: DonationCampaign = {
      id: "CAMP-TEST-OVER",
      incidentId: "INC-2026-001",
      incidentTitle: "Banjir Dayeuhkolot",
      disasterType: "Banjir",
      location: "Dayeuhkolot, Kab. Bandung",
      title: "Kampanye Melampaui Target",
      description: "Bantuan tanggap darurat melampaui target awal.",
      targetAmount: 50000000,
      collectedAmount: 75000000,
      donorCount: 250,
      purpose: "Logistik darurat & dapur umum",
      beneficiaryDescription: "300 KK terdampak",
      startDate: "2026-10-01T00:00:00.000Z",
      endDate: "2026-10-30T00:00:00.000Z",
      status: "ACTIVE",
      createdBy: { id: "off-01", name: "Budi Santoso", role: "officer" },
      createdAt: "2026-10-01T00:00:00.000Z",
      updatedAt: "2026-10-01T00:00:00.000Z",
    };

    render(<DonationCampaignCard campaign={overfundedCampaign} />);

    const progressbar = screen.getByRole("progressbar");
    expect(progressbar).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText(/100% tercapai \(Target Terlampaui\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Rp 75\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Rp 50\.000\.000/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lihat Detail Kampanye/i })).toHaveAttribute(
      "href",
      "/app/donations/CAMP-TEST-OVER"
    );
    expect(screen.queryByRole("button", { name: /Donasi Sekarang/i })).not.toBeInTheDocument();
  });

  it("shows explicit empty state when fund usage report is not yet available (no fabricated numbers)", () => {
    const campaign = mockStore.getDonationCampaignById("CAMP-DON-002")!;
    const summary = mockStore.getFundSummary("CAMP-DON-002");

    render(
      <CampaignDetailView
        campaign={campaign}
        fundSummary={summary}
        allocations={summary.allocations}
        usages={summary.usages}
        backHref="/app/donations"
      />
    );

    expect(screen.getByText(campaign.title)).toBeInTheDocument();
    expect(screen.getByText(/Laporan penggunaan dana belum tersedia/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Bukti dokumentasi penyaluran bantuan belum tersedia untuk kampanye ini/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Donasi Sekarang/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Pilih Nominal/i)).not.toBeInTheDocument();
  });

  it("configures personal 'Donasi Saya' and public campaign routes properly in User navigation", () => {
    const allNavLinks = USER_NAV_GROUPS.flatMap((g) => g.items);
    expect(allNavLinks.some((item) => item.title === "Donasi Saya")).toBe(true);
    expect(allNavLinks.some((item) => item.href === "/app/donations")).toBe(true);
    expect(allNavLinks.some((item) => item.title === "Logout")).toBe(true);
  });

  it("enforces verified reference and audit trail when recording fund receipt updates", () => {
    expect(() =>
      mockStore.recordVerifiedFundReceipt(
        {
          campaignId: "CAMP-DON-002",
          sourceName: "",
          referenceNumber: "",
          amount: 5000000,
          donorCountIncrement: 5,
        },
        { id: "off-01", name: "Budi Santoso", role: "officer" }
      )
    ).toThrow(/wajib diisi/i);

    const before = mockStore.getDonationCampaignById("CAMP-DON-002")!;
    const updated = mockStore.recordVerifiedFundReceipt(
      {
        campaignId: "CAMP-DON-002",
        sourceName: "Rekap Resmi BPBD Cianjur",
        referenceNumber: "BA-2026-099",
        amount: 5000000,
        donorCountIncrement: 4,
      },
      { id: "off-01", name: "Budi Santoso", role: "officer" }
    );

    expect(updated.collectedAmount).toBe(before.collectedAmount + 5000000);
    expect(updated.donorCount).toBe(before.donorCount + 4);
    expect(updated.fundProgressSource).toContain("BA-2026-099");
  });
});

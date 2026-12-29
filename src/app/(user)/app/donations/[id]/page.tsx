"use client";

import React, { use } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  useDonationCampaignDetail,
  useFundManagement,
} from "@/features/donations/hooks/useDonations";
import { CampaignDetailView } from "@/features/donations/components/CampaignDetailView";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function UserDonationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { campaign, isLoading, error } = useDonationCampaignDetail(id);
  const {
    summary,
    allocations,
    usages,
    isLoading: isFundsLoading,
  } = useFundManagement(campaign ? id : "");

  if (isLoading || (campaign && isFundsLoading)) {
    return (
      <MobileShell title="Detail Kampanye Donasi">
        <div className="space-y-4">
          <div className="h-64 rounded-[20px] bg-nc-navy/5 animate-pulse" />
          <div className="h-44 rounded-[20px] bg-nc-navy/5 animate-pulse" />
        </div>
      </MobileShell>
    );
  }

  if (error || !campaign) {
    return (
      <MobileShell title="Detail Kampanye Donasi">
        <Card className="p-8 text-center rounded-[20px] border border-nc-border space-y-3">
          <AlertCircle className="mx-auto h-10 w-10 text-nc-danger" />
          <h2 className="text-sm font-extrabold text-nc-navy">
            Kampanye Donasi Tidak Ditemukan
          </h2>
          <p className="text-xs text-nc-gray max-w-md mx-auto">
            {error ||
              "Informasi kampanye tidak tersedia atau tautan tidak lagi aktif."}
          </p>
          <div className="pt-2">
            <Link href="/app/donations">
              <Button size="sm" variant="primary">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Kembali ke Daftar Kampanye
              </Button>
            </Link>
          </div>
        </Card>
      </MobileShell>
    );
  }

  return (
    <MobileShell title="Detail Kampanye & Transparansi">
      <CampaignDetailView
        campaign={campaign}
        fundSummary={summary}
        allocations={allocations}
        usages={usages}
        backHref="/app/donations"
        backLabel="Kembali ke Informasi Donasi"
        incidentHref={`/app/incidents/${campaign.incidentId}`}
      />
    </MobileShell>
  );
}

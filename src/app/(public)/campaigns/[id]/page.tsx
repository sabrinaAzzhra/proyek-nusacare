"use client";

import React, { use } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  useDonationCampaignDetail,
  useFundManagement,
} from "@/features/donations/hooks/useDonations";
import { CampaignDetailView } from "@/features/donations/components/CampaignDetailView";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function PublicCampaignDetailPage({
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
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <div className="h-64 rounded-[20px] bg-nc-navy/5 animate-pulse" />
        <div className="h-44 rounded-[20px] bg-nc-navy/5 animate-pulse" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <Card className="p-8 text-center rounded-[20px] border border-nc-border space-y-3">
          <AlertCircle className="mx-auto h-10 w-10 text-nc-danger" />
          <h1 className="text-base font-extrabold text-nc-navy">
            Kampanye Donasi Tidak Ditemukan
          </h1>
          <p className="text-xs text-nc-gray max-w-md mx-auto">
            {error || "Data kampanye tidak tersedia atau telah dihapus."}
          </p>
          <div className="pt-2">
            <Link href="/campaigns">
              <Button size="sm" variant="primary">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Kembali ke Daftar Kampanye
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <CampaignDetailView
        campaign={campaign}
        fundSummary={summary}
        allocations={allocations}
        usages={usages}
        backHref="/campaigns"
        backLabel="Kembali ke Daftar Kampanye Publik"
      />
    </div>
  );
}

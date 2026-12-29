"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { volunteersRepository } from "@/features/volunteers/repositories";
import { VolunteerActivityDetailView } from "@/features/volunteers/components/VolunteerActivityDetailView";
import { VolunteerCampaign, VolunteerUpdate } from "@/types/volunteers";
import { AlertCircle, ArrowLeft } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function UserVolunteerDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [campaign, setCampaign] = useState<VolunteerCampaign | null>(null);
  const [updates, setUpdates] = useState<VolunteerUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        let camp = await volunteersRepository.getCampaignById(id);
        if (!camp) {
          const opp = await volunteersRepository.getOpportunityById(id);
          if (opp) {
            camp = await volunteersRepository.getCampaignById(opp.campaignId);
          }
        }
        if (!camp || camp.status === "DRAFT") {
          if (mounted) {
            setError("Informasi kegiatan relawan tidak ditemukan atau belum dipublikasikan.");
          }
          return;
        }
        const updList = await volunteersRepository.getUpdates(camp.id);
        if (mounted) {
          setCampaign(camp);
          setUpdates(updList.length > 0 ? updList : camp.updates || []);
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Gagal memuat detail kegiatan.");
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <MobileShell title="Detail Kegiatan Relawan">
        <div className="space-y-4">
          <div className="h-64 rounded-[20px] bg-nc-navy/5 animate-pulse" />
          <div className="h-44 rounded-[20px] bg-nc-navy/5 animate-pulse" />
        </div>
      </MobileShell>
    );
  }

  if (error || !campaign) {
    return (
      <MobileShell title="Detail Kegiatan Relawan">
        <Card className="p-8 text-center rounded-[20px] border border-nc-border space-y-3">
          <AlertCircle className="mx-auto h-10 w-10 text-nc-danger" />
          <h2 className="text-sm font-extrabold text-nc-navy">
            Kegiatan Relawan Tidak Ditemukan
          </h2>
          <p className="text-xs text-nc-gray max-w-md mx-auto">
            {error || "Informasi kegiatan tidak tersedia atau telah dihapus."}
          </p>
          <div className="pt-2">
            <Link href="/app/volunteer">
              <Button size="sm" variant="primary">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Kembali ke Informasi Relawan
              </Button>
            </Link>
          </div>
        </Card>
      </MobileShell>
    );
  }

  return (
    <MobileShell title="Pemantauan Kegiatan Relawan">
      <VolunteerActivityDetailView
        campaign={campaign}
        updates={updates}
        backHref="/app/volunteer"
        backLabel="Kembali ke Informasi Relawan"
        incidentHref={campaign.incidentId ? `/app/incidents/${campaign.incidentId}` : undefined}
      />
    </MobileShell>
  );
}


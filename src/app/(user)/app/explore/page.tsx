"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { IncidentCard } from "@/features/incidents/components/IncidentCard";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { MapContainer } from "@/components/maps/MapContainer";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import {
  useVolunteerOpportunities,
  useSmartVolunteerMatch,
} from "@/features/volunteers/hooks/useVolunteers";
import { VolunteerOpportunityCard } from "@/features/volunteers/components/VolunteerOpportunityCard";
import { SmartMatchBanner } from "@/features/volunteers/components/SmartMatchBanner";
import { useForumPosts } from "@/features/forum/hooks/useForum";
import { ForumPostCard } from "@/features/forum/components/ForumPostCard";
import {
  Compass,
  Map as MapIcon,
  ListFilter,
  AlertCircle,
  Heart,
  Users,
  Flame,
  MessagesSquare,
} from "lucide-react";

const DEFAULT_USER_SKILLS = ["Logistik", "P3K", "Memasak"];

function UserExploreContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [activeCategory, setActiveCategory] = useState<
    "incidents" | "donations" | "volunteers" | "forum"
  >(
    initialTab === "donations"
      ? "donations"
      : initialTab === "volunteers"
      ? "volunteers"
      : initialTab === "forum"
      ? "forum"
      : "incidents"
  );

  useEffect(() => {
    if (initialTab === "donations") {
      setActiveCategory("donations");
    } else if (initialTab === "volunteers") {
      setActiveCategory("volunteers");
    } else if (initialTab === "forum") {
      setActiveCategory("forum");
    }
  }, [initialTab]);

  const router = useRouter();
  const { incidents, isLoading: isIncidentsLoading, error: incidentsError } = useIncidents();
  const { campaigns, isLoading: isCampaignsLoading } = useDonationCampaigns();
  const {
    opportunities,
    isLoading: isOpportunitiesLoading,
  } = useVolunteerOpportunities();
  const { posts: forumPosts } = useForumPosts();

  const { recommendations } = useSmartVolunteerMatch(DEFAULT_USER_SKILLS);
  const topRecommendation = recommendations[0];

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");
  const [donationStatusFilter, setDonationStatusFilter] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  // Filtered lists
  const filteredIncidents = incidents.filter((inc) => {
    const matchSearch =
      inc.title.toLowerCase().includes(search.toLowerCase()) ||
      inc.address.toLowerCase().includes(search.toLowerCase()) ||
      inc.id.toLowerCase().includes(search.toLowerCase());
    const matchType = selectedType === "ALL" || inc.disasterType === selectedType;
    return matchSearch && matchType;
  });

  const filteredCampaigns = campaigns.filter((camp) => {
    if (camp.status === "DRAFT" || camp.status === "PENDING_APPROVAL") return false;
    if (donationStatusFilter !== "ALL" && camp.status !== donationStatusFilter) return false;
    const q = search.toLowerCase();
    return (
      camp.title.toLowerCase().includes(q) ||
      camp.incidentTitle.toLowerCase().includes(q) ||
      (camp.location || "").toLowerCase().includes(q) ||
      camp.purpose.toLowerCase().includes(q)
    );
  });

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchSearch =
      opp.taskTitle.toLowerCase().includes(search.toLowerCase()) ||
      opp.taskCategory.toLowerCase().includes(search.toLowerCase()) ||
      opp.location.toLowerCase().includes(search.toLowerCase());
    return (opp.status === "OPEN" || opp.status === "FULL") && matchSearch;
  });

  return (
    <div className="space-y-4 pb-16 text-left">
      {/* Category Navigation Pills */}
      <div className="flex rounded-xl bg-nc-surface border border-nc-border p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveCategory("incidents")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
            activeCategory === "incidents"
              ? "bg-nc-navy text-white shadow-xs"
              : "text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Bencana</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory("donations")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
            activeCategory === "donations"
              ? "bg-nc-pink-500 text-white shadow-xs"
              : "text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Heart className="h-3.5 w-3.5" />
          <span>Donasi</span>
          {campaigns.filter((c) => c.status === "ACTIVE").length > 0 && (
            <span className="ml-1 rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
              {campaigns.filter((c) => c.status === "ACTIVE").length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory("volunteers")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
            activeCategory === "volunteers"
              ? "bg-nc-blue-500 text-white shadow-xs"
              : "text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          <span>Relawan</span>
          {opportunities.filter((o) => o.status === "OPEN").length > 0 && (
            <span className="ml-1 rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
              {opportunities.filter((o) => o.status === "OPEN").length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory("forum")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
            activeCategory === "forum"
              ? "bg-nc-purple-600 text-white shadow-xs"
              : "text-nc-gray hover:text-nc-navy"
          }`}
        >
          <MessagesSquare className="h-3.5 w-3.5" />
          <span>Forum</span>
        </button>
      </div>

      {/* Top Search Controls */}
      <div className="space-y-3">
        <SearchInput
          placeholder={
            activeCategory === "incidents"
              ? "Cari bencana, jalan, kabupaten..."
              : activeCategory === "donations"
              ? "Cari program penggalangan donasi..."
              : "Cari formasi atau lokasi relawan..."
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
        />

        {activeCategory === "incidents" && (
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Select
                options={[
                  { value: "ALL", label: "Semua Jenis Bencana" },
                  { value: "Banjir", label: "Banjir" },
                  { value: "Gempa Bumi", label: "Gempa Bumi" },
                  { value: "Tanah Longsor", label: "Tanah Longsor" },
                  { value: "Kebakaran Hutan", label: "Kebakaran Hutan" },
                ]}
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              />
            </div>

            <div className="flex rounded-xl border border-nc-border bg-nc-surface p-1">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  viewMode === "list"
                    ? "bg-nc-pink-500 text-white shadow-xs"
                    : "text-nc-gray hover:text-nc-navy"
                }`}
              >
                <ListFilter className="h-3.5 w-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  viewMode === "map"
                    ? "bg-nc-pink-500 text-white shadow-xs"
                    : "text-nc-gray hover:text-nc-navy"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> Peta
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: INCIDENTS */}
      {activeCategory === "incidents" && (
        <>
          {incidentsError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{incidentsError}</span>
            </div>
          )}

          {viewMode === "map" ? (
            <div className="overflow-hidden rounded-2xl border border-nc-border shadow-xs">
              <MapContainer />
            </div>
          ) : (
            <div className="space-y-3">
              {isIncidentsLoading ? (
                <div className="space-y-3">
                  <div className="h-36 rounded-2xl bg-nc-navy/5 animate-pulse" />
                  <div className="h-36 rounded-2xl bg-nc-navy/5 animate-pulse" />
                </div>
              ) : filteredIncidents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
                  <Compass className="mx-auto mb-2 h-8 w-8 text-nc-gray/40" />
                  <p className="font-semibold text-nc-navy">Tidak ada kasus bencana ditemukan</p>
                  <p className="mt-1">Coba sesuaikan kata kunci pencarian atau filter bencana Anda.</p>
                </div>
              ) : (
                filteredIncidents.map((inc) => (
                  <IncidentCard key={inc.id} incident={inc} baseHref="/app/incidents" />
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* TAB 2: DONATION CAMPAIGNS */}
      {activeCategory === "donations" && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { value: "ALL", label: "Semua Status" },
              { value: "ACTIVE", label: "Aktif" },
              { value: "CLOSING", label: "Menjelang Tutup" },
              { value: "CLOSED", label: "Ditutup" },
            ].map((st) => (
              <button
                key={st.value}
                type="button"
                onClick={() => setDonationStatusFilter(st.value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  donationStatusFilter === st.value
                    ? "bg-nc-pink-500 text-white font-bold"
                    : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {isCampaignsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-64 rounded-[20px] bg-nc-navy/5 animate-pulse" />
              <div className="h-64 rounded-[20px] bg-nc-navy/5 animate-pulse" />
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
              <Heart className="mx-auto mb-2 h-8 w-8 text-nc-pink-300" />
              <p className="font-semibold text-nc-navy">Tidak ada kampanye donasi ditemukan</p>
              <p className="mt-1">Saat ini belum ada informasi kampanye yang sesuai dengan filter Anda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCampaigns.map((camp) => (
                <DonationCampaignCard
                  key={camp.id}
                  campaign={camp}
                  detailHref={`/app/donations/${camp.id}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VOLUNTEER INFORMATION & MONITORING */}
      {activeCategory === "volunteers" && (
        <div className="space-y-4">
          {topRecommendation && (
            <SmartMatchBanner
              recommendation={topRecommendation}
              detailHref={`/app/volunteer/${topRecommendation.opportunity.campaignId}`}
            />
          )}

          {isOpportunitiesLoading ? (
            <div className="space-y-3">
              <div className="h-44 rounded-2xl bg-nc-navy/5 animate-pulse" />
              <div className="h-44 rounded-2xl bg-nc-navy/5 animate-pulse" />
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
              <Users className="mx-auto mb-2 h-8 w-8 text-nc-blue-300" />
              <p className="font-semibold text-nc-navy">Tidak ada kegiatan relawan aktif</p>
              <p className="mt-1">Informasi kebutuhan dan pemantauan relawan akan ditampilkan di sini saat dipublikasikan.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOpportunities.map((opp) => (
                <VolunteerOpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  detailHref={`/app/volunteer/${opp.campaignId}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* CATEGORY 4: FORUM */}
      {activeCategory === "forum" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-nc-navy">Diskusi Komunitas Warga</h3>
              <p className="text-xs text-nc-gray">
                Berbagi informasi lapangan dan saling mendukung antar warga terdampak.
              </p>
            </div>
            <Link href="/app/forum">
              <Button size="sm" variant="primary" className="text-xs font-bold">
                Buka Forum Penuh
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {forumPosts.slice(0, 5).map((post) => (
              <ForumPostCard
                key={post.id}
                post={post}
                onOpenDetail={(p) => router.push(`/app/forum/${p.id}`)}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default function UserExplorePage() {
  return (
    <MobileShell title="Eksplorasi Tanggap Bencana">
      <Suspense fallback={<div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />}>
        <UserExploreContent />
      </Suspense>
    </MobileShell>
  );
}

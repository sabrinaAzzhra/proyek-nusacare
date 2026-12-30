"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForumPosts } from "@/features/forum/hooks/useForum";
import { useAuth } from "@/lib/auth/AuthContext";
import { ForumPostCard } from "@/features/forum/components/ForumPostCard";
import { ForumCategory } from "@/types/forum";
import { SearchInput } from "@/components/ui/SearchInput";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MessagesSquare, LogIn, Lock } from "lucide-react";

const CATEGORIES: { label: string; value: ForumCategory | "ALL" }[] = [
  { label: "Semua Kategori", value: "ALL" },
  { label: "Edukasi Bencana", value: "EDUKASI" },
  { label: "Kesiapsiagaan", value: "KESIAPSIAGAAN" },
  { label: "Pengalaman Warga", value: "PENGALAMAN" },
  { label: "Laporan Situasi", value: "LAPORAN_WARGA" },
  { label: "Diskusi Umum", value: "DISKUSI_UMUM" },
];

export default function PublicForumPage() {
  const router = useRouter();
  const { isAuthenticated, role } = useAuth();
  const isGuest = !isAuthenticated || role === "guest";
  const { posts, isLoading } = useForumPosts();
  const [selectedCategory, setSelectedCategory] = useState<ForumCategory | "ALL">("ALL");
  const [search, setSearch] = useState("");

  const filteredPosts = (posts || []).filter((p) => {
    if (selectedCategory !== "ALL" && p.category !== selectedCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (p.title || "").toLowerCase().includes(q) ||
        (p.content || "").toLowerCase().includes(q) ||
        (p.authorName || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-nc-border pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-nc-purple-50 px-3 py-1 text-caption font-bold text-nc-purple-700 mb-2">
            <MessagesSquare className="h-3.5 w-3.5" />
            <span>Forum Komunitas Warga</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-nc-navy">
            Ruang Diskusi & Edukasi Kebencanaan
          </h1>
          <p className="text-xs sm:text-body-sm text-nc-gray mt-1 max-w-xl">
            Berbagi pengalaman, tips kesiapsiagaan, dan informasi mitigasi bencana bersama seluruh masyarakat.
          </p>
        </div>

        {/* Guest Action Prompt */}
        <div className="flex items-center gap-2">
          <Link href={isGuest ? "/login?reason=forum_interaction&next=/app/forum" : "/app/forum"}>
            <Button variant="gradient" size="sm" leftIcon={<LogIn className="h-4 w-4" />}>
              {isGuest ? "Masuk untuk Ikut Diskusi" : "Buat Diskusi di Forum"}
            </Button>
          </Link>
        </div>
      </div>

      {/* Guest Read-Only Info Notice */}
      <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-nc-blue-900">
        <Lock className="h-4 w-4 shrink-0 text-nc-blue-600" />
        <p>
          Anda sedang mengakses forum dalam <strong>mode baca (Guest)</strong>. Silakan{" "}
          <Link href="/login" className="underline font-bold text-nc-blue-700">
            masuk ke akun
          </Link>{" "}
          atau{" "}
          <Link href="/register" className="underline font-bold text-nc-blue-700">
            daftar
          </Link>{" "}
          untuk membuat topik baru atau memberikan komentar.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <SearchInput
            placeholder="Cari topik diskusi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />
        </div>
        {/* Category Filter Chips / Select */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setSelectedCategory(cat.value)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat.value
                  ? "bg-nc-navy text-white shadow-xs"
                  : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Thread Cards List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <Card className="border border-dashed border-nc-border p-12 text-center text-xs text-nc-gray">
          <MessagesSquare className="mx-auto mb-3 h-8 w-8 text-nc-gray/30" />
          <p className="font-semibold text-nc-navy text-sm">Tidak ada topik diskusi ditemukan</p>
          <p className="mt-1">Pilih kategori lain atau sesuaikan pencarian Anda.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <ForumPostCard
              key={post.id}
              post={post}
              onOpenDetail={(p) => router.push(`/forum/${p.id}`)}
              onReport={() =>
                router.push(
                  isGuest
                    ? `/login?reason=forum_interaction&next=${encodeURIComponent(`/forum/${post.id}`)}`
                    : `/app/forum/${post.id}`
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

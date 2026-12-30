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
import { EmptyState } from "@/components/feedback/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { MessagesSquare, LogIn, Lock } from "lucide-react";

const CATEGORIES: { label: string; value: ForumCategory | "ALL" }[] = [
  { label: "Semua Kategori", value: "ALL" },
  { label: "Edukasi Bencana", value: "EDUKASI" },
  { label: "Kesiapsiagaan", value: "KESIAPSIAGAAN" },
  { label: "Pengalaman Warga", value: "PENGALAMAN" },
  { label: "Laporan Situasi", value: "LAPORAN_WARGA" },
  { label: "Diskusi Umum", value: "DISKUSI_UMUM" },
];

const PAGE_SIZE = 8;

export default function PublicForumPage() {
  const router = useRouter();
  const { isAuthenticated, role } = useAuth();
  const isGuest = !isAuthenticated || role === "guest";
  const { posts, isLoading } = useForumPosts();
  const [selectedCategory, setSelectedCategory] = useState<ForumCategory | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredPosts = (posts || []).filter((p) => {
    if (selectedCategory !== "ALL" && p.category !== selectedCategory) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        (p.title || "").toLowerCase().includes(q) ||
        (p.content || "").toLowerCase().includes(q) ||
        (p.authorName || "").toLowerCase().includes(q) ||
        (p.incidentTitle || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPosts = filteredPosts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-nc-border pb-6">
        <div className="space-y-2 max-w-xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-nc-navy tracking-tight">
            Ruang Diskusi &amp; Edukasi Kebencanaan
          </h1>
          <p className="text-body-sm text-nc-gray leading-relaxed">
            Berbagi pengalaman, panduan rute evakuasi, tips kesiapsiagaan, dan informasi situasi bersama warga serta petugas lapangan.
          </p>
        </div>

        <div className="shrink-0">
          <Link href={isGuest ? "/login?reason=forum_interaction&next=/app/forum" : "/app/forum"}>
            <Button variant="secondary" size="sm" leftIcon={<LogIn className="h-4 w-4" />}>
              {isGuest ? "Masuk untuk Ikut Diskusi" : "Buat Diskusi di Forum"}
            </Button>
          </Link>
        </div>
      </div>

      {/* Guest Read-Only Info Notice */}
      {isGuest && (
        <div className="flex items-start sm:items-center gap-2.5 rounded-xl border border-nc-blue-200 bg-nc-surface p-3.5 text-xs text-nc-slate shadow-nc-sm">
          <Lock className="h-4 w-4 shrink-0 text-nc-blue-500 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p>
            Anda sedang mengakses forum dalam <strong className="text-nc-navy">mode baca (Guest)</strong>. Silakan{" "}
            <Link href="/login?reason=forum_interaction&next=/app/forum" className="underline font-bold text-nc-blue-600">
              masuk ke akun
            </Link>{" "}
            atau{" "}
            <Link href="/register" className="underline font-bold text-nc-blue-600">
              daftar
            </Link>{" "}
            untuk membuat topik baru atau memberikan komentar.
          </p>
        </div>
      )}

      {/* Search & Category Filter Controls (Structured so placeholder never truncates) */}
      <div className="space-y-3 rounded-card border border-nc-border bg-nc-surface p-4 shadow-nc-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="w-full sm:max-w-md">
            <SearchInput
              placeholder="Cari topik diskusi, insiden, atau penulis..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              onClear={() => {
                setSearch("");
                setPage(1);
              }}
            />
          </div>
          <span className="text-xs font-medium text-nc-gray tabular-nums shrink-0">
            Menampilkan <strong className="text-nc-navy">{filteredPosts.length}</strong> topik
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.value);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                selectedCategory === cat.value
                  ? "bg-nc-navy text-white shadow-nc-sm"
                  : "bg-nc-bg border border-nc-border text-nc-slate hover:border-nc-blue-500/50 hover:text-nc-navy"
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
            <div key={i} className="h-36 rounded-card border border-nc-border bg-nc-surface p-6 animate-pulse space-y-3">
              <div className="h-4 w-32 rounded bg-nc-border/50" />
              <div className="h-5 w-2/3 rounded bg-nc-border/50" />
              <div className="h-4 w-full rounded bg-nc-border/40" />
            </div>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="Tidak ada topik diskusi ditemukan"
          description="Pilih kategori lain atau sesuaikan kata kunci pencarian Anda."
          actionText={search || selectedCategory !== "ALL" ? "Reset Filter" : undefined}
          onAction={
            search || selectedCategory !== "ALL"
              ? () => {
                  setSearch("");
                  setSelectedCategory("ALL");
                  setPage(1);
                }
              : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {paginatedPosts.map((post) => (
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

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredPosts.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

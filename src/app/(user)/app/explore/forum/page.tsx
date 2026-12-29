"use client";

import React, { useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { useForumPosts } from "@/features/forum/hooks/useForum";
import { ForumPostCard } from "@/features/forum/components/ForumPostCard";
import { CreatePostModal } from "@/features/forum/components/CreatePostModal";
import { ReportContentModal } from "@/features/forum/components/ReportContentModal";
import { ForumPost, ForumCategory } from "@/types/forum";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/hooks/useAuth";
import { MessagesSquare, Plus, ShieldAlert, Filter } from "lucide-react";
import { useRouter } from "next/navigation";

export default function GeneralForumPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{
    targetType: "POST" | "COMMENT";
    targetId: string;
    postId: string;
    reportedContent: string;
    targetAuthorName: string;
  } | null>(null);

  const { user } = useAuth();

  const { posts, isLoading, error, createPost, refresh } = useForumPosts({
    category: selectedCategory !== "ALL" ? (selectedCategory as ForumCategory) : undefined,
    search: search.trim() ? search.trim() : undefined,
  });

  const handleOpenDetail = (post: ForumPost) => {
    router.push(`/app/forum/${post.id}`);
  };

  const handleReport = (post: ForumPost) => {
    setReportTarget({
      targetType: "POST",
      targetId: post.id,
      postId: post.id,
      reportedContent: post.content,
      targetAuthorName: post.authorName,
    });
  };

  return (
    <MobileShell title="Forum Komunitas Warga">
      <div className="space-y-4 pb-12">
        {/* Header Banner with Strict Distinction */}
        <div className="p-4 bg-gradient-to-r from-nc-purple-50 via-white to-pink-50 rounded-2xl border border-nc-purple-200 shadow-2xs space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-nc-purple-100 text-nc-purple-700">
              <MessagesSquare className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-nc-navy">Forum Komunitas NusaCare</h2>
          </div>
          <p className="text-xs text-nc-gray leading-relaxed">
            Wadah bertukar informasi, pengalaman kesiapsiagaan, dan koordinasi antar sesama warga masyarakat.
          </p>
          <div className="pt-2 border-t border-nc-purple-100/60 flex items-start gap-1.5 text-[11px] text-amber-800">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Perhatian:</strong> Konten forum merupakan diskusi warga, bukan fakta rilis resmi penanganan bencana NusaCare.
            </span>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-2.5">
          <SearchInput
            placeholder="Cari topik diskusi atau kata kunci..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="w-3.5 h-3.5 text-nc-gray shrink-0" />
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                options={[
                  { value: "ALL", label: "Semua Kategori" },
                  { value: "DISKUSI_UMUM", label: "Diskusi Umum" },
                  { value: "LAPORAN_WARGA", label: "Laporan Situasi Lapangan" },
                  { value: "KESIAPSIAGAAN", label: "Kesiapsiagaan & Mitigasi" },
                  { value: "EDUKASI", label: "Edukasi Kebencanaan" },
                  { value: "PENGALAMAN", label: "Pengalaman & Testimoni" },
                ]}
              />
            </div>

            {user ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-1.5 text-xs font-bold shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Post</span>
              </Button>
            ) : (
              <span className="text-xs text-nc-gray shrink-0">Read-Only (Guest)</span>
            )}
          </div>
        </div>

        {/* Posts List */}
        {isLoading ? (
          <div className="py-12 text-center text-xs text-nc-gray space-y-2">
            <div className="w-6 h-6 border-2 border-nc-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p>Memuat postingan forum warga...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-rose-50 text-rose-700 text-xs rounded-2xl border border-rose-200 text-center">
            {error}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-12 text-center bg-white rounded-2xl border border-dashed border-nc-border p-8">
            <MessagesSquare className="w-8 h-8 text-nc-gray/40 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-nc-navy">Belum Ada Diskusi</h4>
            <p className="text-xs text-nc-gray mt-1 max-w-sm mx-auto">
              {search || selectedCategory !== "ALL"
                ? "Tidak ada postingan yang sesuai dengan filter pencarian Anda."
                : "Belum ada diskusi yang dimulai. Jadilah yang pertama memulai obrolan komunitas!"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <ForumPostCard
                key={post.id}
                post={post}
                onOpenDetail={handleOpenDetail}
                onReport={handleReport}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={async (dto) => {
          await createPost(dto);
          refresh();
        }}
      />

      {/* Report Modal */}
      {reportTarget && (
        <ReportContentModal
          isOpen={!!reportTarget}
          onClose={() => setReportTarget(null)}
          onSubmit={async () => {
            setReportTarget(null);
          }}
          targetType={reportTarget.targetType}
          targetId={reportTarget.targetId}
          postId={reportTarget.postId}
          reportedContent={reportTarget.reportedContent}
          targetAuthorName={reportTarget.targetAuthorName}
        />
      )}
    </MobileShell>
  );
}

"use client";

import React, { useState } from "react";
import { useForumPosts, useForumPost } from "../hooks/useForum";
import { ForumPostCard } from "./ForumPostCard";
import { CreatePostModal } from "./CreatePostModal";
import { ReportContentModal } from "./ReportContentModal";
import { CommentSection } from "./CommentSection";
import { ForumPost, ForumComment } from "@/types/forum";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MessagesSquare, Plus, ShieldAlert, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface IncidentDiscussionTabProps {
  incidentId: string;
  incidentTitle: string;
}

export function IncidentDiscussionTab({
  incidentId,
  incidentTitle,
}: IncidentDiscussionTabProps) {
  const { posts, isLoading, createPost, refresh } = useForumPosts({
    incidentId,
  });

  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{
    targetType: "POST" | "COMMENT";
    targetId: string;
    postId: string;
    reportedContent: string;
    targetAuthorName: string;
  } | null>(null);

  const { user } = useAuth();

  // If a post is selected for expanded detail view
  const {
    comments,
    addComment,
    reportContent,
    isLoading: isDetailLoading,
  } = useForumPost(selectedPost?.id || "");

  const handleReportPost = (post: ForumPost) => {
    setReportTarget({
      targetType: "POST",
      targetId: post.id,
      postId: post.id,
      reportedContent: post.content,
      targetAuthorName: post.authorName,
    });
  };

  const handleReportComment = (comment: ForumComment) => {
    if (!selectedPost) return;
    setReportTarget({
      targetType: "COMMENT",
      targetId: comment.id,
      postId: selectedPost.id,
      reportedContent: comment.content,
      targetAuthorName: comment.authorName,
    });
  };

  return (
    <div className="space-y-4">
      {/* Strict Separation of Concerns Banner */}
      <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900">
          <p className="font-bold">Diskusi Komunitas Warga</p>
          <p className="mt-0.5 leading-relaxed text-amber-800">
            Kolom ini adalah ruang komunikasi terbuka bagi warga terdampak dan relawan di lapangan.
            Pemberitahuan: Pernyataan maupun foto dalam diskusi ini <strong>bukan rilis fakta resmi penanganan bencana</strong> dari Posko NusaCare.
          </p>
        </div>
      </div>

      {selectedPost ? (
        /* Selected Post View with Comments */
        <div className="space-y-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedPost(null)}
            className="flex items-center gap-1.5 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Daftar Diskusi</span>
          </Button>

          <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-xs space-y-3">
            <div className="flex items-center justify-between text-xs text-nc-gray">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-nc-purple-50 text-nc-purple-700 border border-nc-purple-200">
                Diskusi Komunitas
              </span>
              <span>{new Date(selectedPost.createdAt).toLocaleDateString("id-ID")}</span>
            </div>

            <h3 className="text-lg font-bold text-nc-navy">{selectedPost.title}</h3>
            <div className="flex items-center gap-2 text-xs text-nc-gray">
              <span className="font-semibold text-slate-800">{selectedPost.authorName}</span>
              {selectedPost.authorRole === "officer" && (
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-medium">
                  Petugas
                </span>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line pt-2 border-t border-slate-100">
              {selectedPost.content}
            </p>

            <div className="pt-4 border-t border-nc-border">
              <CommentSection
                comments={comments}
                onAddComment={addComment}
                onReportComment={handleReportComment}
                isLoading={isDetailLoading}
              />
            </div>
          </Card>
        </div>
      ) : (
        /* List of Incident Discussions */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-nc-navy flex items-center gap-2">
              <MessagesSquare className="w-4 h-4 text-nc-primary" />
              <span>Topik Diskusi Warga ({posts.length})</span>
            </h3>

            {user ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Topik Baru</span>
              </Button>
            ) : (
              <span className="text-xs text-nc-gray">Login untuk membuat topik</span>
            )}
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-xs text-nc-gray">
              Memuat diskusi komunitas...
            </div>
          ) : posts.length === 0 ? (
            <Card className="border border-dashed border-nc-border p-8 text-center rounded-2xl">
              <MessagesSquare className="mx-auto mb-2 h-8 w-8 text-nc-gray/40" />
              <h4 className="text-sm font-bold text-nc-navy">Belum Ada Diskusi Warga</h4>
              <p className="mt-1 text-xs text-nc-gray max-w-sm mx-auto">
                Masyarakat belum memulai topik diskusi untuk insiden ini. Silakan mulai berbagi informasi lapangan yang relevan.
              </p>
              {user && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-3 text-xs"
                >
                  Mulai Topik Diskusi
                </Button>
              )}
            </Card>
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <ForumPostCard
                  key={post.id}
                  post={post}
                  onOpenDetail={(p) => setSelectedPost(p)}
                  onReport={handleReportPost}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={async (dto) => {
          await createPost(dto);
          refresh();
        }}
        defaultIncidentId={incidentId}
        defaultIncidentTitle={incidentTitle}
      />

      {/* Report Modal */}
      {reportTarget && (
        <ReportContentModal
          isOpen={!!reportTarget}
          onClose={() => setReportTarget(null)}
          onSubmit={async (dto) => {
            await reportContent(dto);
          }}
          targetType={reportTarget.targetType}
          targetId={reportTarget.targetId}
          postId={reportTarget.postId}
          reportedContent={reportTarget.reportedContent}
          targetAuthorName={reportTarget.targetAuthorName}
        />
      )}
    </div>
  );
}

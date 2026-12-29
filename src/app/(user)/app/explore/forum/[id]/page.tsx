"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { useForumPost } from "@/features/forum/hooks/useForum";
import { CommentSection } from "@/features/forum/components/CommentSection";
import { ReportContentModal } from "@/features/forum/components/ReportContentModal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Flag, AlertCircle, ShieldAlert } from "lucide-react";
import { ForumComment } from "@/types/forum";
import Link from "next/link";

export default function ForumPostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string) || "";

  const { post, comments, isLoading, error, addComment, reportContent } = useForumPost(id);

  const [reportTarget, setReportTarget] = useState<{
    targetType: "POST" | "COMMENT";
    targetId: string;
    postId: string;
    reportedContent: string;
    targetAuthorName: string;
  } | null>(null);

  const handleReportPost = () => {
    if (!post) return;
    setReportTarget({
      targetType: "POST",
      targetId: post.id,
      postId: post.id,
      reportedContent: post.content,
      targetAuthorName: post.authorName,
    });
  };

  const handleReportComment = (comment: ForumComment) => {
    if (!post) return;
    setReportTarget({
      targetType: "COMMENT",
      targetId: comment.id,
      postId: post.id,
      reportedContent: comment.content,
      targetAuthorName: comment.authorName,
    });
  };

  return (
    <MobileShell title="Detail Diskusi Komunitas">
      <div className="space-y-4 pb-12">
        {/* Navigation back */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </Button>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-nc-gray space-y-2">
            <div className="w-6 h-6 border-2 border-nc-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p>Memuat diskusi...</p>
          </div>
        ) : error || !post ? (
          <div className="p-6 bg-white rounded-2xl border border-nc-border text-center space-y-2">
            <p className="text-sm font-bold text-nc-navy">Postingan Tidak Ditemukan</p>
            <p className="text-xs text-nc-gray">
              {error || "Postingan forum yang Anda tuju mungkin telah dihapus atau dipindahkan."}
            </p>
          </div>
        ) : (
          <>
            {/* Community Notice */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Diskusi Komunitas:</strong> Pernyataan di bawah ini adalah pandangan warga, bukan merupakan rilis fakta resmi penanganan bencana NusaCare.
              </span>
            </div>

            {/* Post Card */}
            <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-nc-purple-50 text-nc-purple-700 border border-nc-purple-200">
                    Diskusi Komunitas
                  </span>
                  <Badge variant="outline" className="text-xs bg-slate-50 text-slate-600">
                    {post.category}
                  </Badge>
                </div>
                <span className="text-xs text-nc-gray">
                  {new Date(post.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {post.incidentId && post.incidentTitle && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs bg-blue-50 text-nc-blue-700 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>
                    Terkait Insiden:{" "}
                    <Link
                      href={`/app/incidents/${post.incidentId}`}
                      className="underline font-bold"
                    >
                      {post.incidentTitle}
                    </Link>
                  </span>
                </div>
              )}

              <h2 className="text-lg sm:text-xl font-bold text-nc-navy">{post.title}</h2>

              {/* Author info */}
              <div className="flex items-center justify-between pt-1 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-nc-purple-500 to-nc-primary text-white flex items-center justify-center font-bold text-xs">
                    {post.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-800 block">
                      {post.authorName}
                    </span>
                    {post.authorRole === "officer" && (
                      <span className="text-[10px] text-blue-600 font-semibold">
                        Petugas Lapangan NusaCare
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReportPost}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition-colors p-1"
                  title="Laporkan postingan ini"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Laporkan</span>
                </button>
              </div>

              {/* Content body */}
              <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line py-2">
                {post.content}
              </div>

              {/* Comments Section */}
              <div className="pt-4 border-t border-nc-border">
                <CommentSection
                  comments={comments}
                  onAddComment={addComment}
                  onReportComment={handleReportComment}
                />
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Report Modal */}
      {reportTarget && (
        <ReportContentModal
          isOpen={!!reportTarget}
          onClose={() => setReportTarget(null)}
          onSubmit={async (dto) => {
            await reportContent(dto);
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

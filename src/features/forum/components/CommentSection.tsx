"use client";

import React, { useState } from "react";
import { ForumComment } from "@/types/forum";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { MessageSquare, Send, Flag, ShieldAlert, User as UserIcon } from "lucide-react";

interface CommentSectionProps {
  comments: ForumComment[];
  onAddComment: (content: string) => Promise<unknown>;
  onReportComment: (comment: ForumComment) => void;
  isLoading?: boolean;
}

export function CommentSection({
  comments,
  onAddComment,
  onReportComment,
  isLoading,
}: CommentSectionProps) {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAddComment(newComment.trim());
      setNewComment("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-nc-border pb-2">
        <h4 className="font-bold text-sm text-nc-navy flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-nc-primary" />
          <span>Komentar Warga ({comments.length})</span>
        </h4>
        <span className="text-[11px] text-nc-gray">Diskusi terbuka masyarakat</span>
      </div>

      {/* Add comment form */}
      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Tuliskan komentar atau tanggapan Anda..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            disabled={isSubmitting || isLoading}
            className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-nc-border focus:outline-none focus:ring-2 focus:ring-nc-primary/20 focus:border-nc-primary"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={!newComment.trim() || isSubmitting}
            isLoading={isSubmitting}
            className="px-3"
            aria-label="Kirim Komentar"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      ) : (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-center text-slate-600">
          Masuk akun untuk berpartisipasi dalam diskusi komentar warga.
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3 pt-2">
        {comments.length === 0 ? (
          <div className="py-6 text-center text-xs text-nc-gray">
            Belum ada komentar pada diskusi ini. Jadilah yang pertama menanggapi!
          </div>
        ) : (
          comments.map((comment) => {
            const formattedDate = new Date(comment.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });

            if (comment.status === "HIDDEN" || comment.status === "REMOVED") {
              return (
                <div
                  key={comment.id}
                  className="p-3 rounded-xl bg-slate-100/70 border border-slate-200 text-xs text-slate-400 italic flex items-center gap-2"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
                  <span>Komentar ini telah disembunyikan oleh moderator.</span>
                </div>
              );
            }

            return (
              <div
                key={comment.id}
                className="p-3 sm:p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[9px]">
                      {comment.authorName ? comment.authorName.charAt(0).toUpperCase() : <UserIcon className="w-3 h-3" />}
                    </div>
                    <span className="font-bold text-slate-800">{comment.authorName}</span>
                    {comment.authorRole === "officer" && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-100 text-blue-700 font-semibold">
                        Petugas
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <span>{formattedDate}</span>
                    <button
                      type="button"
                      onClick={() => onReportComment(comment)}
                      className="hover:text-rose-600 transition-colors p-0.5"
                      title="Laporkan komentar"
                      aria-label="Laporkan komentar"
                    >
                      <Flag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <p className="text-slate-700 leading-relaxed text-xs sm:text-sm pl-6">
                  {comment.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

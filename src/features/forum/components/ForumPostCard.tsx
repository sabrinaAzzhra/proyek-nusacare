"use client";

import React from "react";
import { ForumPost } from "@/types/forum";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MessageSquare, Flag, AlertCircle, Clock, ShieldCheck } from "lucide-react";

interface ForumPostCardProps {
  post: ForumPost;
  onReport?: (post: ForumPost) => void;
  onOpenDetail?: (post: ForumPost) => void;
}

export function ForumPostCard({ post, onReport, onOpenDetail }: ForumPostCardProps) {
  const formattedDate = new Date(post.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "EDUKASI":
        return {
          label: "Edukasi Bencana",
          badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
      case "KESIAPSIAGAAN":
        return {
          label: "Kesiapsiagaan",
          badgeClass: "bg-nc-blue-50 text-nc-blue-700 border-nc-blue-200",
        };
      case "PENGALAMAN":
        return {
          label: "Pengalaman Warga",
          badgeClass: "bg-nc-purple-50 text-nc-purple-700 border-nc-purple-200",
        };
      case "LAPORAN_WARGA":
        return {
          label: "Laporan Situasi",
          badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
        };
      default:
        return {
          label: "Diskusi Umum",
          badgeClass: "bg-nc-bg text-nc-slate border-nc-border",
        };
    }
  };

  const catTheme = getCategoryTheme(post.category);
  const count = (post as unknown as { commentCount?: number }).commentCount ?? post.commentsCount ?? 0;

  return (
    <Card className="p-5 sm:p-6 hover:border-nc-blue-500/50 hover:shadow-nc-md transition-all duration-200 group bg-white shadow-nc-sm rounded-card border border-nc-border text-left">
      {/* Header: Category, Community Tag & Timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${catTheme.badgeClass}`}>
            {catTheme.label}
          </Badge>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-nc-bg text-nc-gray border border-nc-border">
            Diskusi Komunitas
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-nc-gray font-medium tabular-nums">
          <Clock className="h-3.5 w-3.5 text-nc-gray/70" aria-hidden="true" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Incident linkage if contextual */}
      {post.incidentTitle && (
        <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-nc-bg border border-nc-border text-nc-navy font-semibold max-w-full">
          <AlertCircle className="w-3.5 h-3.5 text-nc-pink-500 shrink-0" aria-hidden="true" />
          <span className="truncate">Terkait Insiden: {post.incidentTitle}</span>
        </div>
      )}

      {/* Post Title */}
      <h3
        onClick={() => onOpenDetail?.(post)}
        className="text-base sm:text-lg font-extrabold text-nc-navy group-hover:text-nc-blue-600 cursor-pointer line-clamp-2 transition-colors mb-2 leading-snug"
      >
        {post.title}
      </h3>

      {/* Post Content Preview */}
      <p className="text-body-sm text-nc-slate line-clamp-3 mb-4 leading-relaxed">
        {post.content}
      </p>

      {/* Footer: Author Info and Interactions */}
      <div className="flex items-center justify-between pt-3.5 border-t border-nc-border/70 text-xs text-nc-gray">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-nc-navy text-white flex items-center justify-center font-bold text-xs shrink-0">
            {post.authorName.charAt(0).toUpperCase()}
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-nc-navy text-xs truncate">{post.authorName}</span>
            {post.authorRole === "officer" && (
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-nc-blue-50 text-nc-blue-700 font-bold border border-nc-blue-200 shrink-0">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Petugas
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDetail?.(post)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-nc-bg hover:bg-nc-blue-50 hover:text-nc-blue-600 border border-nc-border transition-colors text-xs font-semibold text-nc-navy cursor-pointer tabular-nums"
            aria-label={`${count} komentar`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-nc-blue-500" aria-hidden="true" />
            <span>{count}</span>
          </button>

          {onReport && (
            <button
              type="button"
              onClick={() => onReport(post)}
              className="p-2 rounded-full text-nc-gray hover:text-nc-critical hover:bg-red-50 transition-colors cursor-pointer"
              title="Laporkan konten ini"
              aria-label="Laporkan postingan"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}

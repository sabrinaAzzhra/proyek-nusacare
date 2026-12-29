"use client";

import React from "react";
import { ForumPost } from "@/types/forum";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MessageSquare, Flag, AlertCircle, Clock, Sparkles, ShieldCheck } from "lucide-react";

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
          badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
        };
      case "PENGALAMAN":
        return {
          label: "Pengalaman Warga",
          badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
        };
      case "LAPORAN_WARGA":
        return {
          label: "Laporan Situasi",
          badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
        };
      default:
        return {
          label: "Diskusi Umum",
          badgeClass: "bg-slate-50 text-slate-700 border-slate-200",
        };
    }
  };

  const catTheme = getCategoryTheme(post.category);
  const count = (post as unknown as { commentCount?: number }).commentCount ?? post.commentsCount ?? 0;

  return (
    <Card className="p-4 sm:p-5 hover:border-nc-purple-300 hover:shadow-md transition-all duration-200 group bg-white shadow-xs rounded-2xl border border-nc-border/80 relative overflow-hidden">
      {/* Decorative hover gradient accent on the left border */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-nc-pink-500 via-nc-purple-500 to-nc-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Header: Community Badge, Category & Date */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase bg-gradient-to-r from-nc-purple-50 to-pink-50 text-nc-purple-700 border border-nc-purple-200/80 shadow-2xs">
            <Sparkles className="h-2.5 w-2.5 text-nc-pink-500" />
            Diskusi Komunitas
          </span>
          <Badge variant="outline" className={`text-xs font-semibold px-2 py-0.5 rounded-full ${catTheme.badgeClass}`}>
            {catTheme.label}
          </Badge>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-nc-gray font-medium">
          <Clock className="h-3 w-3 text-slate-400" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Incident linkage if contextual */}
      {post.incidentTitle && (
        <div className="mb-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs bg-rose-50/80 border border-rose-200/60 text-rose-700 font-semibold shadow-2xs">
          <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span className="truncate">Terkait Insiden: {post.incidentTitle}</span>
        </div>
      )}

      {/* Post Title */}
      <h3
        onClick={() => onOpenDetail?.(post)}
        className="text-base sm:text-lg font-extrabold text-nc-navy group-hover:text-nc-purple-600 cursor-pointer line-clamp-2 transition-colors mb-2 leading-snug"
      >
        {post.title}
      </h3>

      {/* Post Content Preview */}
      <p className="text-xs sm:text-sm text-nc-gray line-clamp-3 mb-4 leading-relaxed font-normal">
        {post.content}
      </p>

      {/* Footer: Author Info and Interactions */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-nc-gray">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-nc-purple-500 via-pink-500 to-nc-primary text-white flex items-center justify-center font-bold text-xs shadow-xs ring-2 ring-white">
            {post.authorName.charAt(0).toUpperCase()}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-800 text-xs">{post.authorName}</span>
            {post.authorRole === "officer" && (
              <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold border border-blue-200">
                <ShieldCheck className="h-2.5 w-2.5" />
                Petugas
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDetail?.(post)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 hover:bg-nc-purple-50 hover:text-nc-purple-600 border border-slate-200/70 transition-all text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer"
            aria-label={`${count} komentar`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-nc-purple-500" />
            <span>{count}</span>
          </button>

          {onReport && (
            <button
              type="button"
              onClick={() => onReport(post)}
              className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Laporkan konten ini"
              aria-label="Laporkan postingan"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}

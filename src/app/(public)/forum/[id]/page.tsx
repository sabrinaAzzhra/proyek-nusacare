"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForumPost } from "@/features/forum/hooks/useForum";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  ArrowLeft,
  Clock,
  Flag,
  Lock,
  LogIn,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export default function PublicForumPostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, role } = useAuth();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string) || "";
  const { post, comments, isLoading, error } = useForumPost(id);

  const isGuest = !isAuthenticated || role === "guest";
  const loginRedirectHref = `/login?reason=forum_interaction&next=${encodeURIComponent(`/forum/${id}`)}`;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/forum">
          <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
            Kembali ke Forum Publik
          </Button>
        </Link>

        {isGuest ? (
          <Link href={loginRedirectHref}>
            <Button variant="secondary" size="sm" leftIcon={<LogIn className="h-3.5 w-3.5" />}>
              Masuk untuk Berkomentar
            </Button>
          </Link>
        ) : (
          <Link href={`/app/forum/${id}`}>
            <Button variant="secondary" size="sm">
              Buka di Mode Terautentikasi
            </Button>
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-44 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      ) : error || !post ? (
        <Card className="p-8 text-center rounded-2xl border border-nc-border space-y-2">
          <p className="text-sm font-bold text-nc-navy">Diskusi Tidak Ditemukan</p>
          <p className="text-xs text-nc-gray">
            {error || "Postingan forum ini tidak tersedia atau telah dimoderasi."}
          </p>
        </Card>
      ) : (
        <>
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              <strong>Diskusi Komunitas:</strong> Pernyataan di bawah merupakan opini dan laporan warga, bukan rilis fakta resmi NusaCare.
            </span>
          </div>

          <Card className="p-5 sm:p-6 rounded-2xl border border-nc-border bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="purple" size="sm">
                  {post.category}
                </Badge>
                {post.incidentTitle && (
                  <Badge variant="neutral" size="sm">
                    {post.incidentTitle}
                  </Badge>
                )}
              </div>
              <span className="text-xs text-nc-gray flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {new Date(post.createdAt).toLocaleString("id-ID")}
              </span>
            </div>

            <h1 className="text-lg sm:text-xl font-extrabold text-nc-navy">{post.title}</h1>
            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {post.content}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-nc-navy">{post.authorName}</span>
                {post.authorRole === "officer" && (
                  <Badge variant="blue" size="sm">
                    <ShieldCheck className="mr-1 h-3 w-3" /> Petugas
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-nc-gray font-semibold">
                  <MessageSquare className="h-3.5 w-3.5 text-nc-purple-600" />
                  {comments.length} Komentar
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    router.push(isGuest ? loginRedirectHref : `/app/forum/${id}`)
                  }
                  className="text-xs"
                >
                  <Flag className="mr-1 h-3 w-3" /> Laporkan
                </Button>
              </div>
            </div>
          </Card>

          {/* Comments Read-Only List */}
          <Card className="p-5 rounded-2xl border border-nc-border bg-white space-y-4">
            <h2 className="text-sm font-bold text-nc-navy">
              Komentar Diskusi ({comments.length})
            </h2>

            {comments.length === 0 ? (
              <p className="text-xs text-nc-gray py-3">
                Belum ada komentar pada topik diskusi ini.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-nc-navy">{comment.authorName}</span>
                      <span className="text-[11px] text-nc-gray">
                        {new Date(comment.createdAt).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}

            {isGuest && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-nc-blue-200 bg-nc-blue-50/60 p-3.5 text-xs">
                <div className="flex items-center gap-2 text-nc-navy">
                  <Lock className="h-4 w-4 shrink-0 text-nc-blue-600" />
                  <span>Masuk ke akun NusaCare untuk menulis komentar atau menanggapi diskusi.</span>
                </div>
                <Link href={loginRedirectHref} className="shrink-0">
                  <Button size="sm" variant="primary" className="text-xs">
                    Masuk Sekarang
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

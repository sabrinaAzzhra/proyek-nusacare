"use client";

import { useState, useEffect, useCallback } from "react";
import { useAutoSync } from "@/lib/hooks/useAutoSync";
import { forumRepository } from "../repositories";
import {
  ForumPost,
  ForumComment,
  ForumReport,
  ModerationAuditLog,
  ForumCategory,
  CreateForumPostDTO,
  ReportForumContentDTO,
  ModerationAction,
  ModerationReportStatus,
} from "@/types/forum";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";

export function useForumPosts(filters?: {
  category?: ForumCategory;
  incidentId?: string;
  search?: string;
  includeHidden?: boolean;
}) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { showToast } = useToast();

  const filterCategory = filters?.category;
  const filterIncidentId = filters?.incidentId;
  const filterSearch = filters?.search;
  const filterIncludeHidden = filters?.includeHidden;

  const fetchPosts = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await forumRepository.getPosts({
        category: filterCategory,
        incidentId: filterIncidentId,
        search: filterSearch,
        includeHidden: filterIncludeHidden,
      });
      setPosts(data);
    } catch (err: unknown) {
      if (!silent) {
        const msg = err instanceof Error ? err.message : "Gagal memuat postingan forum.";
        setError(msg);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterCategory, filterIncidentId, filterSearch, filterIncludeHidden]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useAutoSync(() => fetchPosts(true));

  const refreshPosts = useCallback(() => fetchPosts(false), [fetchPosts]);

  const createPost = async (dto: CreateForumPostDTO) => {
    if (!user) {
      showToast({ title: "Perhatian", message: "Anda harus login untuk membuat postingan.", type: "error" });
      throw new Error("Pengguna belum login.");
    }

    try {
      const created = await forumRepository.createPost(dto, {
        id: user.id,
        name: user.name,
        role: user.role,
      });
      showToast({ title: "Berhasil", message: "Postingan berhasil dipublikasikan ke forum komunitas.", type: "success" });
      await fetchPosts();
      return created;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mempublikasikan postingan.";
      showToast({ title: "Gagal", message: msg, type: "error" });
      throw err;
    }
  };

  return {
    posts,
    isLoading,
    error,
    createPost,
    refresh: refreshPosts,
  };
}

export function useForumPost(id: string) {
  const [post, setPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchData = useCallback(async (silent = false) => {
    if (!id) return;
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const fetchedPost = await forumRepository.getPostById(id);
      if (!fetchedPost) {
        setError("Postingan forum tidak ditemukan.");
        setPost(null);
      } else {
        setPost(fetchedPost);
        const fetchedComments = await forumRepository.getComments(id);
        setComments(fetchedComments);
      }
    } catch (err: unknown) {
      if (!silent) {
        const msg = err instanceof Error ? err.message : "Gagal memuat detail postingan.";
        setError(msg);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useAutoSync(() => fetchData(true), { enabled: Boolean(id) });

  const refreshPost = useCallback(() => fetchData(false), [fetchData]);

  const addComment = async (content: string) => {
    if (!user) {
      showToast({ title: "Perhatian", message: "Silakan login untuk mengirim komentar.", type: "error" });
      throw new Error("Pengguna belum login.");
    }
    if (!content.trim()) {
      showToast({ title: "Peringatan", message: "Komentar tidak boleh kosong.", type: "error" });
      throw new Error("Komentar kosong.");
    }

    try {
      const newComment = await forumRepository.createComment(
        { postId: id, content },
        { id: user.id, name: user.name, role: user.role }
      );
      showToast({ title: "Berhasil", message: "Komentar Anda berhasil dikirim.", type: "success" });
      await fetchData();
      return newComment;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengirim komentar.";
      showToast({ title: "Gagal", message: msg, type: "error" });
      throw err;
    }
  };

  const reportContent = async (dto: ReportForumContentDTO) => {
    if (!user) {
      showToast({ title: "Perhatian", message: "Silakan login untuk melaporkan konten.", type: "error" });
      throw new Error("Pengguna belum login.");
    }

    try {
      const report = await forumRepository.reportContent(dto, {
        id: user.id,
        name: user.name,
      });
      showToast({
        title: "Laporan Diterima",
        message: "Laporan konten telah diteruskan ke antrean moderasi petugas.",
        type: "success",
      });
      return report;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengirim laporan konten.";
      showToast({ title: "Gagal", message: msg, type: "error" });
      throw err;
    }
  };

  return {
    post,
    comments,
    isLoading,
    error,
    addComment,
    reportContent,
    refresh: refreshPost,
  };
}

export function useForumModeration(filters?: {
  status?: ModerationReportStatus;
  targetType?: "POST" | "COMMENT";
}) {
  const [reports, setReports] = useState<ForumReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<ModerationAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { showToast } = useToast();

  const filterStatus = filters?.status;
  const filterTargetType = filters?.targetType;

  const fetchModerationData = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await forumRepository.getReports({
        status: filterStatus,
        targetType: filterTargetType,
      });
      setReports(data);
      const logs = await forumRepository.getAuditLogs();
      setAuditLogs(logs);
    } catch (err: unknown) {
      if (!silent) {
        const msg = err instanceof Error ? err.message : "Gagal memuat antrean moderasi.";
        setError(msg);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterStatus, filterTargetType]);

  useEffect(() => {
    fetchModerationData();
  }, [fetchModerationData]);

  useAutoSync(() => fetchModerationData(true));

  const refreshModeration = useCallback(() => fetchModerationData(false), [fetchModerationData]);

  const moderateContent = async (
    reportId: string,
    action: ModerationAction,
    note?: string
  ) => {
    if (!user) {
      showToast({ title: "Akses Ditolak", message: "Hanya petugas yang berwenang memoderasi.", type: "error" });
      throw new Error("Pengguna belum login.");
    }

    try {
      const result = await forumRepository.moderateContent(
        reportId,
        action,
        { id: user.id, name: user.name },
        note
      );
      showToast({
        title: "Moderasi Berhasil",
        message: `Tindakan ${action} telah diterapkan dan tercatat dalam jejak audit.`,
        type: "success",
      });
      await fetchModerationData();
      return result;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal memproses tindakan moderasi.";
      showToast({ title: "Gagal", message: msg, type: "error" });
      throw err;
    }
  };

  return {
    reports,
    auditLogs,
    isLoading,
    error,
    moderateContent,
    refresh: refreshModeration,
  };
}

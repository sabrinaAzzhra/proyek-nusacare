import { apiRequest } from "@/lib/api/client";
import {
  CreateForumCommentDTO,
  CreateForumPostDTO,
  ForumCategory,
  ForumComment,
  ForumPost,
  ForumPostStatus,
  ForumReport,
  ModerationAction,
  ModerationAuditLog,
  ModerationReportStatus,
  ReportForumContentDTO,
} from "@/types/forum";
import { Role } from "@/types/role";
import { IForumRepository } from "./forum.repository";

interface ForumDetailPayload {
  post: ForumPost;
  comments: ForumComment[];
}

interface ForumModerationQueuePayload {
  reports: ForumReport[];
  auditLogs: ModerationAuditLog[];
}

export class ForumApiRepository implements IForumRepository {
  async getPosts(filters?: {
    category?: ForumCategory;
    incidentId?: string;
    search?: string;
    includeHidden?: boolean;
  }): Promise<ForumPost[]> {
    const qs = new URLSearchParams();
    if (filters?.category) qs.set("category", filters.category);
    if (filters?.incidentId) qs.set("incidentId", filters.incidentId);
    if (filters?.search) qs.set("search", filters.search);
    if (filters?.includeHidden) qs.set("includeHidden", "true");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await apiRequest<ForumPost[]>(`/api/forum/posts${suffix}`);
    return Array.isArray(res) ? res : [];
  }

  async getPostById(id: string): Promise<ForumPost | null> {
    try {
      const res = await apiRequest<ForumDetailPayload | ForumPost>(
        `/api/forum/posts/${encodeURIComponent(id)}`
      );
      if (res && typeof res === "object" && "post" in res) {
        return res.post || null;
      }
      return (res as ForumPost) || null;
    } catch {
      return null;
    }
  }

  async createPost(
    dto: CreateForumPostDTO,
    _author: { id: string; name: string; role?: Role }
  ): Promise<ForumPost> {
    void _author;
    return apiRequest<ForumPost>("/api/forum/posts", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async updatePostStatus(id: string, status: ForumPostStatus): Promise<ForumPost> {
    return apiRequest<ForumPost>(`/api/forum/posts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async getComments(postId: string, includeHidden = false): Promise<ForumComment[]> {
    const qs = includeHidden ? "?includeHidden=true" : "";
    const res = await apiRequest<ForumComment[]>(
      `/api/forum/posts/${encodeURIComponent(postId)}/comments${qs}`
    );
    return Array.isArray(res) ? res : [];
  }

  async createComment(
    dto: CreateForumCommentDTO,
    _author: { id: string; name: string; role?: Role }
  ): Promise<ForumComment> {
    void _author;
    return apiRequest<ForumComment>(
      `/api/forum/posts/${encodeURIComponent(dto.postId)}/comments`,
      {
        method: "POST",
        body: JSON.stringify({ content: dto.content }),
      }
    );
  }

  async getReports(filters?: {
    status?: ModerationReportStatus;
    targetType?: "POST" | "COMMENT";
  }): Promise<ForumReport[]> {
    const qs = new URLSearchParams();
    if (filters?.status) qs.set("status", filters.status);
    if (filters?.targetType) qs.set("targetType", filters.targetType);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await apiRequest<ForumModerationQueuePayload>(`/api/forum/report${suffix}`);
    return Array.isArray(res?.reports) ? res.reports : [];
  }

  async reportContent(
    dto: ReportForumContentDTO,
    _reporter: { id: string; name: string }
  ): Promise<ForumReport> {
    void _reporter;
    return apiRequest<ForumReport>("/api/forum/report", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async moderateContent(
    reportId: string,
    action: ModerationAction,
    _moderator: { id: string; name: string },
    note?: string
  ): Promise<ForumReport> {
    void _moderator;
    return apiRequest<ForumReport>(
      `/api/forum/report/${encodeURIComponent(reportId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ action, note }),
      }
    );
  }

  async getAuditLogs(): Promise<ModerationAuditLog[]> {
    const res = await apiRequest<ForumModerationQueuePayload>("/api/forum/report");
    return Array.isArray(res?.auditLogs) ? res.auditLogs : [];
  }

  async getModerationAuditLogs(reportId?: string): Promise<ModerationAuditLog[]> {
    const qs = reportId ? `?reportId=${encodeURIComponent(reportId)}` : "";
    const res = await apiRequest<ForumModerationQueuePayload>(`/api/forum/report${qs}`);
    return Array.isArray(res?.auditLogs) ? res.auditLogs : [];
  }
}

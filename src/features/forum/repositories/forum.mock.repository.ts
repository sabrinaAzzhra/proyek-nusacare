import { IForumRepository } from "./forum.repository";
import { mockStore } from "@/lib/data/mockStore";
import {
  ForumPost,
  ForumComment,
  ForumReport,
  ModerationAuditLog,
  ForumCategory,
  ForumPostStatus,
  ModerationReportStatus,
  ModerationAction,
  CreateForumPostDTO,
  CreateForumCommentDTO,
  ReportForumContentDTO,
} from "@/types/forum";
import { Role } from "@/types/role";

export class ForumMockRepository implements IForumRepository {
  async getPosts(filters?: {
    category?: ForumCategory;
    incidentId?: string;
    search?: string;
    includeHidden?: boolean;
  }): Promise<ForumPost[]> {
    return mockStore.getForumPosts(filters);
  }

  async getPostById(id: string): Promise<ForumPost | null> {
    const post = mockStore.getForumPostById(id);
    return post || null;
  }

  async createPost(
    dto: CreateForumPostDTO,
    author: { id: string; name: string; role?: Role }
  ): Promise<ForumPost> {
    return mockStore.createForumPost(dto, author);
  }

  async updatePostStatus(id: string, status: ForumPostStatus): Promise<ForumPost> {
    return mockStore.updateForumPostStatus(id, status);
  }

  async getComments(postId: string, includeHidden = false): Promise<ForumComment[]> {
    return mockStore.getForumComments(postId, includeHidden);
  }

  async createComment(
    dto: CreateForumCommentDTO,
    author: { id: string; name: string; role?: Role }
  ): Promise<ForumComment> {
    return mockStore.createForumComment(dto, author);
  }

  async getReports(filters?: {
    status?: ModerationReportStatus;
    targetType?: "POST" | "COMMENT";
  }): Promise<ForumReport[]> {
    return mockStore.getForumReports(filters);
  }

  async reportContent(
    dto: ReportForumContentDTO,
    reporter: { id: string; name: string }
  ): Promise<ForumReport> {
    return mockStore.reportForumContent(dto, reporter);
  }

  async moderateContent(
    reportId: string,
    action: ModerationAction,
    moderator: { id: string; name: string },
    note?: string
  ): Promise<ForumReport> {
    return mockStore.moderateContent(reportId, action, moderator, note);
  }

  async getAuditLogs(): Promise<ModerationAuditLog[]> {
    return mockStore.getModerationAuditLogs();
  }

  async getModerationAuditLogs(reportId?: string): Promise<ModerationAuditLog[]> {
    return mockStore.getModerationAuditLogs(reportId);
  }
}

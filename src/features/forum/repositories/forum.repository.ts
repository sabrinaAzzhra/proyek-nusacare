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

export interface IForumRepository {
  getPosts(filters?: {
    category?: ForumCategory;
    incidentId?: string;
    search?: string;
    includeHidden?: boolean;
  }): Promise<ForumPost[]>;

  getPostById(id: string): Promise<ForumPost | null>;

  createPost(
    dto: CreateForumPostDTO,
    author: { id: string; name: string; role?: Role }
  ): Promise<ForumPost>;

  updatePostStatus(id: string, status: ForumPostStatus): Promise<ForumPost>;

  getComments(postId: string, includeHidden?: boolean): Promise<ForumComment[]>;

  createComment(
    dto: CreateForumCommentDTO,
    author: { id: string; name: string; role?: Role }
  ): Promise<ForumComment>;

  getReports(filters?: {
    status?: ModerationReportStatus;
    targetType?: "POST" | "COMMENT";
  }): Promise<ForumReport[]>;

  reportContent(
    dto: ReportForumContentDTO,
    reporter: { id: string; name: string }
  ): Promise<ForumReport>;

  moderateContent(
    reportId: string,
    action: ModerationAction,
    moderator: { id: string; name: string },
    note?: string
  ): Promise<ForumReport>;

  getAuditLogs(): Promise<ModerationAuditLog[]>;
  getModerationAuditLogs(reportId?: string): Promise<ModerationAuditLog[]>;
}

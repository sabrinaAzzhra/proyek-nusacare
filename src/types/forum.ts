import { Role } from "@/types/role";

export type ForumCategory =
  | "EDUKASI"
  | "KESIAPSIAGAAN"
  | "PENGALAMAN"
  | "DISKUSI_UMUM"
  | "LAPORAN_WARGA";

export type ForumPostStatus = "PUBLISHED" | "HIDDEN" | "REMOVED";
export type ForumCommentStatus = "PUBLISHED" | "HIDDEN" | "REMOVED";

export type ForumReportReason =
  | "SPAM"
  | "MISINFORMATION"
  | "PROVOCATION"
  | "OFFENSIVE"
  | "OTHER";

export type ModerationAction = "KEEP" | "HIDE" | "REMOVE" | "ESCALATE";

export type ModerationReportStatus =
  | "PENDING_REVIEW"
  | "KEPT"
  | "HIDDEN"
  | "REMOVED"
  | "ESCALATED";

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole?: Role;
  title: string;
  content: string;
  category: ForumCategory;
  incidentId?: string;
  incidentTitle?: string;
  attachments?: string[];
  commentsCount: number;
  upvotesCount?: number;
  likesCount?: number;
  isLikedByMe?: boolean;
  isCommentedByMe?: boolean;
  status: ForumPostStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ForumComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorRole?: Role;
  content: string;
  status: ForumCommentStatus;
  createdAt: string;
}

export interface ForumReport {
  id: string;
  targetType: "POST" | "COMMENT";
  targetId: string;
  postId: string;
  reportedContent: string;
  targetAuthorName: string;
  reporterId: string;
  reporterName: string;
  reason: ForumReportReason;
  reasonDetail?: string;
  status: ModerationReportStatus;
  moderatorId?: string;
  moderatorName?: string;
  moderatedAt?: string;
  moderationNote?: string;
  createdAt: string;
}

export interface ModerationAuditLog {
  id: string;
  reportId: string;
  targetType: "POST" | "COMMENT";
  targetId: string;
  moderatorId: string;
  moderatorName: string;
  action: ModerationAction;
  reason?: string;
  timestamp: string;
  previousStatus: string;
  newStatus: string;
}

export interface CreateForumPostDTO {
  title: string;
  content: string;
  category: ForumCategory;
  incidentId?: string;
  incidentTitle?: string;
  attachments?: string[];
}

export interface CreateForumCommentDTO {
  postId: string;
  content: string;
}

export interface ReportForumContentDTO {
  targetType: "POST" | "COMMENT";
  targetId: string;
  postId: string;
  reportedContent: string;
  targetAuthorName: string;
  reason: ForumReportReason;
  reasonDetail?: string;
}

export interface ModerateContentDTO {
  reportId: string;
  action: ModerationAction;
  note?: string;
}

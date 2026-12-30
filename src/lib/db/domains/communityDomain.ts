import { query } from "@/lib/db/mysql";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { insertRowIgnoreSafe, updateRowSafe, upsertRowSafe } from "@/lib/db/rowHelpers";
import { AuthenticatedDbUser, parseJsonSafe } from "@/lib/api/http";
import {
  AlertUrgency,
  CreateEmergencyAlertDTO,
  EmergencyAlert,
  EmergencyAlertStatus,
} from "@/types/alerts";
import {
  CreateNotificationDTO,
  ExternalSourceSyncLog,
  NotificationDeliveryLog,
  NotificationPreference,
  NotificationPriority,
} from "@/types/notifications";
import { Scope } from "@/types/role";
import {
  ForumReport,
  ForumReportReason,
  ModerationAction,
  ModerationAuditLog,
  ModerationReportStatus,
} from "@/types/forum";
import { isoString, parseArray } from "./shared";

function mapForumPostRow(
  r: Record<string, unknown>,
  likedIds: Set<string>,
  commentedIds: Set<string> = new Set<string>()
) {
  const id = String(r.id);
  return {
    id,
    authorId: String(r.author_id || "user-1"),
    authorName: String(r.author_name || "Warga NusaCare"),
    authorRole: String(r.author_role || "user"),
    title: String(r.title || ""),
    content: String(r.content || ""),
    category: String(r.category || "DISKUSI_UMUM"),
    incidentId: r.incident_id ? String(r.incident_id) : undefined,
    incidentTitle: r.incident_title ? String(r.incident_title) : undefined,
    locationTag: String(r.location_tag || ""),
    attachmentName: r.attachment_name ? String(r.attachment_name) : undefined,
    attachments: parseArray<string>(r.attachments_json),
    isOfficial: r.is_official === 1 || r.is_official === true,
    officialSource: r.official_source ? String(r.official_source) : undefined,
    upvotesCount: Number(r.upvotes || 0),
    likesCount: Number(r.upvotes || 0),
    commentsCount: Number(r.comments_count || 0),
    isLikedByMe: likedIds.has(id),
    isCommentedByMe: commentedIds.has(id),
    status: String(r.status || "PUBLISHED"),
    createdAt: isoString(r.created_at),
    updatedAt: isoString(r.updated_at || r.created_at),
  };
}

function mapForumCommentRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    postId: String(r.post_id),
    authorId: String(r.author_id),
    authorName: String(r.author_name || "Warga"),
    authorRole: String(r.author_role || "user"),
    content: String(r.content || ""),
    status: String(r.status || "PUBLISHED"),
    createdAt: isoString(r.created_at),
  };
}

const FORUM_CATEGORY_ALIASES: Record<string, string[]> = {
  EDUKASI: ["EDUKASI", "INFO_RESMI"],
  KESIAPSIAGAAN: ["KESIAPSIAGAAN", "TANYA_WILAYAH"],
  PENGALAMAN: ["PENGALAMAN", "KOORDINASI_RELAWAN"],
  DISKUSI_UMUM: ["DISKUSI_UMUM", "INFO_JALUR", "KOORDINASI_RELAWAN", "TANYA_WILAYAH", "INFO_RESMI"],
  LAPORAN_WARGA: ["LAPORAN_WARGA", "KEBUTUHAN_POSKO"],
  INFO_JALUR: ["INFO_JALUR", "KESIAPSIAGAAN"],
  KEBUTUHAN_POSKO: ["KEBUTUHAN_POSKO", "LAPORAN_WARGA"],
  TANYA_WILAYAH: ["TANYA_WILAYAH", "KESIAPSIAGAAN"],
  INFO_RESMI: ["INFO_RESMI", "EDUKASI"],
  KOORDINASI_RELAWAN: ["KOORDINASI_RELAWAN", "PENGALAMAN"],
};

export async function listForumPosts(params?: {
  category?: string;
  incidentId?: string;
  authorId?: string;
  search?: string;
  currentUserId?: string;
  includeHidden?: boolean;
}) {
  await ensureUserSchemaReady();
  const sql = params?.includeHidden
    ? "SELECT * FROM forum_posts WHERE (status IS NULL OR status != 'REMOVED') ORDER BY is_official DESC, created_at DESC"
    : "SELECT * FROM forum_posts WHERE (status IS NULL OR status = 'PUBLISHED') ORDER BY is_official DESC, created_at DESC";
  const rows = await query<Record<string, unknown>[]>(sql);

  const likedIds = new Set<string>();
  const commentedIds = new Set<string>();
  if (params?.currentUserId) {
    const [likes, comments] = await Promise.all([
      query<{ post_id: string }[]>(
        "SELECT post_id FROM forum_likes WHERE user_id = ?",
        [params.currentUserId]
      ),
      query<{ post_id: string }[]>(
        "SELECT DISTINCT post_id FROM forum_comments WHERE author_id = ? AND (status IS NULL OR status != 'REMOVED')",
        [params.currentUserId]
      ),
    ]);
    for (const l of likes) likedIds.add(String(l.post_id));
    for (const c of comments) commentedIds.add(String(c.post_id));
  }

  let items = rows.map((r) => mapForumPostRow(r, likedIds, commentedIds));

  if (params?.category && params.category !== "ALL" && params.category !== "SEMUA") {
    const requested = params.category.toUpperCase();
    const accepted = FORUM_CATEGORY_ALIASES[requested] || [requested];
    items = items.filter((p) => {
      const cat = p.category.toUpperCase();
      return cat === requested || accepted.includes(cat);
    });
  }
  if (params?.incidentId) {
    items = items.filter((p) => p.incidentId === params.incidentId);
  }
  if (params?.authorId) {
    items = items.filter((p) => p.authorId === params.authorId);
  }
  if (params?.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.locationTag.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getForumPostDetail(
  postId: string,
  currentUserId?: string,
  includeHidden = false
) {
  await ensureUserSchemaReady();
  const postSql = includeHidden
    ? "SELECT * FROM forum_posts WHERE id = ? AND (status IS NULL OR status != 'REMOVED') LIMIT 1"
    : "SELECT * FROM forum_posts WHERE id = ? AND (status IS NULL OR status = 'PUBLISHED') LIMIT 1";
  const rows = await query<Record<string, unknown>[]>(postSql, [postId]);
  if (rows.length === 0) return null;

  const likedIds = new Set<string>();
  const commentedIds = new Set<string>();
  if (currentUserId) {
    const [likes, userComments] = await Promise.all([
      query<{ post_id: string }[]>(
        "SELECT post_id FROM forum_likes WHERE post_id = ? AND user_id = ?",
        [postId, currentUserId]
      ),
      query<{ post_id: string }[]>(
        "SELECT post_id FROM forum_comments WHERE post_id = ? AND author_id = ? AND (status IS NULL OR status != 'REMOVED') LIMIT 1",
        [postId, currentUserId]
      ),
    ]);
    if (likes.length > 0) likedIds.add(postId);
    if (userComments.length > 0) commentedIds.add(postId);
  }

  const commentSql = includeHidden
    ? "SELECT * FROM forum_comments WHERE post_id = ? AND (status IS NULL OR status != 'REMOVED') ORDER BY created_at ASC"
    : "SELECT * FROM forum_comments WHERE post_id = ? AND (status IS NULL OR status = 'PUBLISHED') ORDER BY created_at ASC";
  const commentRows = await query<Record<string, unknown>[]>(commentSql, [postId]);

  return {
    post: mapForumPostRow(rows[0], likedIds, commentedIds),
    comments: commentRows.map(mapForumCommentRow),
  };
}

export async function createForumPost(
  user: AuthenticatedDbUser,
  body: {
    title: string;
    content: string;
    category: string;
    incidentId?: string;
    incidentTitle?: string;
    locationTag?: string;
    attachmentName?: string;
    attachments?: string[];
  }
) {
  await ensureUserSchemaReady();
  const id = `post-${Date.now()}`;
  await insertRowIgnoreSafe("forum_posts", {
    id,
    author_id: user.id,
    author_name: user.name,
    author_role: user.role,
    title: body.title.trim(),
    content: body.content.trim(),
    category: (body.category || "DISKUSI_UMUM").toUpperCase(),
    incident_id: body.incidentId || null,
    incident_title: body.incidentTitle || null,
    location_tag: body.locationTag?.trim() || user.location || "",
    attachment_name: body.attachmentName || null,
    attachments_json: JSON.stringify(body.attachments || []),
    upvotes: 0,
    comments_count: 0,
    is_official: 0,
    status: "PUBLISHED",
  });

  const detail = await getForumPostDetail(id, user.id);
  return detail?.post || null;
}

export async function updateForumPost(
  postId: string,
  user: AuthenticatedDbUser,
  body: { title?: string; content?: string; category?: string }
) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_posts WHERE id = ? LIMIT 1",
    [postId]
  );
  if (rows.length === 0) return { error: "Postingan tidak ditemukan", status: 404 as const };
  if (String(rows[0].author_id) !== user.id && user.role !== "admin") {
    return { error: "Anda hanya dapat mengubah postingan milik sendiri.", status: 403 as const };
  }

  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title.trim();
  if (body.content !== undefined) updates.content = body.content.trim();
  if (body.category !== undefined) updates.category = body.category.toUpperCase();

  await updateRowSafe("forum_posts", "id", postId, updates);
  const detail = await getForumPostDetail(postId, user.id);
  return { post: detail?.post };
}

export async function deleteForumPost(postId: string, user: AuthenticatedDbUser) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_posts WHERE id = ? LIMIT 1",
    [postId]
  );
  if (rows.length === 0) return { error: "Postingan tidak ditemukan", status: 404 as const };
  if (String(rows[0].author_id) !== user.id && user.role !== "admin") {
    return { error: "Anda hanya dapat menghapus postingan milik sendiri.", status: 403 as const };
  }
  await updateRowSafe("forum_posts", "id", postId, { status: "REMOVED" });
  return { deleted: true };
}

export async function toggleForumLike(postId: string, userId: string) {
  await ensureUserSchemaReady();
  const postRows = await query<{ id: string }[]>(
    "SELECT id FROM forum_posts WHERE id = ? AND (status IS NULL OR status != 'REMOVED') LIMIT 1",
    [postId]
  );
  if (postRows.length === 0) return null;

  const existing = await query<{ id: string }[]>(
    "SELECT id FROM forum_likes WHERE post_id = ? AND user_id = ? LIMIT 1",
    [postId, userId]
  );

  let liked = false;
  if (existing.length > 0) {
    await query("DELETE FROM forum_likes WHERE post_id = ? AND user_id = ?", [postId, userId]);
  } else {
    liked = true;
    await insertRowIgnoreSafe("forum_likes", {
      id: `flk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      post_id: postId,
      user_id: userId,
    });
  }

  const countRows = await query<{ cnt: number }[]>(
    "SELECT COUNT(*) AS cnt FROM forum_likes WHERE post_id = ?",
    [postId]
  );
  const likesCount = Number(countRows[0]?.cnt || 0);
  await updateRowSafe("forum_posts", "id", postId, { upvotes: likesCount });

  return { postId, liked, likesCount };
}

export async function addForumComment(
  postId: string,
  user: AuthenticatedDbUser,
  content: string
) {
  await ensureUserSchemaReady();
  const postRows = await query<{ id: string }[]>(
    "SELECT id FROM forum_posts WHERE id = ? AND (status IS NULL OR status = 'PUBLISHED') LIMIT 1",
    [postId]
  );
  if (postRows.length === 0) return null;

  const id = `cmt-${Date.now()}`;
  await insertRowIgnoreSafe("forum_comments", {
    id,
    post_id: postId,
    author_id: user.id,
    author_name: user.name,
    author_role: user.role,
    content: content.trim(),
    status: "PUBLISHED",
  });

  const countRows = await query<{ cnt: number }[]>(
    "SELECT COUNT(*) AS cnt FROM forum_comments WHERE post_id = ? AND (status IS NULL OR status = 'PUBLISHED')",
    [postId]
  );
  await updateRowSafe("forum_posts", "id", postId, {
    comments_count: Number(countRows[0]?.cnt || 0),
  });

  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_comments WHERE id = ? LIMIT 1",
    [id]
  );
  return mapForumCommentRow(rows[0]);
}

export async function deleteForumComment(
  commentId: string,
  user: AuthenticatedDbUser
) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_comments WHERE id = ? LIMIT 1",
    [commentId]
  );
  if (rows.length === 0) return { error: "Komentar tidak ditemukan", status: 404 as const };
  if (String(rows[0].author_id) !== user.id && user.role !== "admin") {
    return { error: "Anda hanya dapat menghapus komentar milik sendiri.", status: 403 as const };
  }

  await updateRowSafe("forum_comments", "id", commentId, { status: "REMOVED" });
  const postId = String(rows[0].post_id);
  const countRows = await query<{ cnt: number }[]>(
    "SELECT COUNT(*) AS cnt FROM forum_comments WHERE post_id = ? AND (status IS NULL OR status = 'PUBLISHED')",
    [postId]
  );
  await updateRowSafe("forum_posts", "id", postId, {
    comments_count: Number(countRows[0]?.cnt || 0),
  });
  return { deleted: true };
}

export async function updateForumPostStatusInDb(
  postId: string,
  status: "PUBLISHED" | "HIDDEN" | "REMOVED",
  moderator?: { id: string; name: string; role?: string }
) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_posts WHERE id = ? LIMIT 1",
    [postId]
  );
  if (rows.length === 0) return null;
  const previousStatus = String(rows[0].status || "PUBLISHED");

  await updateRowSafe("forum_posts", "id", postId, { status });
  if (moderator) {
    await insertRowIgnoreSafe("audit_logs", {
      id: `aud-fps-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date(),
      actor_id: moderator.id,
      actor_name: moderator.name,
      actor_role: moderator.role || "officer",
      action: "FORUM_POST_STATUS_UPDATED",
      object_type: "FORUM_POST",
      object_id: postId,
      old_value: previousStatus,
      new_value: status,
      result: "SUCCESS",
    });
  }

  const detail = await getForumPostDetail(postId, moderator?.id, true);
  return detail?.post || null;
}

export async function createForumModerationReport(
  user: AuthenticatedDbUser,
  body: {
    targetType: "POST" | "COMMENT";
    targetId: string;
    postId?: string;
    reason: string;
    reasonDetail?: string;
    reportedContent?: string;
    targetAuthorName?: string;
  }
): Promise<ForumReport> {
  await ensureUserSchemaReady();
  let reportedContent = body.reportedContent?.trim() || "";
  let targetAuthorName = body.targetAuthorName?.trim() || "";
  let resolvedPostId = body.postId || body.targetId;

  if (body.targetType === "POST") {
    const pRows = await query<Record<string, unknown>[]>(
      "SELECT id, title, content, author_name FROM forum_posts WHERE id = ? LIMIT 1",
      [body.targetId]
    );
    if (pRows.length > 0) {
      resolvedPostId = String(pRows[0].id);
      if (!reportedContent) {
        reportedContent = `${String(pRows[0].title || "")}: ${String(pRows[0].content || "")}`.trim();
      }
      if (!targetAuthorName) {
        targetAuthorName = String(pRows[0].author_name || "Warga NusaCare");
      }
    }
  } else if (body.targetType === "COMMENT") {
    const cRows = await query<Record<string, unknown>[]>(
      "SELECT id, post_id, content, author_name FROM forum_comments WHERE id = ? LIMIT 1",
      [body.targetId]
    );
    if (cRows.length > 0) {
      resolvedPostId = String(cRows[0].post_id || resolvedPostId);
      if (!reportedContent) reportedContent = String(cRows[0].content || "");
      if (!targetAuthorName) targetAuthorName = String(cRows[0].author_name || "Warga NusaCare");
    }
  }

  const id = `frp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const createdAt = new Date();
  await insertRowIgnoreSafe("forum_reports", {
    id,
    target_type: body.targetType,
    target_id: body.targetId,
    post_id: resolvedPostId,
    reported_content: reportedContent,
    target_author_name: targetAuthorName || "Warga NusaCare",
    reporter_id: user.id,
    reporter_name: user.name,
    reason: body.reason,
    reason_detail: body.reasonDetail || "",
    status: "PENDING_REVIEW",
    created_at: createdAt,
  });

  return {
    id,
    targetType: body.targetType,
    targetId: body.targetId,
    postId: resolvedPostId,
    reportedContent,
    targetAuthorName: targetAuthorName || "Warga NusaCare",
    reporterId: user.id,
    reporterName: user.name,
    reason: body.reason as ForumReportReason,
    reasonDetail: body.reasonDetail || undefined,
    status: "PENDING_REVIEW",
    createdAt: createdAt.toISOString(),
  };
}

function parseModerationAuditNewValue(raw: unknown): {
  status?: string;
  targetType?: "POST" | "COMMENT";
  targetId?: string;
  note?: string;
  moderatorId?: string;
  moderatorName?: string;
  moderatedAt?: string;
} {
  if (!raw || typeof raw !== "string") return {};
  return parseJsonSafe(raw, {});
}

export async function listForumModerationAuditLogs(reportId?: string): Promise<ModerationAuditLog[]> {
  await ensureUserSchemaReady();
  const sql = reportId
    ? "SELECT * FROM audit_logs WHERE object_type = 'FORUM_REPORT' AND object_id = ? ORDER BY timestamp DESC LIMIT 100"
    : "SELECT * FROM audit_logs WHERE object_type = 'FORUM_REPORT' ORDER BY timestamp DESC LIMIT 100";
  const rows = await query<Record<string, unknown>[]>(sql, reportId ? [reportId] : []);

  return rows.map((r) => {
    const parsed = parseModerationAuditNewValue(r.new_value);
    const rawAction = String(r.action || "").replace("FORUM_MODERATION_", "");
    const action = (["KEEP", "HIDE", "REMOVE", "ESCALATE"].includes(rawAction)
      ? rawAction
      : "KEEP") as ModerationAction;
    return {
      id: String(r.id),
      reportId: String(r.object_id),
      targetType: parsed.targetType || "POST",
      targetId: parsed.targetId || String(r.object_id),
      moderatorId: String(r.actor_id || parsed.moderatorId || ""),
      moderatorName: String(r.actor_name || parsed.moderatorName || "Petugas"),
      action,
      reason: parsed.note,
      timestamp: isoString(r.timestamp),
      previousStatus: String(r.old_value || "PENDING_REVIEW"),
      newStatus: String(parsed.status || "KEPT"),
    };
  });
}

export async function listForumModerationReports(filters?: {
  status?: ModerationReportStatus;
  targetType?: "POST" | "COMMENT";
}): Promise<ForumReport[]> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_reports ORDER BY created_at DESC"
  );
  const auditLogs = await listForumModerationAuditLogs();
  const latestAuditByReport = new Map<string, ModerationAuditLog>();
  for (const log of auditLogs) {
    if (!latestAuditByReport.has(log.reportId)) {
      latestAuditByReport.set(log.reportId, log);
    }
  }

  let items: ForumReport[] = rows.map((r) => {
    const id = String(r.id);
    const latest = latestAuditByReport.get(id);
    return {
      id,
      targetType: (String(r.target_type || "POST").toUpperCase() === "COMMENT"
        ? "COMMENT"
        : "POST") as "POST" | "COMMENT",
      targetId: String(r.target_id),
      postId: String(r.post_id || r.target_id),
      reportedContent: String(r.reported_content || ""),
      targetAuthorName: String(r.target_author_name || "Warga NusaCare"),
      reporterId: String(r.reporter_id || ""),
      reporterName: String(r.reporter_name || "Warga"),
      reason: String(r.reason || "OTHER") as ForumReportReason,
      reasonDetail: r.reason_detail ? String(r.reason_detail) : undefined,
      status: String(r.status || "PENDING_REVIEW").toUpperCase() as ModerationReportStatus,
      moderatorId: latest?.moderatorId,
      moderatorName: latest?.moderatorName,
      moderatedAt: latest?.timestamp,
      moderationNote: latest?.reason,
      createdAt: isoString(r.created_at),
    };
  });

  if (filters?.status) {
    items = items.filter((r) => r.status === filters.status);
  }
  if (filters?.targetType) {
    items = items.filter((r) => r.targetType === filters.targetType);
  }
  return items;
}

export async function moderateForumReportInDb(
  reportId: string,
  action: ModerationAction,
  moderator: { id: string; name: string; role?: string },
  note?: string
): Promise<ForumReport | null> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM forum_reports WHERE id = ? LIMIT 1",
    [reportId]
  );
  if (rows.length === 0) return null;

  const row = rows[0];
  const prevStatus = String(row.status || "PENDING_REVIEW");
  const targetType = String(row.target_type || "POST").toUpperCase() === "COMMENT" ? "COMMENT" : "POST";
  const targetId = String(row.target_id);
  const postId = String(row.post_id || row.target_id);

  const reportStatusMap: Record<ModerationAction, ModerationReportStatus> = {
    KEEP: "KEPT",
    HIDE: "HIDDEN",
    REMOVE: "REMOVED",
    ESCALATE: "ESCALATED",
  };
  const nextReportStatus = reportStatusMap[action];
  const moderatedAt = new Date();

  await updateRowSafe("forum_reports", "id", reportId, {
    status: nextReportStatus,
  });

  if (action === "HIDE" || action === "REMOVE" || action === "KEEP") {
    const nextContentStatus =
      action === "KEEP" ? "PUBLISHED" : action === "HIDE" ? "HIDDEN" : "REMOVED";
    if (targetType === "POST") {
      await updateRowSafe("forum_posts", "id", targetId, { status: nextContentStatus });
    } else {
      await updateRowSafe("forum_comments", "id", targetId, { status: nextContentStatus });
      const countRows = await query<{ cnt: number }[]>(
        "SELECT COUNT(*) AS cnt FROM forum_comments WHERE post_id = ? AND (status IS NULL OR status = 'PUBLISHED')",
        [postId]
      );
      await updateRowSafe("forum_posts", "id", postId, {
        comments_count: Number(countRows[0]?.cnt || 0),
      });
    }
  }

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-fmod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: moderatedAt,
    actor_id: moderator.id,
    actor_name: moderator.name,
    actor_role: moderator.role || "officer",
    action: `FORUM_MODERATION_${action}`,
    object_type: "FORUM_REPORT",
    object_id: reportId,
    old_value: prevStatus,
    new_value: JSON.stringify({
      status: nextReportStatus,
      targetType,
      targetId,
      note: note?.trim() || undefined,
      moderatorId: moderator.id,
      moderatorName: moderator.name,
      moderatedAt: moderatedAt.toISOString(),
    }),
    result: "SUCCESS",
  });

  const updatedList = await listForumModerationReports();
  return updatedList.find((r) => r.id === reportId) || null;
}

// =========================================================================
// NOTIFICATIONS & ALERTS
// =========================================================================

function mapNotificationRow(r: Record<string, unknown>) {
  const status = String(r.status || "UNREAD").toUpperCase();
  const scope = parseJsonSafe<Scope | undefined>(r.scope_json, undefined);
  return {
    id: String(r.id),
    userId: String(r.user_id),
    recipientRole: r.recipient_role ? String(r.recipient_role) : undefined,
    category: String(r.category || "Incident"),
    priority: (String(r.priority || "MEDIUM").toUpperCase() as NotificationPriority),
    source: r.source_name ? String(r.source_name) : undefined,
    externalId: r.external_id ? String(r.external_id) : undefined,
    scope,
    title: String(r.title),
    message: String(r.message),
    status,
    read: status !== "UNREAD",
    isRead: status !== "UNREAD",
    sourceType: String(r.source_type || "incident"),
    sourceId: String(r.source_id || ""),
    deepLink: String(r.deep_link || "/app"),
    createdAt: isoString(r.created_at),
    readAt: r.read_at ? isoString(r.read_at) : undefined,
    archivedAt: r.archived_at ? isoString(r.archived_at) : undefined,
  };
}

export async function listUserNotifications(
  userId: string,
  params?: { status?: string; category?: string }
) {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
    [userId]
  );

  let items = rows.map(mapNotificationRow);
  const unreadCount = items.filter((n) => n.status === "UNREAD").length;

  if (params?.status && params.status !== "ALL") {
    const st = params.status.toUpperCase();
    if (st === "ACTIVE" || st === "AKTIF") {
      items = items.filter((n) => n.status !== "ARCHIVED");
    } else {
      items = items.filter((n) => n.status === st);
    }
  }
  if (params?.category && params.category !== "ALL" && params.category !== "Semua") {
    items = items.filter((n) => n.category.toLowerCase() === params.category!.toLowerCase());
  }

  return { items, unreadCount };
}

export async function updateNotificationStatus(
  id: string,
  userId: string,
  status: "UNREAD" | "READ" | "ARCHIVED"
) {
  await ensureUserSchemaReady();
  await query("UPDATE notifications SET status = ?, read_at = COALESCE(?, read_at), archived_at = ? WHERE id = ? AND user_id = ?", [
    status,
    status === "READ" ? new Date() : null,
    status === "ARCHIVED" ? new Date() : null,
    id,
    userId,
  ]);
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM notifications WHERE id = ? AND user_id = ? LIMIT 1",
    [id, userId]
  );
  return rows.length > 0 ? mapNotificationRow(rows[0]) : null;
}

export async function createUserNotification(dto: CreateNotificationDTO) {
  await ensureUserSchemaReady();
  const id = `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date();
  await insertRowIgnoreSafe("notifications", {
    id,
    user_id: dto.userId,
    recipient_role: dto.recipientRole || "user",
    category: dto.category,
    priority: dto.priority || "MEDIUM",
    source_name: dto.source || "NusaCare System",
    external_id: dto.externalId || null,
    scope_json: dto.scope ? JSON.stringify(dto.scope) : null,
    title: dto.title.trim(),
    message: dto.message.trim(),
    status: "UNREAD",
    source_type: dto.sourceType || "system",
    source_id: dto.sourceId || "",
    deep_link: dto.deepLink || "/app",
    created_at: now,
  });

  await insertRowIgnoreSafe("notification_logs", {
    id: `nlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    notification_id: id,
    recipient_id: dto.userId,
    recipient_email: "",
    channel: "IN_APP",
    provider: "in_app",
    status: "SENT",
    created_at: now,
  });

  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM notifications WHERE id = ? LIMIT 1",
    [id]
  );
  return rows.length > 0 ? mapNotificationRow(rows[0]) : null;
}

export async function markAllNotificationsRead(userId: string) {
  await ensureUserSchemaReady();
  await query(
    "UPDATE notifications SET status = 'READ', read_at = NOW() WHERE user_id = ? AND status = 'UNREAD'",
    [userId]
  );
  return { updated: true };
}

export async function deleteNotification(id: string, userId: string) {
  await ensureUserSchemaReady();
  await query("DELETE FROM notifications WHERE id = ? AND user_id = ?", [id, userId]);
  return { deleted: true };
}

export async function markEmergencyAlertSeen(alertId: string, userId = "user-1") {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM emergency_alerts WHERE id = ? LIMIT 1",
    [alertId]
  );
  if (rows.length === 0) return null;

  const seenBy = parseArray<string>(rows[0].seen_by_json);
  let seenCount = Number(rows[0].seen_count || 0);
  if (!seenBy.includes(userId)) {
    seenBy.push(userId);
    seenCount += 1;
    await updateRowSafe("emergency_alerts", "id", alertId, {
      seen_by_json: JSON.stringify(seenBy),
      seen_count: seenCount,
    });
  }
  return { id: alertId, seenCount, seenBy };
}

function mapSeverityToUrgency(severity: unknown): AlertUrgency {
  const s = String(severity || "").toUpperCase();
  if (s === "CRITICAL" || s === "AWAS") return "CRITICAL";
  if (s === "DANGER" || s === "HIGH" || s === "SIAGA") return "HIGH";
  if (s === "INFO" || s === "LOW") return "LOW";
  return "MEDIUM";
}

function mapUrgencyToSeverityDb(urgency?: string): "INFO" | "WARNING" | "DANGER" | "CRITICAL" {
  const u = String(urgency || "HIGH").toUpperCase();
  if (u === "CRITICAL") return "CRITICAL";
  if (u === "HIGH") return "DANGER";
  if (u === "LOW") return "INFO";
  return "WARNING";
}

function mapUrgencyToAlertLevel(urgency?: string): "WASPADA" | "SIAGA" | "AWAS" {
  const u = String(urgency || "HIGH").toUpperCase();
  if (u === "CRITICAL") return "AWAS";
  if (u === "HIGH") return "SIAGA";
  return "WASPADA";
}

function mapEmergencyAlertRow(r: Record<string, unknown>): EmergencyAlert {
  const source = String(r.source || (r.is_bmkg ? "BMKG" : "INTERNAL")).toUpperCase() as
    | "BMKG"
    | "BNPB"
    | "BPBD"
    | "INTERNAL";
  const createdAt = isoString(r.created_at);
  const status = String(r.status || "SENT").toUpperCase() as EmergencyAlertStatus;
  const urgency = mapSeverityToUrgency(r.severity);

  return {
    id: String(r.id),
    incidentId: r.incident_id ? String(r.incident_id) : undefined,
    title: String(r.title || "Peringatan Darurat"),
    message: String(r.message || ""),
    targetArea: String(r.target_area || r.region || "Wilayah Indonesia"),
    urgency,
    status,
    authorId: source === "BMKG" ? "bmkg-official" : "officer-1",
    authorName:
      source === "BMKG"
        ? "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)"
        : "Petugas Pusat Komando BPBD",
    sourceReportId: r.source_report_id ? String(r.source_report_id) : undefined,
    source,
    alertLevel: (String(r.alert_level || mapUrgencyToAlertLevel(urgency)) as "WASPADA" | "SIAGA" | "AWAS"),
    actionLabel: r.action_label ? String(r.action_label) : "Instruksi Evakuasi",
    actionUrl: r.action_url ? String(r.action_url) : undefined,
    validPeriod: r.valid_period ? String(r.valid_period) : undefined,
    sourceUrl: r.source_url ? String(r.source_url) : undefined,
    externalId: r.external_id ? String(r.external_id) : undefined,
    isBmkg: Boolean(r.is_bmkg) || source === "BMKG",
    seenBy: parseArray<string>(r.seen_by_json),
    seenCount: Number(r.seen_count || 0),
    sentAt: status === "SENT" || status === "UPDATED" ? createdAt : undefined,
    resolvedAt: status === "RESOLVED" ? isoString(r.updated_at || r.expires_at || r.created_at) : undefined,
    createdAt,
  };
}

export type DbEmergencyAlertItem = EmergencyAlert;

export async function listEmergencyAlerts(filters?: {
  incidentId?: string;
  status?: string;
  urgency?: string;
}): Promise<EmergencyAlert[]> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM emergency_alerts ORDER BY created_at DESC"
  );
  let items = rows.map(mapEmergencyAlertRow);
  if (filters?.incidentId) {
    items = items.filter((a) => a.incidentId === filters.incidentId);
  }
  if (filters?.status) {
    items = items.filter((a) => a.status === filters.status!.toUpperCase());
  }
  if (filters?.urgency) {
    items = items.filter((a) => a.urgency === filters.urgency!.toUpperCase());
  }
  return items;
}

export async function getEmergencyAlertById(id: string): Promise<EmergencyAlert | null> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM emergency_alerts WHERE id = ? LIMIT 1",
    [id]
  );
  return rows.length > 0 ? mapEmergencyAlertRow(rows[0]) : null;
}

async function broadcastAlertNotifications(alert: EmergencyAlert) {
  const citizens = await query<{ id: string }[]>(
    "SELECT id FROM users WHERE role = 'user' AND is_active = 1 LIMIT 50"
  );
  const category = alert.isBmkg ? "BMKG Early Warning" : "BNPB/BPBD Information";
  for (const c of citizens) {
    await insertRowIgnoreSafe("notifications", {
      id: `notif-alt-${Date.now()}-${c.id}`,
      user_id: c.id,
      recipient_role: "user",
      category,
      priority: alert.urgency === "CRITICAL" ? "CRITICAL" : "HIGH",
      source_name: alert.authorName,
      title: alert.title,
      message: `${alert.targetArea}: ${alert.message.slice(0, 140)}`,
      status: "UNREAD",
      source_type: "alert",
      source_id: alert.id,
      deep_link: `/app/alerts/${alert.id}`,
    });
  }
}

export async function createEmergencyAlertInDb(
  dto: CreateEmergencyAlertDTO,
  officer: { id: string; name: string }
): Promise<EmergencyAlert> {
  await ensureUserSchemaReady();
  const id = `alt-${Date.now()}`;
  const status: EmergencyAlertStatus = dto.status || "DRAFT";
  const now = new Date();
  const severity = mapUrgencyToSeverityDb(dto.urgency);
  const alertLevel = mapUrgencyToAlertLevel(dto.urgency);

  await insertRowIgnoreSafe("emergency_alerts", {
    id,
    incident_id: dto.incidentId || null,
    title: dto.title.trim(),
    message: dto.message.trim(),
    severity,
    alert_level: alertLevel,
    region: dto.targetArea.trim(),
    target_area: dto.targetArea.trim(),
    action_label: "Instruksi Evakuasi",
    action_url: `/app/evacuation?alertId=${id}`,
    is_active: status === "RESOLVED" ? 0 : 1,
    status,
    is_bmkg: 0,
    source: "INTERNAL",
    seen_by_json: JSON.stringify([]),
    seen_count: 0,
    created_at: now,
  });

  if (dto.incidentId && status === "SENT") {
    await updateRowSafe("incidents", "id", dto.incidentId, {
      is_emergency_alert: 1,
      emergency_alert_id: id,
    });
  }

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-alt-${Date.now()}`,
    timestamp: now,
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: "officer",
    action: "EMERGENCY_ALERT_CREATED",
    target_type: "emergency_alert",
    target_id: id,
    details: `${dto.title.trim()} (${status})`,
  });

  const created = (await getEmergencyAlertById(id))!;
  if (status === "SENT") {
    await broadcastAlertNotifications(created);
  }
  return created;
}

export async function updateEmergencyAlertInDb(
  id: string,
  payload: {
    action?: "approve" | "send" | "resolve";
    title?: string;
    message?: string;
    targetArea?: string;
    urgency?: AlertUrgency;
    status?: EmergencyAlertStatus;
    resolutionNote?: string;
  },
  officer: { id: string; name: string }
): Promise<EmergencyAlert | null> {
  await ensureUserSchemaReady();
  const existing = await getEmergencyAlertById(id);
  if (!existing) return null;

  const updates: Record<string, unknown> = {};
  if (payload.title !== undefined) updates.title = payload.title.trim();
  if (payload.message !== undefined) updates.message = payload.message.trim();
  if (payload.targetArea !== undefined) {
    updates.target_area = payload.targetArea.trim();
    updates.region = payload.targetArea.trim();
  }
  if (payload.urgency !== undefined) {
    updates.severity = mapUrgencyToSeverityDb(payload.urgency);
    updates.alert_level = mapUrgencyToAlertLevel(payload.urgency);
  }

  let nextStatus = payload.status || existing.status;
  if (payload.action === "approve") nextStatus = "APPROVED";
  if (payload.action === "send") nextStatus = "SENT";
  if (payload.action === "resolve") nextStatus = "RESOLVED";
  updates.status = nextStatus;

  if (nextStatus === "RESOLVED") {
    updates.is_active = 0;
    updates.expires_at = new Date();
  } else if (nextStatus === "SENT" || nextStatus === "UPDATED") {
    updates.is_active = 1;
  }

  await updateRowSafe("emergency_alerts", "id", id, updates);

  if (nextStatus === "SENT" && existing.incidentId) {
    await updateRowSafe("incidents", "id", existing.incidentId, {
      is_emergency_alert: 1,
      emergency_alert_id: id,
    });
  }

  await insertRowIgnoreSafe("audit_logs", {
    id: `aud-alt-upd-${Date.now()}`,
    timestamp: new Date(),
    actor_id: officer.id,
    actor_name: officer.name,
    actor_role: "officer",
    action: `EMERGENCY_ALERT_${nextStatus}`,
    target_type: "emergency_alert",
    target_id: id,
    details: payload.resolutionNote?.trim() || `${existing.title} -> ${nextStatus}`,
  });

  const updated = await getEmergencyAlertById(id);
  if (updated && payload.action === "send") {
    await broadcastAlertNotifications(updated);
  }
  return updated;
}

export async function upsertSyncedAlertsToDb(
  alerts: Array<{
    id: string;
    incidentId?: string;
    title: string;
    message: string;
    targetArea: string;
    urgency?: string;
    status?: string;
    authorId?: string;
    authorName?: string;
    source?: string;
    alertLevel?: string;
    actionLabel?: string;
    actionUrl?: string;
    validPeriod?: string;
    sourceUrl?: string;
    externalId?: string;
    createdAt?: string;
  }>
) {
  await ensureUserSchemaReady();
  for (const a of alerts) {
    const parsedTime = a.createdAt ? Date.parse(a.createdAt) : NaN;
    const createdAt = !Number.isNaN(parsedTime) ? new Date(parsedTime) : new Date();
    await upsertRowSafe("emergency_alerts", "id", {
      id: a.id,
      incident_id: a.incidentId || null,
      title: a.title,
      message: a.message,
      region: a.targetArea,
      target_area: a.targetArea,
      severity: mapUrgencyToSeverityDb(a.urgency),
      alert_level: a.alertLevel || "WASPADA",
      status: a.status || "SENT",
      source: a.source || "BMKG",
      is_bmkg: (a.source || "BMKG") === "BMKG" ? 1 : 0,
      is_active: a.status === "RESOLVED" ? 0 : 1,
      action_label: a.actionLabel || "Instruksi Evakuasi",
      action_url: a.actionUrl || `/app/evacuation?alertId=${a.id}`,
      valid_period: a.validPeriod || null,
      source_url: a.sourceUrl || null,
      external_id: a.externalId || a.id,
      created_at: createdAt,
    });
  }
}

export async function getDbNotificationPreferences(
  userId: string
): Promise<NotificationPreference> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM notification_preferences WHERE user_id = ? LIMIT 1",
    [userId]
  );
  if (rows.length === 0) {
    return {
      userId,
      inAppEnabled: true,
      emailEnabled: true,
      citizenReportEnabled: true,
      bmkgEnabled: true,
      bnpbBpbdEnabled: true,
      volunteerEnabled: true,
      systemEnabled: true,
    };
  }
  const r = rows[0];
  return {
    userId,
    inAppEnabled: r.in_app_enabled !== 0 && r.in_app_enabled !== false,
    emailEnabled: r.email_enabled !== 0 && r.email_enabled !== false,
    citizenReportEnabled: r.citizen_report_enabled !== 0 && r.citizen_report_enabled !== false,
    bmkgEnabled: r.bmkg_enabled !== 0 && r.bmkg_enabled !== false,
    bnpbBpbdEnabled: r.bnpb_bpbd_enabled !== 0 && r.bnpb_bpbd_enabled !== false,
    volunteerEnabled: r.volunteer_enabled !== 0 && r.volunteer_enabled !== false,
    systemEnabled: r.system_enabled !== 0 && r.system_enabled !== false,
    updatedAt: r.updated_at ? isoString(r.updated_at) : undefined,
  };
}

export async function upsertDbNotificationPreferences(
  pref: NotificationPreference
): Promise<NotificationPreference> {
  await ensureUserSchemaReady();
  await upsertRowSafe("notification_preferences", "user_id", {
    user_id: pref.userId,
    in_app_enabled: pref.inAppEnabled ? 1 : 0,
    email_enabled: pref.emailEnabled ? 1 : 0,
    citizen_report_enabled: pref.citizenReportEnabled ? 1 : 0,
    bmkg_enabled: pref.bmkgEnabled ? 1 : 0,
    bnpb_bpbd_enabled: pref.bnpbBpbdEnabled ? 1 : 0,
    volunteer_enabled: pref.volunteerEnabled ? 1 : 0,
    system_enabled: pref.systemEnabled ? 1 : 0,
  });
  return getDbNotificationPreferences(pref.userId);
}

export async function listDbNotificationLogs(limit = 50): Promise<NotificationDeliveryLog[]> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM notification_logs ORDER BY created_at DESC LIMIT ?",
    [limit]
  );
  return rows.map((r) => ({
    id: String(r.id),
    notificationId: String(r.notification_id),
    recipientId: String(r.recipient_id),
    recipientEmail: String(r.recipient_email || ""),
    channel: (String(r.channel || "EMAIL") as "IN_APP" | "EMAIL"),
    provider: (String(r.provider || "none") as NotificationDeliveryLog["provider"]),
    status: (String(r.status || "FAILED") as NotificationDeliveryLog["status"]),
    errorMessage: r.error_message ? String(r.error_message) : undefined,
    createdAt: isoString(r.created_at),
  }));
}

export async function insertDbExternalSourceLog(log: ExternalSourceSyncLog): Promise<void> {
  await ensureUserSchemaReady();
  await insertRowIgnoreSafe("external_source_logs", {
    id: log.id,
    source: log.source,
    status: log.status,
    records_fetched: log.recordsFetched,
    records_inserted: log.recordsInserted,
    notifications_sent: log.notificationsSent,
    error_message: log.errorMessage || null,
    synced_at: new Date(log.syncedAt || Date.now()),
  });
}

export async function listDbExternalSourceLogs(limit = 30): Promise<ExternalSourceSyncLog[]> {
  await ensureUserSchemaReady();
  const rows = await query<Record<string, unknown>[]>(
    "SELECT * FROM external_source_logs ORDER BY synced_at DESC LIMIT ?",
    [limit]
  );
  return rows.map((r) => ({
    id: String(r.id),
    source: String(r.source || "BMKG") as ExternalSourceSyncLog["source"],
    status: String(r.status || "UNAVAILABLE") as ExternalSourceSyncLog["status"],
    recordsFetched: Number(r.records_fetched || 0),
    recordsInserted: Number(r.records_inserted || 0),
    notificationsSent: Number(r.notifications_sent || 0),
    errorMessage: r.error_message ? String(r.error_message) : undefined,
    syncedAt: isoString(r.synced_at),
  }));
}

import { NextRequest } from "next/server";
import {
  apiFail,
  apiOk,
  authorizeDbUser,
  handleCorsOptions,
  resolveAuthenticatedUser,
} from "@/lib/api/http";
import {
  createForumModerationReport,
  listForumModerationAuditLogs,
  listForumModerationReports,
} from "@/lib/db/domains/communityDomain";
import { ModerationReportStatus } from "@/types/forum";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk mengakses antrean moderasi forum.", "UNAUTHORIZED", 401);
    }
    const canModerate =
      user.role === "admin" || authorizeDbUser(user, "forum.moderate").allowed;
    if (!canModerate) {
      return apiFail(
        "Hanya Officer atau Admin berwenang yang dapat melihat laporan moderasi forum.",
        "FORBIDDEN",
        403
      );
    }

    const sp = req.nextUrl.searchParams;
    const status = (sp.get("status") || undefined) as ModerationReportStatus | undefined;
    const targetTypeRaw = sp.get("targetType");
    const targetType =
      targetTypeRaw === "POST" || targetTypeRaw === "COMMENT" ? targetTypeRaw : undefined;
    const reportId = sp.get("reportId") || undefined;

    const [reports, auditLogs] = await Promise.all([
      listForumModerationReports({ status, targetType }),
      listForumModerationAuditLogs(reportId),
    ]);

    return apiOk(
      { reports, auditLogs },
      "Daftar laporan dan log moderasi forum dimuat.",
      { total: reports.length }
    );
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal memuat laporan moderasi forum",
      "INTERNAL_ERROR",
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      return apiFail("Silakan login untuk melaporkan konten.", "UNAUTHORIZED", 401);
    }

    const body = (await req.json().catch(() => ({}))) as {
      targetType?: "POST" | "COMMENT";
      targetId?: string;
      postId?: string;
      reason?: string;
      reasonDetail?: string;
      reportedContent?: string;
      targetAuthorName?: string;
    };

    if (!body.targetType || !body.targetId || !body.reason) {
      return apiFail("Data laporan moderasi tidak lengkap.", "VALIDATION_ERROR", 400);
    }

    const report = await createForumModerationReport(user, {
      targetType: body.targetType,
      targetId: body.targetId,
      postId: body.postId,
      reason: body.reason,
      reasonDetail: body.reasonDetail,
      reportedContent: body.reportedContent,
      targetAuthorName: body.targetAuthorName,
    });

    return apiOk(report, "Laporan moderasi diterima oleh tim NusaCare.", undefined, 201);
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Gagal mengirim laporan moderasi",
      "INTERNAL_ERROR",
      500
    );
  }
}

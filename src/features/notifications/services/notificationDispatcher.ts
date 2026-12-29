import {
  CreateNotificationDTO,
  NotificationCategory,
  NotificationDeliveryLog,
  NotificationItem,
  NotificationPreference,
  NotificationPriority,
} from "@/types/notifications";
import { Permission, Role, Scope } from "@/types/role";
import { evaluateAuthorization } from "@/config/permissions";
import { mockStore } from "@/lib/data/mockStore";
import { EmergencyAlert } from "@/types/alerts";
import { DisasterReport } from "@/types/reports";
import { VolunteerApplication, VolunteerCampaign } from "@/types/volunteers";
import { query } from "@/lib/db/mysql";
import { insertRowIgnoreSafe } from "@/lib/db/rowHelpers";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import nodemailer from "nodemailer";

export interface RecipientTarget {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
  scopes: Scope[];
  isActive: boolean;
}

export interface OfficialInfoEvent {
  id: string;
  externalId?: string;
  source: "BNPB" | "BPBD";
  title: string;
  message: string;
  region: string;
  disasterType?: string;
  priority?: NotificationPriority;
  sourceUrl?: string;
  publishedAt?: string;
}

function getAllCandidateActors(): RecipientTarget[] {
  const officers = mockStore.getAdminOfficers().map((o) => ({
    id: o.id,
    name: o.name,
    email: o.email,
    role: "officer" as Role,
    permissions: o.permissions as Permission[],
    scopes: o.scopes,
    isActive: o.status === "ACTIVE",
  }));

  const admins = mockStore
    .getAdminUsers()
    .filter((u) => u.role === "admin")
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: "admin" as Role,
      permissions: ["system_config.manage", "security.manage", "analytics.global.view", "audit.view"] as Permission[],
      scopes: [{ type: "national", name: "Nasional" }] as Scope[],
      isActive: u.status === "ACTIVE",
    }));

  // Ensure default Super Admin target always exists when seed list has only citizen demo rows
  if (admins.length === 0) {
    admins.push({
      id: "admin-1",
      name: "Super Admin NusaCare",
      email: "admin@nusacare.id",
      role: "admin",
      permissions: ["system_config.manage", "security.manage", "analytics.global.view", "audit.view"] as Permission[],
      scopes: [{ type: "national", name: "Nasional" }],
      isActive: true,
    });
  }

  const partners = mockStore.getPartners().map((p) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    role: "partner" as Role,
    permissions: p.permissions as Permission[],
    scopes: p.scopes,
    isActive: p.status === "ACTIVE",
  }));

  return [...officers, ...partners, ...admins];
}

function isPreferenceEnabledForCategory(
  pref: NotificationPreference,
  category: NotificationCategory
): boolean {
  switch (category) {
    case "Citizen Report":
    case "Report":
    case "Verification":
      return pref.citizenReportEnabled;
    case "BMKG Early Warning":
    case "Emergency":
      return pref.bmkgEnabled;
    case "BNPB/BPBD Information":
    case "Incident":
      return pref.bnpbBpbdEnabled;
    case "Volunteer Activity":
    case "Volunteer Application":
    case "Volunteer":
    case "Assignment":
      return pref.volunteerEnabled;
    case "System Notification":
      return pref.systemEnabled;
    default:
      return true;
  }
}

function buildNotificationEmailHtml(
  recipientName: string,
  notif: NotificationItem
): string {
  const safeName = recipientName || "Rekan NusaCare";
  const badgeColor =
    notif.priority === "CRITICAL"
      ? "#DC2626"
      : notif.priority === "HIGH"
      ? "#E83E8C"
      : "#3B82F6";

  return `<!DOCTYPE html>
<html lang="id">
<body style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F8FAFC;margin:0;padding:24px;color:#0F172A;">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:20px;border:1px solid #E2E8F0;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#E83E8C 0%,#A855F7 50%,#3B82F6 100%);padding:20px 24px;color:#FFFFFF;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">NusaCare Notification Center</p>
      <h2 style="margin:6px 0 0;font-size:18px;font-weight:800;">${notif.title}</h2>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 12px;font-size:13px;">Halo <strong>${safeName}</strong>,</p>
      <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeColor};color:#FFFFFF;font-size:11px;font-weight:700;">
        ${notif.category} • ${notif.priority || "MEDIUM"}
      </span>
      <p style="margin:14px 0;font-size:14px;line-height:1.6;color:#334155;">${notif.message}</p>
      <p style="margin:12px 0;font-size:12px;color:#64748B;">Sumber: ${notif.source || "Sistem NusaCare"}</p>
      <p style="margin-top:20px;font-size:11px;color:#94A3B8;border-top:1px solid #E2E8F0;padding-top:14px;">
        Notifikasi dikirim melalui sistem resmi NusaCare. Buka dashboard web untuk menindaklanjuti tautan terkait (${notif.deepLink}).
      </p>
    </div>
  </div>
</body>
</html>`;
}

async function persistNotificationToDb(notif: NotificationItem): Promise<void> {
  if (process.env.NODE_ENV === "test") return;
  try {
    await ensureUserSchemaReady();
    await insertRowIgnoreSafe("notifications", {
      id: notif.id,
      user_id: notif.userId,
      recipient_role: notif.recipientRole || null,
      category: notif.category,
      priority: notif.priority || "MEDIUM",
      source_name: notif.source || null,
      external_id: notif.externalId || null,
      scope_json: notif.scope ? JSON.stringify(notif.scope) : null,
      title: notif.title,
      message: notif.message,
      status: notif.status,
      source_type: notif.sourceType,
      source_id: notif.sourceId,
      deep_link: notif.deepLink,
      created_at: new Date(notif.createdAt),
    });
    await insertRowIgnoreSafe("notification_recipients", {
      id: `nrec-${notif.id}`,
      notification_id: notif.id,
      recipient_id: notif.userId,
      recipient_role: notif.recipientRole || "user",
      status: notif.status,
      created_at: new Date(notif.createdAt),
    });
  } catch {
    // Non-fatal if MySQL is offline in local frontend/test runtime
  }
}

async function persistDeliveryLogToDb(log: NotificationDeliveryLog): Promise<void> {
  if (process.env.NODE_ENV === "test") return;
  try {
    await ensureUserSchemaReady();
    await insertRowIgnoreSafe("notification_logs", {
      id: log.id,
      notification_id: log.notificationId,
      recipient_id: log.recipientId,
      recipient_email: log.recipientEmail,
      channel: log.channel,
      provider: log.provider,
      status: log.status,
      error_message: log.errorMessage || null,
      created_at: new Date(log.createdAt),
    });
  } catch {
    // Non-fatal when MySQL is stopped
  }
}

export async function sendNotificationEmail(
  notif: NotificationItem,
  recipientEmail: string,
  recipientName: string
): Promise<NotificationDeliveryLog> {
  const pref = mockStore.getNotificationPreference(notif.userId);
  if (!pref.emailEnabled || !isPreferenceEnabledForCategory(pref, notif.category)) {
    const skipped = mockStore.recordNotificationLog({
      notificationId: notif.id,
      recipientId: notif.userId,
      recipientEmail,
      channel: "EMAIL",
      provider: "none",
      status: "SKIPPED",
      errorMessage: "Dinonaktifkan oleh preferensi notifikasi penerima.",
    });
    return skipped;
  }

  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail =
    process.env.BREVO_SENDER_EMAIL?.trim() ||
    process.env.SMTP_FROM?.match(/<([^>]+)>/)?.[1] ||
    "noreply@nusacare.id";
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || "NusaCare Notification";

  if (brevoApiKey) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": brevoApiKey,
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: recipientEmail, name: recipientName || recipientEmail }],
          subject: `[NusaCare • ${notif.category}] ${notif.title}`,
          htmlContent: buildNotificationEmailHtml(recipientName, notif),
          textContent: `${notif.title}\n\n${notif.message}\n\nSumber: ${notif.source || "NusaCare"}`,
        }),
      });
      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`Brevo HTTP ${res.status}: ${errBody || res.statusText}`);
      }
      const sentLog = mockStore.recordNotificationLog({
        notificationId: notif.id,
        recipientId: notif.userId,
        recipientEmail,
        channel: "EMAIL",
        provider: "brevo",
        status: "SENT",
      });
      await persistDeliveryLogToDb(sentLog);
      return sentLog;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      const failLog = mockStore.recordNotificationLog({
        notificationId: notif.id,
        recipientId: notif.userId,
        recipientEmail,
        channel: "EMAIL",
        provider: "brevo",
        status: "FAILED",
        errorMessage,
      });
      await persistDeliveryLogToDb(failLog);
      // Email failure MUST NOT delete website notification — instead alert Super Admin!
      if (notif.category !== "System Notification") {
        await notifySuperAdminSystemAlert({
          externalId: `email-fail:${notif.id}`,
          title: "Gangguan Pengiriman Email Notifikasi",
          message: `Pengiriman email ke ${recipientEmail} untuk "${notif.title}" gagal (${errorMessage}). Notifikasi in-app tetap tersimpan.`,
          priority: "HIGH",
          source: "Email Dispatcher",
        });
      }
      return failLog;
    }
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (smtpHost || (gmailUser && gmailPass)) {
    try {
      const transporter = gmailUser && gmailPass
        ? nodemailer.createTransport({
            service: "gmail",
            auth: { user: gmailUser, pass: gmailPass },
          })
        : nodemailer.createTransport({
            host: smtpHost,
            port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 465,
            secure: process.env.SMTP_SECURE !== "false",
            auth: process.env.SMTP_USER
              ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
              : undefined,
          });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || `NusaCare <${gmailUser || senderEmail}>`,
        to: recipientEmail,
        subject: `[NusaCare • ${notif.category}] ${notif.title}`,
        text: `${notif.title}\n\n${notif.message}`,
        html: buildNotificationEmailHtml(recipientName, notif),
      });
      const sentLog = mockStore.recordNotificationLog({
        notificationId: notif.id,
        recipientId: notif.userId,
        recipientEmail,
        channel: "EMAIL",
        provider: "smtp",
        status: "SENT",
      });
      await persistDeliveryLogToDb(sentLog);
      return sentLog;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      const failLog = mockStore.recordNotificationLog({
        notificationId: notif.id,
        recipientId: notif.userId,
        recipientEmail,
        channel: "EMAIL",
        provider: "smtp",
        status: "FAILED",
        errorMessage,
      });
      await persistDeliveryLogToDb(failLog);
      if (notif.category !== "System Notification") {
        await notifySuperAdminSystemAlert({
          externalId: `email-fail:${notif.id}`,
          title: "Gangguan Pengiriman Email SMTP",
          message: `Gagal mengirim email SMTP ke ${recipientEmail}: ${errorMessage}. Notifikasi website tetap aktif.`,
          priority: "HIGH",
          source: "SMTP Dispatcher",
        });
      }
      return failLog;
    }
  }

  const unconfiguredLog = mockStore.recordNotificationLog({
    notificationId: notif.id,
    recipientId: notif.userId,
    recipientEmail,
    channel: "EMAIL",
    provider: "simulated",
    status: "SKIPPED",
    errorMessage: "Provider email (BREVO_API_KEY / SMTP) belum dikonfigurasi.",
  });
  await persistDeliveryLogToDb(unconfiguredLog);
  return unconfiguredLog;
}

export function resolveEligibleRecipients(params: {
  roles: Role[];
  permission?: string;
  targetScope?: Scope;
}): RecipientTarget[] {
  const candidates = getAllCandidateActors();
  return candidates.filter((actor) => {
    if (!actor.isActive) return false;
    if (!params.roles.includes(actor.role)) return false;

    const authRes = evaluateAuthorization({
      user: {
        id: actor.id,
        name: actor.name,
        email: actor.email,
        role: actor.role,
        permissions: actor.permissions,
        scopes: actor.scopes,
        isActive: actor.isActive,
      },
      role: actor.role,
      permission: params.permission,
      targetScope: params.targetScope,
    });
    return authRes.allowed;
  });
}

async function createAndDispatch(
  target: Pick<RecipientTarget, "id" | "name" | "email" | "role">,
  dto: Omit<CreateNotificationDTO, "userId" | "recipientRole">,
  sendEmail = true
): Promise<{ notification: NotificationItem; deduplicated: boolean }> {
  if (dto.externalId) {
    const existing = mockStore
      .getNotifications(target.id)
      .find((n) => n.userId === target.id && n.externalId === dto.externalId);
    if (existing) {
      return { notification: existing, deduplicated: true };
    }
  }

  // Also check MySQL duplicate by external_id if connected (skip in test runner)
  if (dto.externalId && process.env.NODE_ENV !== "test") {
    try {
      const dupRows = await query<{ id: string }[]>(
        "SELECT id FROM notifications WHERE user_id = ? AND external_id = ? LIMIT 1",
        [target.id, dto.externalId]
      );
      if (dupRows.length > 0) {
        const placeholder = mockStore.createNotification({
          ...dto,
          userId: target.id,
          recipientRole: target.role,
        });
        return { notification: placeholder, deduplicated: true };
      }
    } catch {
      // ignore if DB unavailable
    }
  }

  const notification = mockStore.createNotification({
    ...dto,
    userId: target.id,
    recipientRole: target.role,
  });

  await persistNotificationToDb(notification);

  if (sendEmail && target.email) {
    await sendNotificationEmail(notification, target.email, target.name);
  }

  return { notification, deduplicated: false };
}

export async function notifyCitizenReportCreated(
  report: Pick<
    DisasterReport,
    "id" | "disasterType" | "address" | "description" | "scope"
  > & { referenceNumber?: string; severity?: string },
  sendEmail = false
): Promise<NotificationItem[]> {
  const targetScope: Scope = report.scope || {
    type: "province",
    name: report.address,
  };
  const recipients = resolveEligibleRecipients({
    roles: ["officer"],
    permission: "report.verify",
    targetScope,
  });

  const refLabel = report.referenceNumber || report.id;
  const sent: NotificationItem[] = [];
  for (const officer of recipients) {
    const res = await createAndDispatch(
      officer,
      {
        category: "Citizen Report",
        priority: report.severity === "HIGH" || report.severity === "CRITICAL" ? "HIGH" : "MEDIUM",
        source: "Laporan Masyarakat NusaCare",
        externalId: `citizen-report:${report.id}:${officer.id}`,
        scope: targetScope,
        title: `Laporan Baru ${refLabel}: ${report.disasterType}`,
        message: `Laporan warga di ${report.address} membutuhkan screening dan verifikasi petugas.`,
        sourceType: "report",
        sourceId: report.id,
        deepLink: `/officer/reports/${report.id}`,
      },
      sendEmail
    );
    if (!res.deduplicated) {
      sent.push(res.notification);
    }
  }
  return sent;
}

export async function notifyBmkgEarlyWarning(
  alert: Pick<EmergencyAlert, "id" | "externalId" | "title" | "message" | "targetArea" | "urgency">,
  sendEmail = false
): Promise<NotificationItem[]> {
  const targetScope: Scope = {
    type: "province",
    name: alert.targetArea || "Nasional",
  };
  const officers = resolveEligibleRecipients({
    roles: ["officer"],
    permission: "report.verify",
    targetScope,
  });

  const baseKey = alert.externalId || alert.id;
  const sent: NotificationItem[] = [];
  for (const officer of officers) {
    const res = await createAndDispatch(
      officer,
      {
        category: "BMKG Early Warning",
        priority: alert.urgency === "CRITICAL" ? "CRITICAL" : "HIGH",
        source: "BMKG",
        externalId: `bmkg:${baseKey}:${officer.id}`,
        scope: targetScope,
        title: alert.title,
        message: `${alert.message} (Wilayah: ${alert.targetArea})`,
        sourceType: "bmkg",
        sourceId: alert.id,
        deepLink: `/officer/alerts`,
      },
      sendEmail
    );
    if (!res.deduplicated) sent.push(res.notification);
  }
  return sent;
}

export async function notifyBnpbBpbdInfo(
  info: OfficialInfoEvent,
  sendEmail = false
): Promise<NotificationItem[]> {
  const targetScope: Scope = {
    type: "province",
    name: info.region || "Nasional",
  };
  const officers = resolveEligibleRecipients({
    roles: ["officer"],
    permission: "incident.manage",
    targetScope,
  });

  const baseKey = info.externalId || info.id;
  const sent: NotificationItem[] = [];

  for (const officer of officers) {
    const res = await createAndDispatch(
      officer,
      {
        category: "BNPB/BPBD Information",
        priority: info.priority || "HIGH",
        source: info.source,
        externalId: `${info.source.toLowerCase()}:${baseKey}:${officer.id}`,
        scope: targetScope,
        title: `[${info.source}] ${info.title}`,
        message: `${info.message} — Informasi resmi ${info.source} (bukan laporan warga; tindak lanjuti untuk validasi insiden).`,
        sourceType: "bnpb_bpbd",
        sourceId: info.id,
        deepLink: `/officer/alerts`,
      },
      sendEmail
    );
    if (!res.deduplicated) sent.push(res.notification);
  }

  // Only high/critical external official events escalate to Super Admin
  if (info.priority === "CRITICAL" || info.priority === "HIGH") {
    const adminNotifs = await notifySuperAdminSystemAlert({
      externalId: `${info.source.toLowerCase()}-crit:${baseKey}`,
      title: `Informasi Prioritas ${info.source}: ${info.title}`,
      message: `${info.message} (Wilayah: ${info.region})`,
      priority: info.priority,
      source: info.source,
      deepLink: `/admin/notifications`,
      sendEmail,
    });
    sent.push(...adminNotifs);
  }

  return sent;
}

export async function notifyVolunteerActivityUpdate(
  campaign: Pick<VolunteerCampaign, "id" | "incidentId" | "incidentTitle" | "title" | "location">,
  updateTitle: string,
  actorName: string,
  sendEmail = false
): Promise<NotificationItem[]> {
  const targetScope: Scope = campaign.incidentId
    ? { type: "incident", id: campaign.incidentId, name: campaign.incidentTitle }
    : { type: "province", name: campaign.location || "Nasional" };

  const officers = resolveEligibleRecipients({
    roles: ["officer"],
    permission: "volunteer.manage",
    targetScope,
  });

  const partners = resolveEligibleRecipients({
    roles: ["partner"],
    permission: "partner.volunteer",
    targetScope,
  });

  const uniqueKey = `${campaign.id}:${updateTitle}:${Date.now()}`;
  const sent: NotificationItem[] = [];
  for (const recipient of [...officers, ...partners]) {
    const res = await createAndDispatch(
      recipient,
      {
        category: "Volunteer Activity",
        priority: "MEDIUM",
        source: "Sistem Kegiatan Relawan NusaCare",
        externalId: `vol-act:${uniqueKey}:${recipient.id}`,
        scope: targetScope,
        title: `Pembaruan Kegiatan Relawan: ${campaign.title}`,
        message: `${actorName} mempublikasikan perkembangan "${updateTitle}".`,
        sourceType: "volunteer_update",
        sourceId: campaign.id,
        deepLink: recipient.role === "partner" ? `/partner/volunteers` : `/officer/volunteers`,
      },
      sendEmail
    );
    if (!res.deduplicated) sent.push(res.notification);
  }
  return sent;
}

export async function notifyVolunteerApplicationEvent(
  app: Pick<
    VolunteerApplication,
    "id" | "userId" | "userName" | "opportunityTitle" | "incidentId" | "incidentTitle" | "status"
  >,
  sendEmail = false
): Promise<NotificationItem[]> {
  const targetScope: Scope = app.incidentId
    ? { type: "incident", id: app.incidentId, name: app.incidentTitle }
    : { type: "national", name: "Nasional" };

  const sent: NotificationItem[] = [];

  if (app.status === "PENDING") {
    const officers = resolveEligibleRecipients({
      roles: ["officer"],
      permission: "volunteer.manage",
      targetScope,
    });
    for (const officer of officers) {
      const res = await createAndDispatch(
        officer,
        {
          category: "Volunteer Application",
          priority: "MEDIUM",
          source: "Backend Pendaftaran Relawan",
          externalId: `vol-app:${app.id}:PENDING:${officer.id}`,
          scope: targetScope,
          title: `Pendaftaran Relawan Baru: ${app.opportunityTitle}`,
          message: `Pendaftar ${app.userName} masuk antrean screening untuk posisi "${app.opportunityTitle}".`,
          sourceType: "volunteer_application",
          sourceId: app.id,
          deepLink: `/officer/volunteers`,
        },
        sendEmail
      );
      if (!res.deduplicated) sent.push(res.notification);
    }
  } else {
    // Status decision notification stored for mobile API retrieval
    const res = await createAndDispatch(
      { id: app.userId, name: app.userName, email: "", role: "user" },
      {
        category: "Volunteer Application",
        priority: "HIGH",
        source: "Keputusan Seleksi Relawan",
        externalId: `vol-app:${app.id}:${app.status}:${app.userId}`,
        scope: targetScope,
        title: `Status Pendaftaran Relawan: ${app.status}`,
        message: `Pendaftaran Anda untuk "${app.opportunityTitle}" diperbarui ke status ${app.status}.`,
        sourceType: "volunteer_application",
        sourceId: app.id,
        deepLink: `/app/volunteer/${app.id}`,
      },
      false
    );
    if (!res.deduplicated) sent.push(res.notification);
  }

  return sent;
}

export async function notifySuperAdminSystemAlert(opts: {
  externalId?: string;
  title: string;
  message: string;
  priority?: NotificationPriority;
  source?: string;
  deepLink?: string;
  sendEmail?: boolean;
}): Promise<NotificationItem[]> {
  const admins = resolveEligibleRecipients({
    roles: ["admin"],
    permission: "system_config.manage",
  });

  const sent: NotificationItem[] = [];
  for (const admin of admins) {
    const res = await createAndDispatch(
      admin,
      {
        category: "System Notification",
        priority: opts.priority || "HIGH",
        source: opts.source || "NusaCare System Monitor",
        externalId: opts.externalId ? `${opts.externalId}:${admin.id}` : undefined,
        title: opts.title,
        message: opts.message,
        sourceType: "system",
        sourceId: opts.externalId || `sys-${Date.now()}`,
        deepLink: opts.deepLink || `/admin/notifications`,
      },
      Boolean(opts.sendEmail)
    );
    if (!res.deduplicated) sent.push(res.notification);
  }
  return sent;
}

"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/lib/auth/AuthContext";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { Role, CanonicalPermission } from "@/types/role";
import { ALL_CANONICAL_PERMISSIONS } from "@/config/permissions";
import { Key, Shield, CheckCircle2, History } from "lucide-react";

interface RoleDetails {
  id: Role;
  name: string;
  description: string;
  isImmutable: boolean;
}

const FIXED_ROLES: RoleDetails[] = [
  { id: "guest", name: "Guest (Tamu)", description: "Warga belum login; akses baca publik terhadap peta, laporan terverifikasi, dan edukasi.", isImmutable: true },
  { id: "user", name: "User (Warga)", description: "Warga terotentikasi; dapat membuat laporan bencana, donasi, mendaftar relawan, dan forum.", isImmutable: true },
  { id: "officer", name: "NusaCare Officer (Petugas)", description: "Petugas operasional penanggulangan bencana; verifikasi, koordinasi, asesmen, dan siaran darurat.", isImmutable: true },
  { id: "partner", name: "Partner (Mitra Kemanusiaan)", description: "Organisasi mitra terverifikasi; mendukung verifikasi lapangan, asesmen, relawan, dan logistik.", isImmutable: true },
  { id: "admin", name: "Super Admin (Tata Kelola)", description: "Pengelola tata kelola platform nasional, hak akses, audit log, data master, dan keamanan.", isImmutable: true },
];

export default function AdminRolesPermissionsPage() {
  const { user, refreshSession } = useAuth();
  const { logAudit } = useAdministration();

  const [selectedRole, setSelectedRole] = useState<Role>("officer");
  const [rolePermissions, setRolePermissions] = useState<Record<Role, CanonicalPermission[]>>({
    guest: [],
    user: [
      "report.create",
      "donation.create",
      "volunteer.apply",
      "aid_request.create",
      "forum.create",
      "forum.report",
      "incident.view",
      "campaign.view",
      "map.view",
      "notification.view",
    ],
    officer: [
      "report.review",
      "report.verify",
      "evidence.request",
      "incident.create",
      "incident.manage",
      "assessment.manage",
      "donation_campaign.create",
      "donation_campaign.manage",
      "donation_finance.manage",
      "volunteer_campaign.create",
      "volunteer.manage",
      "aid.manage",
      "aid_tracking.update",
      "incident_update.create",
      "emergency_alert.create",
      "forum.moderate",
      "analytics.operational.view",
      "field_task.manage",
    ],
    partner: [
      "partner.verification",
      "partner.assessment",
      "partner.volunteer",
      "partner.distribution",
      "partner.update",
      "partner.aid_fulfillment",
    ],
    admin: [
      "user.manage",
      "officer.manage",
      "partner.manage",
      "permission.manage",
      "scope.manage",
      "master_data.manage",
      "system_config.manage",
      "audit.view",
      "analytics.global.view",
      "security.manage",
    ],
  });

  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const handleTogglePermission = (perm: CanonicalPermission) => {
    setRolePermissions((prev) => {
      const current = prev[selectedRole] || [];
      const updated = current.includes(perm)
        ? current.filter((p) => p !== perm)
        : [...current, perm];

      // Audit log on toggle
      const isGrant = updated.includes(perm);
      logAudit({
        actorId: user?.id || "admin-super",
        actorName: user?.name || "Super Admin",
        actorRole: "admin",
        action: isGrant ? "GRANT_ROLE_PERMISSION" : "REVOKE_ROLE_PERMISSION",
        objectType: "ROLE_PERMISSION",
        objectId: `${selectedRole}:${perm}`,
        oldValue: isGrant ? "DENIED" : "ALLOWED",
        newValue: isGrant ? "ALLOWED" : "DENIED",
        result: "SUCCESS",
      });

      return {
        ...prev,
        [selectedRole]: updated,
      };
    });

    setSavedMessage(`Wewenang '${perm}' berhasil diperbarui untuk role ${selectedRole}.`);
    setTimeout(() => setSavedMessage(null), 3500);

    // Refresh active session to avoid stale privileges
    refreshSession();
  };

  const currentPerms = rolePermissions[selectedRole] || [];

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Roles & Permissions" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <Key className="h-6 w-6 text-nc-purple-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Tata Kelola Hak Akses (Roles & Permissions)
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Model kontrol akses berbasis 5 Peran Baku NusaCare. Sub-fungsi operasional didelegasikan secara tegas melalui canonical permissions.
          </p>
        </div>

        {/* Invariant Banner */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <Shield className="h-5 w-5 text-nc-purple-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Prinsip Tetap 5 Role Baku (Zero Role Explosion)</p>
            <p className="text-nc-gray mt-0.5">
              NusaCare menetapkan hanya 5 peran sistemik: <code>Guest</code>, <code>User</code>, <code>Officer</code>, <code>Partner</code>, dan <code>Super Admin</code>. Fungsi seperti verifikator, koordinator relawan, atau petugas logistik ditugaskan melalui matriks izin (permissions) dan wilayah (scope), bukan dengan menciptakan role baru.
            </p>
          </div>
        </div>

        {savedMessage && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-lg flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {savedMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column: 5 Fixed Roles */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-nc-gray uppercase tracking-wider">
              Pilih Role Baku
            </h3>
            <div className="space-y-2">
              {FIXED_ROLES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selectedRole === r.id
                      ? "border-nc-purple-500 bg-purple-50/50 shadow-xs"
                      : "border-nc-border bg-white hover:border-nc-purple-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-nc-navy leading-snug">{r.name}</span>
                    <Badge variant="default" size="sm" className="shrink-0 whitespace-nowrap">
                      {rolePermissions[r.id]?.length || 0} Izin
                    </Badge>
                  </div>
                  <p className="text-[11px] text-nc-gray mt-1 leading-relaxed">
                    {r.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Permission Matrix */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-nc-navy">
                    Matriks Hak Akses: Role {selectedRole.toUpperCase()}
                  </CardTitle>
                  <p className="text-xs text-nc-gray mt-0.5">
                    Klik kotak centang untuk memberikan atau mencabut wewenang canonical.
                  </p>
                </div>
                <Badge variant="purple" size="sm">
                  {currentPerms.length} Aktif
                </Badge>
              </CardHeader>

              <CardContent className="pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[500px] overflow-y-auto pr-1">
                  {ALL_CANONICAL_PERMISSIONS.map((perm) => {
                    const isGranted = currentPerms.includes(perm);
                    return (
                      <div
                        key={perm}
                        onClick={() => handleTogglePermission(perm)}
                        className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                          isGranted
                            ? "border-purple-300 bg-purple-50/40 text-nc-navy font-bold"
                            : "border-nc-border bg-slate-50/50 text-nc-gray hover:bg-white"
                        }`}
                      >
                        <span className="font-mono text-xs break-all">{perm}</span>
                        <input
                          type="checkbox"
                          checked={isGranted}
                          readOnly
                          className="rounded border-nc-border text-nc-purple-500 focus:ring-nc-purple-500 shrink-0"
                        />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Audit Notice */}
            <div className="text-[11px] text-nc-gray flex items-center gap-1.5 px-1">
              <History className="h-3.5 w-3.5 text-nc-blue-500" />
              Setiap perubahan wewenang secara otomatis dicatat ke dalam Audit Log Tata Kelola dengan stempel waktu dan identitas admin.
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

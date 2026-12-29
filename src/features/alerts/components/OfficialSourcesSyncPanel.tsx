"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Radio, UploadCloud, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { ExternalSourceSyncLog } from "@/types/notifications";

interface IntegrationStatusState {
  bmkg: "LIVE_CONFIGURED";
  bnpb: "LIVE_CONFIGURED" | "UNAVAILABLE";
  bpbd: "LIVE_CONFIGURED" | "UNAVAILABLE";
}

const SAMPLE_OFFICIAL_JSON = JSON.stringify(
  [
    {
      externalId: "bpbd-jabar-2026-001",
      title: "Buletin Resmi BPBD Jawa Barat: Status Siaga Banjir Dayeuhkolot",
      message:
        "BPBD Jawa Barat melaporkan debit Sungai Citarum meningkat. Warga di bantaran sungai diminta bersiaga dan memantau titik evakuasi.",
      region: "Jawa Barat",
      disasterType: "Banjir",
      priority: "HIGH",
      sourceUrl: "https://bpbd.jabarprov.go.id",
    },
  ],
  null,
  2
);

export function OfficialSourcesSyncPanel({
  onSynced,
}: {
  onSynced?: () => void;
}) {
  const [status, setStatus] = useState<IntegrationStatusState>({
    bmkg: "LIVE_CONFIGURED",
    bnpb: "UNAVAILABLE",
    bpbd: "UNAVAILABLE",
  });
  const [logs, setLogs] = useState<ExternalSourceSyncLog[]>([]);
  const [syncingSource, setSyncingSource] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "warn"; text: string } | null>(null);

  const [datasetOpen, setDatasetOpen] = useState(false);
  const [datasetSource, setDatasetSource] = useState<"BNPB" | "BPBD">("BPBD");
  const [datasetJson, setDatasetJson] = useState(SAMPLE_OFFICIAL_JSON);

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/external-sources/logs");
      if (!res.ok) return;
      const json = (await res.json()) as {
        data?: { integrationStatus?: IntegrationStatusState; logs?: ExternalSourceSyncLog[] };
      };
      if (json.data?.integrationStatus) setStatus(json.data.integrationStatus);
      if (json.data?.logs) setLogs(json.data.logs.slice(0, 6));
    } catch {
      // ignore initial auth mismatch in demo mode
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleSync = async (source: "BMKG" | "BNPB" | "BPBD") => {
    setSyncingSource(source);
    setFeedback(null);
    try {
      const res = await fetch("/api/external-sources/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, mode: "SYNC" }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        message?: string;
        data?: { status?: string; message?: string; alerts?: unknown[] };
      };
      const isUnavailable = json.data?.status === "UNAVAILABLE";
      setFeedback({
        type: isUnavailable || !res.ok ? "warn" : "ok",
        text: json.data?.message || json.message || `Sinkronisasi ${source} diproses.`,
      });
      await loadStatus();
      onSynced?.();
    } catch (err: unknown) {
      setFeedback({
        type: "warn",
        text: err instanceof Error ? err.message : `Gagal menyinkronkan ${source}`,
      });
    } finally {
      setSyncingSource(null);
    }
  };

  const handleImportDataset = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncingSource("DATASET");
    setFeedback(null);
    try {
      const parsed = JSON.parse(datasetJson);
      const res = await fetch("/api/external-sources/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: datasetSource,
          mode: "DATASET",
          items: parsed,
        }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(json.error || json.message || "Gagal mengimpor dataset resmi");
      }
      setFeedback({ type: "ok", text: json.message || `Dataset resmi ${datasetSource} berhasil diimpor.` });
      setDatasetOpen(false);
      await loadStatus();
      onSynced?.();
    } catch (err: unknown) {
      setFeedback({
        type: "warn",
        text: err instanceof Error ? err.message : "Format JSON dataset tidak valid",
      });
    } finally {
      setSyncingSource(null);
    }
  };

  return (
    <>
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-nc-navy flex items-center gap-2">
              <Radio className="h-4 w-4 text-nc-blue-600" />
              Integrasi Sumber Resmi Kebencanaan (BMKG, BNPB, BPBD)
            </h2>
            <p className="text-xs text-nc-gray mt-0.5">
              Sumber resmi dipisahkan dari Laporan Masyarakat dan tidak otomatis menjadi Incident internal terverifikasi sebelum ditinjau petugas.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDatasetOpen(true)}
            leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
          >
            Import Dataset BNPB / BPBD
          </Button>
        </div>

        {feedback && (
          <div
            className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
              feedback.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            [
              {
                key: "BMKG" as const,
                label: "BMKG Resmi (Nowcast & TEWS)",
                connState: status.bmkg,
                desc: "Feed publik resmi peringatan cuaca & gempabumi BMKG.",
              },
              {
                key: "BNPB" as const,
                label: "BNPB Nasional",
                connState: status.bnpb,
                desc:
                  status.bnpb === "LIVE_CONFIGURED"
                    ? "Terhubung ke endpoint env BNPB_API_URL."
                    : "Endpoint BNPB_API_URL belum dikonfigurasi (UNAVAILABLE). Gunakan Import Dataset.",
              },
              {
                key: "BPBD" as const,
                label: "BPBD Daerah",
                connState: status.bpbd,
                desc:
                  status.bpbd === "LIVE_CONFIGURED"
                    ? "Terhubung ke endpoint env BPBD_API_URL."
                    : "Endpoint BPBD_API_URL belum dikonfigurasi (UNAVAILABLE). Gunakan Import Dataset.",
              },
            ]
          ).map((src) => (
            <div
              key={src.key}
              className="rounded-xl border border-nc-border bg-nc-bg/40 p-3 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-nc-navy">{src.label}</span>
                  <Badge
                    variant={src.connState === "LIVE_CONFIGURED" ? "green" : "warning"}
                    size="sm"
                  >
                    {src.connState === "LIVE_CONFIGURED" ? "LIVE" : "UNAVAILABLE"}
                  </Badge>
                </div>
                <p className="text-[11px] text-nc-gray mt-1">{src.desc}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                isLoading={syncingSource === src.key}
                onClick={() => void handleSync(src.key)}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                className="w-full"
              >
                Sinkronkan {src.key}
              </Button>
            </div>
          ))}
        </div>

        {logs.length > 0 && (
          <div className="pt-2 border-t border-nc-border">
            <p className="text-[11px] font-bold text-nc-gray uppercase tracking-wider mb-1.5">
              Riwayat Sinkronisasi Terakhir
            </p>
            <div className="flex flex-wrap gap-2">
              {logs.map((l) => (
                <span
                  key={l.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-nc-border bg-nc-surface px-2.5 py-1 text-[11px] text-nc-navy"
                >
                  <strong>{l.source}</strong> • {l.status} ({l.recordsInserted} baru, {l.notificationsSent} notif)
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Modal
        isOpen={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        title="Import Dataset Resmi BNPB / BPBD Tervalidasi"
      >
        <form onSubmit={handleImportDataset} className="space-y-4">
          <p className="text-xs text-nc-gray">
            Impor buletin atau informasi kebencanaan resmi dari BNPB/BPBD dalam format JSON array terstruktur. Data akan diberi atribusi sumber resmi terpisah dari laporan warga dan otomatis mengirim notifikasi ke Officer sesuai scope wilayah.
          </p>
          <div>
            <label className="block text-xs font-bold text-nc-navy mb-1">Sumber Resmi</label>
            <Select
              value={datasetSource}
              onChange={(e) => setDatasetSource(e.target.value as "BNPB" | "BPBD")}
              options={[
                { value: "BPBD", label: "BPBD (Badan Penanggulangan Bencana Daerah)" },
                { value: "BNPB", label: "BNPB (Badan Nasional Penanggulangan Bencana)" },
              ]}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-nc-navy mb-1">Payload JSON Array</label>
            <Textarea
              rows={8}
              value={datasetJson}
              onChange={(e) => setDatasetJson(e.target.value)}
              className="font-mono text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setDatasetOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={syncingSource === "DATASET"}>
              Validasi & Publikasikan
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

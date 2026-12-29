"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Incident } from "@/types/incidents";
import { CreateFieldTaskDTO, FieldTaskType, FieldActorType } from "@/types/fieldOperations";
import { AlertCircle, Calendar, MapPin, User, Building2, ClipboardCheck } from "lucide-react";

interface CreateFieldTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateFieldTaskDTO) => Promise<void>;
  incidents: Incident[];
  currentUserId?: string;
  currentUserName?: string;
}

const TASK_TYPE_OPTIONS: { value: FieldTaskType; label: string }[] = [
  { value: "VERIFICATION", label: "Verifikasi Lapangan (VERIFICATION)" },
  { value: "ASSESSMENT", label: "Kaji Dampak & Kebutuhan (ASSESSMENT)" },
  { value: "DISTRIBUTION", label: "Distribusi Bantuan / Logistik (DISTRIBUTION)" },
  { value: "MONITORING", label: "Pemantauan Situasi (MONITORING)" },
  { value: "UPDATE_COLLECTION", label: "Pengumpulan Data Lapangan (UPDATE_COLLECTION)" },
];

const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Rendah (LOW)" },
  { value: "MEDIUM", label: "Sedang (MEDIUM)" },
  { value: "HIGH", label: "Tinggi (HIGH)" },
  { value: "URGENT", label: "Mendesak (URGENT)" },
];

const PRESET_OFFICERS = [
  { id: "off-1", name: "Budi Santoso" },
  { id: "officer-1", name: "Rian Hidayat" },
  { id: "officer-demo", name: "Demo Officer" },
  { id: "officer-coordinator", name: "Koordinator Lapangan BPBD" },
];

const PRESET_PARTNERS = [
  { id: "partner-1", name: "PMI Kota Bandung", org: "PMI Kota Bandung" },
  { id: "partner-2", name: "Baznas Tanggap Bencana", org: "Baznas Tanggap Bencana" },
  { id: "partner-3", name: "Yayasan Medis Tanggap Bencana", org: "Yayasan Medis Tanggap Bencana" },
  { id: "partner-4", name: "Muhammadiyah Disaster Management Center (MDMC)", org: "MDMC" },
];

export function CreateFieldTaskModal({
  isOpen,
  onClose,
  onSubmit,
  incidents,
}: CreateFieldTaskModalProps) {
  const [incidentId, setIncidentId] = useState("");
  const [taskType, setTaskType] = useState<FieldTaskType>("VERIFICATION");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [actorType, setActorType] = useState<FieldActorType>("OFFICER");
  const [assignedOfficer, setAssignedOfficer] = useState(PRESET_OFFICERS[0].id);
  const [assignedPartner, setAssignedPartner] = useState(PRESET_PARTNERS[0].id);
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("HIGH");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedIncident = incidents.find((i) => i.id === incidentId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!incidentId) {
      setFormError("Pilih kasus bencana yang menjadi rujukan tugas operasional.");
      return;
    }
    if (!title.trim()) {
      setFormError("Judul tugas lapangan tidak boleh kosong.");
      return;
    }
    if (!description.trim()) {
      setFormError("Rincian instruksi tugas lapangan tidak boleh kosong.");
      return;
    }

    const inc = selectedIncident || incidents[0];
    if (!inc) {
      setFormError("Kasus bencana tidak valid.");
      return;
    }

    let assignedToId = "";
    let assignedToName = "";
    let organizationName: string | undefined = undefined;

    if (actorType === "OFFICER") {
      const off = PRESET_OFFICERS.find((o) => o.id === assignedOfficer) || PRESET_OFFICERS[0];
      assignedToId = off.id;
      assignedToName = off.name;
    } else {
      const part = PRESET_PARTNERS.find((p) => p.id === assignedPartner) || PRESET_PARTNERS[0];
      assignedToId = part.id;
      assignedToName = part.name;
      organizationName = part.org;
    }

    const dto: CreateFieldTaskDTO = {
      incidentId: inc.id,
      incidentTitle: inc.title,
      taskType,
      title: title.trim(),
      description: description.trim(),
      assignedActorType: actorType,
      assignedToId,
      assignedToName,
      organizationName,
      scope: inc.scope || { type: "regency", name: inc.address || "Wilayah Bencana" },
      priority,
      dueAt: dueDate ? new Date(dueDate).toISOString() : undefined,
    };

    setIsSubmitting(true);
    try {
      await onSubmit(dto);
      // Reset form
      setTitle("");
      setDescription("");
      setDueDate("");
      onClose();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Gagal membuat tugas lapangan");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Penugasan Lapangan Baru"
      description="Tugaskan petugas atau mitra relawan untuk melakukan asesmen, distribusi, atau verifikasi di titik bencana."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{formError}</span>
          </div>
        )}

        {/* Incident Selection */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1">
            Kasus Bencana Rujukan <span className="text-red-500">*</span>
          </label>
          <select
            value={incidentId}
            onChange={(e) => setIncidentId(e.target.value)}
            className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none focus:ring-1 focus:ring-nc-pink-500"
            required
          >
            <option value="">-- Pilih Kasus Bencana Resmi --</option>
            {incidents.map((inc) => (
              <option key={inc.id} value={inc.id}>
                [{inc.id}] {inc.title} - {inc.address || inc.disasterType}
              </option>
            ))}
          </select>
          {selectedIncident && (
            <p className="mt-1 flex items-center gap-1 text-[11px] text-nc-gray">
              <MapPin className="h-3 w-3 text-nc-pink-500" />
              Scope Wilayah: <span className="font-semibold text-nc-navy">{selectedIncident.scope?.name || selectedIncident.address}</span>
            </p>
          )}
        </div>

        {/* Task Type & Priority Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-nc-navy mb-1">
              Tipe Tugas Lapangan <span className="text-red-500">*</span>
            </label>
            <Select
              options={TASK_TYPE_OPTIONS}
              value={taskType}
              onChange={(e) => setTaskType(e.target.value as FieldTaskType)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-nc-navy mb-1">
              Tingkat Prioritas <span className="text-red-500">*</span>
            </label>
            <Select
              options={PRIORITY_OPTIONS}
              value={priority}
              onChange={(e) => setPriority(e.target.value as "LOW" | "MEDIUM" | "HIGH" | "URGENT")}
            />
          </div>
        </div>

        {/* Task Title */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1">
            Judul Penugasan <span className="text-red-500">*</span>
          </label>
          <Input
            placeholder="Contoh: Verifikasi Kerusakan Tanggul RW 05 Bojong Asih"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Instructions / Description */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1">
            Rincian & Instruksi Lapangan <span className="text-red-500">*</span>
          </label>
          <Textarea
            rows={3}
            placeholder="Jelaskan sasaran tugas, titik koordinat atau lokasi target, serta instruksi bukti foto yang wajib dilaporkan..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {/* Assignment Target */}
        <div className="rounded-xl border border-nc-border bg-nc-surface/50 p-3 space-y-3">
          <label className="block text-xs font-bold text-nc-navy">
            Penerima Penugasan (Actor Pelaksana)
          </label>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-nc-navy">
              <input
                type="radio"
                name="actorType"
                checked={actorType === "OFFICER"}
                onChange={() => setActorType("OFFICER")}
                className="text-nc-pink-500 focus:ring-nc-pink-500"
              />
              <User className="h-3.5 w-3.5 text-nc-navy" />
              Petugas NusaCare (OFFICER)
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-nc-navy">
              <input
                type="radio"
                name="actorType"
                checked={actorType === "PARTNER"}
                onChange={() => setActorType("PARTNER")}
                className="text-nc-pink-500 focus:ring-nc-pink-500"
              />
              <Building2 className="h-3.5 w-3.5 text-purple-600" />
              Organisasi Mitra (PARTNER)
            </label>
          </div>

          {actorType === "OFFICER" ? (
            <div>
              <label className="block text-[11px] text-nc-gray mb-1">
                Pilih Petugas Operasional:
              </label>
              <select
                value={assignedOfficer}
                onChange={(e) => setAssignedOfficer(e.target.value)}
                className="w-full rounded-lg border border-nc-border bg-white px-3 py-1.5 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              >
                {PRESET_OFFICERS.map((off) => (
                  <option key={off.id} value={off.id}>
                    {off.name} ({off.id})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] text-nc-gray mb-1">
                Pilih Organisasi Mitra Terverifikasi:
              </label>
              <select
                value={assignedPartner}
                onChange={(e) => setAssignedPartner(e.target.value)}
                className="w-full rounded-lg border border-nc-border bg-white px-3 py-1.5 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              >
                {PRESET_PARTNERS.map((part) => (
                  <option key={part.id} value={part.id}>
                    {part.name} - {part.org}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-xs font-semibold text-nc-navy mb-1 flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-nc-gray" />
            Batas Waktu Selesai (Due Date)
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-lg border border-nc-border bg-white px-3 py-1.5 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            className="bg-nc-pink-500 hover:bg-nc-pink-600 text-white"
          >
            <ClipboardCheck className="h-4 w-4 mr-1.5" />
            Terbitkan Penugasan
          </Button>
        </div>
      </form>
    </Modal>
  );
}

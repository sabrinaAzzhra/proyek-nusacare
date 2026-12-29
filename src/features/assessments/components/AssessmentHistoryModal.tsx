"use client";

import React from "react";
import { Modal } from "@/components/ui/Modal";
import { AssessmentHistoryEntry } from "@/types/assessments";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Clock, User } from "lucide-react";

interface AssessmentHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: AssessmentHistoryEntry[];
}

export function AssessmentHistoryModal({
  isOpen,
  onClose,
  history,
}: AssessmentHistoryModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Riwayat Versi Asesmen" size="lg">
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        {history.length === 0 ? (
          <p className="text-center text-xs text-nc-gray py-4">
            Belum ada riwayat revisi asesmen sebelumnya.
          </p>
        ) : (
          history.map((entry) => (
            <Card key={entry.version} className="border border-nc-border p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-nc-border pb-2">
                <div className="flex items-center gap-2">
                  <Badge variant="purple" size="sm">
                    Versi {entry.version}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-nc-gray">
                    <Clock className="h-3 w-3" />
                    {new Date(entry.updatedAt).toLocaleString("id-ID")}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-xs font-semibold text-nc-navy">
                  <User className="h-3 w-3 text-nc-pink-500" />
                  {entry.updatedBy.name} ({entry.updatedBy.role})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-nc-gray">Jiwa Terdampak:</span>
                  <p className="font-bold text-nc-navy">{entry.impact.affectedPeople} orang</p>
                </div>
                <div>
                  <span className="text-nc-gray">Pengungsi:</span>
                  <p className="font-bold text-nc-navy">{entry.impact.displacedPeople} orang</p>
                </div>
              </div>

              {entry.needs.length > 0 && (
                <div className="text-xs">
                  <span className="text-nc-gray">Kebutuhan Dicatat:</span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {entry.needs.map((n, i) => (
                      <Badge key={i} variant="neutral" size="sm">
                        {n.label} ({n.quantity} {n.unit})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 text-xs text-nc-gray pt-1 border-t border-nc-border">
                <span>Prioritas: <strong>{entry.priority}</strong></span>
                <span>•</span>
                <span>
                  Donasi: {entry.responseFlags.donation ? "YES" : "NO"} | Relawan:{" "}
                  {entry.responseFlags.volunteer ? "YES" : "NO"}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>
    </Modal>
  );
}

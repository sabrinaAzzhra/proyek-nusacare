"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  VolunteerAssignment,
  VolunteerAssignmentStatus,
} from "@/types/volunteers";
import { useVolunteerAssignments } from "../hooks/useVolunteers";
import {
  MapPin,
  Calendar,
  Phone,
  ShieldAlert,
  CheckCircle2,
  Clock,
  LogOut,
  LogIn,
} from "lucide-react";

interface VolunteerAssignmentCardProps {
  assignment: VolunteerAssignment;
  onStatusUpdated?: (updated: VolunteerAssignment) => void;
}

export function VolunteerAssignmentCard({
  assignment,
  onStatusUpdated,
}: VolunteerAssignmentCardProps) {
  const { updateStatus } = useVolunteerAssignments();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAction = async (nextStatus: VolunteerAssignmentStatus) => {
    try {
      setIsProcessing(true);
      const res = await updateStatus(assignment.id, nextStatus);
      if (onStatusUpdated) onStatusUpdated(res);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="p-4 border border-nc-border hover:border-nc-blue-300 transition-all text-left space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-[10px] text-nc-gray font-bold">
              {assignment.id}
            </span>
            <StatusBadge status={assignment.status} />
          </div>
          <h3 className="font-bold text-nc-navy text-sm line-clamp-1">
            {assignment.taskTitle}
          </h3>
          <p className="text-[11px] text-nc-gray">{assignment.incidentTitle}</p>
        </div>
        <Badge variant="neutral" size="sm" className="font-semibold text-[10px]">
          {assignment.teamName || "Tim Lapangan"}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] text-nc-gray border-t border-nc-border/60 pt-2">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-nc-gray/80 shrink-0" />
          <span className="truncate">
            {assignment.startDate} s/d {assignment.endDate}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-nc-gray/80 shrink-0" />
          <span className="truncate">{assignment.location}</span>
        </div>

        <div className="flex items-center gap-1.5 col-span-2">
          <Phone className="h-3.5 w-3.5 text-nc-gray/80 shrink-0" />
          <span>
            Koordinator: <strong className="text-nc-navy">{assignment.coordinator.name}</strong>{" "}
            ({assignment.coordinator.phone || "0812-9988-7766"})
          </span>
        </div>
      </div>

      {assignment.safetyInstructions && (
        <div className="rounded-lg bg-amber-50/50 border border-amber-200/60 p-2.5 text-[11px] text-amber-900 flex items-start gap-1.5">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
          <span>{assignment.safetyInstructions}</span>
        </div>
      )}

      {/* State Transitions: ASSIGNED -> CHECKED_IN -> IN_PROGRESS -> CHECKED_OUT -> COMPLETED */}
      <div className="pt-1 flex items-center gap-2">
        {assignment.status === "ASSIGNED" && (
          <Button
            size="sm"
            variant="primary"
            fullWidth
            isLoading={isProcessing}
            onClick={() => handleAction("CHECKED_IN")}
            className="text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <LogIn className="h-3.5 w-3.5" /> Check-In di Posko
          </Button>
        )}

        {assignment.status === "CHECKED_IN" && (
          <Button
            size="sm"
            variant="primary"
            fullWidth
            isLoading={isProcessing}
            onClick={() => handleAction("IN_PROGRESS")}
            className="text-xs font-bold flex items-center justify-center gap-1.5 bg-nc-blue-500 hover:bg-nc-blue-600"
          >
            <Clock className="h-3.5 w-3.5" /> Mulai Bertugas Lapangan
          </Button>
        )}

        {assignment.status === "IN_PROGRESS" && (
          <Button
            size="sm"
            variant="secondary"
            fullWidth
            isLoading={isProcessing}
            onClick={() => handleAction("CHECKED_OUT")}
            className="text-xs font-bold flex items-center justify-center gap-1.5 border-purple-300 text-purple-700 bg-purple-50 hover:bg-purple-100"
          >
            <LogOut className="h-3.5 w-3.5" /> Check-Out Selesai Bertugas
          </Button>
        )}

        {assignment.status === "CHECKED_OUT" && (
          <Button
            size="sm"
            variant="primary"
            fullWidth
            isLoading={isProcessing}
            onClick={() => handleAction("COMPLETED")}
            className="text-xs font-bold flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Konfirmasi Penugasan Selesai
          </Button>
        )}

        {assignment.status === "COMPLETED" && (
          <div className="w-full py-2 px-3 rounded-lg bg-emerald-50 border border-emerald-200 text-center text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            <span>Penugasan Telah Diselesaikan</span>
          </div>
        )}
      </div>
    </Card>
  );
}

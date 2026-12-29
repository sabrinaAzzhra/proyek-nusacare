"use client";

import React from "react";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface PermissionDeniedProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export function PermissionDenied({
  title = "Akses Ditolak",
  description = "Anda tidak memiliki wewenang atau izin untuk mengakses bagian ini.",
  actionText = "Kembali",
  onAction,
}: PermissionDeniedProps) {
  const handleAction = () => {
    if (onAction) {
      onAction();
    } else if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  return (
    <div
      role="alert"
      className="flex min-h-[360px] w-full flex-col items-center justify-center rounded-card border border-nc-border bg-nc-surface p-8 text-center shadow-nc-sm"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-nc-critical/10 text-nc-critical">
        <ShieldAlert className="h-8 w-8" aria-hidden="true" />
      </div>
      <h3 className="text-h3 text-nc-navy">{title}</h3>
      <p className="mt-2 max-w-md text-body-sm text-nc-gray">{description}</p>
      <div className="mt-6">
        <Button variant="outline" size="sm" onClick={handleAction}>
          <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          {actionText}
        </Button>
      </div>
    </div>
  );
}

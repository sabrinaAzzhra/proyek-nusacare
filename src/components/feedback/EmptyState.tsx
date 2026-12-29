"use client";

import React from "react";
import { Inbox, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title = "Belum Ada Data",
  description = "Tidak ada informasi atau aktivitas yang ditemukan saat ini.",
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  children,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`flex min-h-[280px] w-full flex-col items-center justify-center rounded-card border border-nc-border bg-nc-surface p-8 text-center shadow-nc-sm ${className}`}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-nc-bg text-nc-gray">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-h3 text-nc-navy font-bold">{title}</h3>
      <p className="mt-2 max-w-md text-body-sm text-nc-gray leading-relaxed">{description}</p>
      
      {(actionText && onAction) || (secondaryActionText && onSecondaryAction) ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionText && onAction && (
            <Button variant="primary" size="sm" onClick={onAction}>
              {actionText}
            </Button>
          )}
          {secondaryActionText && onSecondaryAction && (
            <Button variant="outline" size="sm" onClick={onSecondaryAction}>
              {secondaryActionText}
            </Button>
          )}
        </div>
      ) : null}

      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

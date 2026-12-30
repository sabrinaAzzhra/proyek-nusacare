"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-nc-border",
        className
      )}
    >
      {typeof totalItems === "number" && typeof pageSize === "number" ? (
        <p className="text-xs text-nc-gray tabular-nums">
          Menampilkan{" "}
          <strong className="font-semibold text-nc-navy">
            {Math.min((currentPage - 1) * pageSize + 1, totalItems)}–
            {Math.min(currentPage * pageSize, totalItems)}
          </strong>{" "}
          dari{" "}
          <strong className="font-semibold text-nc-navy">{totalItems}</strong> item
        </p>
      ) : (
        <p className="text-xs text-nc-gray tabular-nums">
          Halaman <strong className="font-semibold text-nc-navy">{currentPage}</strong> dari{" "}
          <strong className="font-semibold text-nc-navy">{totalPages}</strong>
        </p>
      )}

      <nav aria-label="Navigasi Halaman" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-nc-border bg-nc-surface px-3 text-xs font-semibold text-nc-navy transition-colors hover:bg-nc-bg disabled:opacity-45 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>

        {pages.map((pageNum, idx) => {
          const prev = pages[idx - 1];
          const showEllipsis = prev && pageNum - prev > 1;
          return (
            <React.Fragment key={pageNum}>
              {showEllipsis && (
                <span className="px-1.5 text-xs text-nc-gray select-none">…</span>
              )}
              <button
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={pageNum === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors",
                  pageNum === currentPage
                    ? "bg-nc-navy text-white shadow-xs"
                    : "border border-nc-border bg-nc-surface text-nc-slate hover:bg-nc-bg hover:text-nc-navy"
                )}
              >
                {pageNum}
              </button>
            </React.Fragment>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          aria-label="Halaman berikutnya"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-nc-border bg-nc-surface px-3 text-xs font-semibold text-nc-navy transition-colors hover:bg-nc-bg disabled:opacity-45 disabled:pointer-events-none"
        >
          <span>Berikutnya</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

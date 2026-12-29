import React from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { TableSkeleton } from "@/components/feedback/Skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  width?: string;
}

export interface DataTablePagination {
  page: number;
  pageSize: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (columnKey: string) => void;
  pagination?: DataTablePagination;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyTitle = "Tidak ada data",
  emptyDescription = "Data tabel belum tersedia saat ini.",
  sortColumn,
  sortDirection,
  onSort,
  pagination,
  className,
}: DataTableProps<T>) {
  if (isLoading) {
    return <TableSkeleton rows={5} />;
  }

  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  // Calculate pagination window if pagination is configured
  const totalCount = pagination ? (pagination.totalItems ?? data.length) : data.length;
  const pageSize = pagination ? pagination.pageSize : data.length;
  const currentPage = pagination ? pagination.page : 1;
  const totalPages = pagination ? Math.max(1, Math.ceil(totalCount / pageSize)) : 1;
  const startIndex = (currentPage - 1) * pageSize;

  // If caller passed full dataset, slice client-side; otherwise caller passed pre-paginated slice
  const displayData = pagination && data.length > pageSize
    ? data.slice(startIndex, startIndex + pageSize)
    : data;

  const startRecord = totalCount > 0 ? startIndex + 1 : 0;
  const endRecord = Math.min(startIndex + displayData.length, totalCount);

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-card border border-nc-border bg-nc-surface shadow-nc-sm",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-body-sm">
          <thead className="border-b border-nc-border bg-nc-bg/70 text-caption font-bold text-nc-navy uppercase tracking-wider">
            <tr>
              {columns.map((col) => {
                const isSorted = sortColumn === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={col.sortable ? (isSorted ? (sortDirection === "asc" ? "ascending" : "descending") : "none") : undefined}
                    style={{ width: col.width }}
                    className={cn(
                      "px-6 py-4 select-none",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center"
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => onSort?.(col.key)}
                        aria-label={`Urutkan kolom ${col.header}`}
                        className={cn(
                          "inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-caption text-nc-navy hover:text-nc-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded p-1 -m-1",
                          col.align === "right" && "justify-end",
                          col.align === "center" && "justify-center"
                        )}
                      >
                        <span>{col.header}</span>
                        <span className="text-nc-gray" aria-hidden="true">
                          {isSorted ? (
                            sortDirection === "asc" ? (
                              <ChevronUp className="h-3.5 w-3.5 text-nc-blue-500" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-nc-blue-500" />
                            )
                          ) : (
                            <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
                          )}
                        </span>
                      </button>
                    ) : (
                      <div
                        className={cn(
                          "inline-flex items-center gap-1.5",
                          col.align === "right" && "justify-end",
                          col.align === "center" && "justify-center"
                        )}
                      >
                        <span>{col.header}</span>
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-nc-border/60">
            {displayData.map((row) => (
              <tr
                key={keyExtractor(row)}
                className="hover:bg-nc-bg/50 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-6 py-4 text-nc-navy font-medium",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center"
                    )}
                  >
                    {col.render
                      ? col.render(row)
                      : String((row as Record<string, unknown>)[col.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Accessible Pagination Footer */}
      {pagination && (
        <nav
          role="navigation"
          aria-label="Navigasi halaman tabel"
          className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-nc-border bg-nc-bg/40 px-6 py-3 text-caption text-nc-gray"
        >
          <div className="flex items-center gap-3">
            <span>
              Menampilkan <span className="font-semibold text-nc-navy">{startRecord}</span>-
              <span className="font-semibold text-nc-navy">{endRecord}</span> dari{" "}
              <span className="font-semibold text-nc-navy">{totalCount}</span> data
            </span>

            {pagination.onPageSizeChange && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px]">Baris:</span>
                <select
                  aria-label="Pilih jumlah baris per halaman"
                  value={pagination.pageSize}
                  onChange={(e) => pagination.onPageSizeChange?.(Number(e.target.value))}
                  className="rounded-lg border border-nc-border bg-nc-surface px-2 py-1 text-caption text-nc-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
                >
                  {(pagination.pageSizeOptions || [10, 20, 50]).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => pagination.onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Halaman sebelumnya"
              className={cn(
                "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                currentPage <= 1
                  ? "opacity-40 cursor-not-allowed text-nc-gray"
                  : "hover:bg-nc-bg hover:text-nc-blue-600"
              )}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                // Show current, first, last, and immediate siblings
                if (p === 1 || p === totalPages) return true;
                return Math.abs(p - currentPage) <= 1;
              })
              .map((p) => {
                const isActive = p === currentPage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => pagination.onPageChange(p)}
                    aria-label={`Halaman ${p}`}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg font-bold text-caption transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                      isActive
                        ? "bg-nc-blue-500 text-white shadow-nc-xs"
                        : "border border-nc-border bg-nc-surface text-nc-navy hover:bg-nc-bg hover:text-nc-blue-600"
                    )}
                  >
                    {p}
                  </button>
                );
              })}

            <button
              type="button"
              onClick={() => pagination.onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label="Halaman berikutnya"
              className={cn(
                "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                currentPage >= totalPages
                  ? "opacity-40 cursor-not-allowed text-nc-gray"
                  : "hover:bg-nc-bg hover:text-nc-blue-600"
              )}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

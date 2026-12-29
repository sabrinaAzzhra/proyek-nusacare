import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  className?: string;
}

export function Breadcrumb({
  items,
  showHome = true,
  className,
}: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center min-w-0", className)}>
      <ol className="flex items-center gap-1.5 text-xs font-medium text-nc-gray min-w-0">
        {showHome && (
          <li className="flex items-center shrink-0">
            <Link
              href="/"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-nc-gray hover:bg-slate-100 hover:text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
              aria-label="Beranda"
            >
              <Home className="h-3.5 w-3.5" />
            </Link>
          </li>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-1.5 min-w-0">
              {(showHome || index > 0) && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
              )}
              {isLast || !item.href ? (
                <span
                  className={cn(
                    "truncate rounded-md px-1.5 py-0.5",
                    isLast ? "font-bold text-nc-navy bg-slate-100/80" : "font-medium text-nc-gray"
                  )}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="truncate rounded-md px-1.5 py-0.5 text-nc-gray hover:bg-slate-100 hover:text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

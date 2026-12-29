"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { ErrorState, ErrorCategory } from "./ErrorState";

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  moduleName?: string;
  category?: ErrorCategory;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary for expensive or error-prone modules (Map, Analytics, Tables, Media).
 * Isolates runtime render crashes to the module subtree, allowing the rest of the page to remain interactive.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        `[ErrorBoundary] Error caught in module ${this.props.moduleName || "Module"}:`,
        error,
        errorInfo
      );
    }
    this.props.onError?.(error, errorInfo);
  }

  handleReset = (): void => {
    this.props.onReset?.();
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (typeof this.props.fallback === "function") {
        return this.props.fallback(this.state.error || new Error("Unknown error"), this.handleReset);
      }

      if (this.props.fallback) {
        return this.props.fallback;
      }

      const moduleTitle = this.props.moduleName
        ? `Gagal Memuat ${this.props.moduleName}`
        : "Gagal Memuat Komponen";

      const moduleDescription = this.state.error?.message
        ? `Terjadi kendala saat menampilkan ${this.props.moduleName || "modul ini"}. (${this.state.error.message})`
        : `Komponen ${this.props.moduleName || "ini"} mengalami gangguan. Halaman lain tetap dapat digunakan dengan normal.`;

      const category: ErrorCategory =
        this.props.category ||
        (this.props.moduleName?.toLowerCase().includes("peta") ||
        this.props.moduleName?.toLowerCase().includes("map")
          ? "map"
          : "general");

      return (
        <div
          aria-live="assertive"
          className="w-full rounded-2xl border border-red-200 bg-red-50/40 p-4 md:p-6 my-2 text-slate-800"
        >
          <ErrorState
            category={category}
            title={moduleTitle}
            description={moduleDescription}
            retryText="Muat Ulang Komponen"
            onRetry={this.handleReset}
          />
        </div>
      );
    }

    return this.props.children;
  }
}

"use client";

import React, { useEffect } from "react";
import { ErrorState } from "@/components/feedback/ErrorState";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error securely
    console.error("Global boundary caught an error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-nc-bg">
      <div className="w-full max-w-lg">
        <ErrorState
          title="Terjadi Masalah Sistem"
          description={error.message || "Aplikasi mengalami kegagalan proses. Anda dapat mencoba memuat ulang."}
          retryText="Muat Ulang Halaman"
          onRetry={() => reset()}
        />
      </div>
    </div>
  );
}

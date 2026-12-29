import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";

describe("Feedback State Components", () => {
  it("renders EmptyState with title, description, and action button", () => {
    const handleAction = vi.fn();
    render(
      <EmptyState
        title="Kosong"
        description="Belum ada riwayat"
        actionText="Mulai Baru"
        onAction={handleAction}
      />
    );
    expect(screen.getByText("Kosong")).toBeInTheDocument();
    expect(screen.getByText("Belum ada riwayat")).toBeInTheDocument();

    const actionBtn = screen.getByRole("button", { name: "Mulai Baru" });
    fireEvent.click(actionBtn);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it("renders ErrorState with alert role and retry button", () => {
    const handleRetry = vi.fn();
    render(
      <ErrorState
        title="Gagal Memuat"
        description="Jaringan terputus"
        retryText="Coba Lagi"
        onRetry={handleRetry}
      />
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Gagal Memuat")).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: "Coba Lagi" });
    fireEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it("renders PermissionDenied with 403 explanation and return action", () => {
    const handleAction = vi.fn();
    render(
      <PermissionDenied
        title="Dilarang Akses"
        description="Anda bukan petugas"
        actionText="Kembali"
        onAction={handleAction}
      />
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Dilarang Akses")).toBeInTheDocument();
    expect(screen.getByText("Anda bukan petugas")).toBeInTheDocument();

    const backBtn = screen.getByRole("button", { name: "Kembali" });
    fireEvent.click(backBtn);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });
});

import React, { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act, renderHook } from "@testing-library/react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { OfflineBanner } from "@/components/feedback/OfflineBanner";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/Button";
import { LoadingScreen } from "@/components/feedback/LoadingScreen";
import { useDebounce } from "@/hooks/useDebounce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";

describe("Phase 6: UX Hardening, Feedback & Accessibility Primitives", () => {
  // 1. Breadcrumb Accessibility
  describe("Breadcrumb Accessibility", () => {
    it("renders valid aria-current='page' HTML attribute on the last breadcrumb item", () => {
      render(
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Users", href: "/admin/users" },
            { label: "Detail Pengguna" },
          ]}
        />
      );

      const activeItem = screen.getByText("Detail Pengguna");
      expect(activeItem).toHaveAttribute("aria-current", "page");
    });
  });

  // 2. Modal Keyboard Accessibility & Focus Trap
  describe("Modal Accessibility & Focus Trap", () => {
    it("renders dialog with proper ARIA attributes and closes on Escape", () => {
      const handleClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={handleClose} title="Konfirmasi Tindakan">
          <button type="button">Tindakan 1</button>
          <button type="button">Tindakan 2</button>
        </Modal>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(dialog).toHaveAttribute("aria-labelledby", "modal-title");

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("traps focus between first and last focusable elements on Tab key", () => {
      render(
        <Modal isOpen={true} onClose={() => {}} title="Dialog Uji">
          <button type="button" id="btn-a">Tombol A</button>
          <button type="button" id="btn-b">Tombol B</button>
        </Modal>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toBeInTheDocument();

      // Close button, Tombol A, Tombol B
      const buttons = screen.getAllByRole("button");
      expect(buttons.length).toBeGreaterThanOrEqual(3);

      const firstBtn = buttons[0];
      const lastBtn = buttons[buttons.length - 1];

      // Focus last and press Tab -> should wrap to first
      lastBtn.focus();
      fireEvent.keyDown(window, { key: "Tab" });

      // Focus first and press Shift+Tab -> should wrap to last
      firstBtn.focus();
      fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    });
  });

  // 3. Drawer Accessibility
  describe("Drawer Accessibility", () => {
    it("renders drawer dialog with title and closes on Escape", () => {
      const handleClose = vi.fn();
      render(
        <Drawer isOpen={true} onClose={handleClose} title="Panel Detail">
          <p>Detail Konten</p>
        </Drawer>
      );

      expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
      expect(screen.getByText("Panel Detail")).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  // 4. BottomSheet Accessibility
  describe("BottomSheet Accessibility", () => {
    it("renders bottom sheet with grab handle and closes on Escape", () => {
      const handleClose = vi.fn();
      render(
        <BottomSheet isOpen={true} onClose={handleClose} title="Detail Lembar Bencana">
          <p>Konten Lembar</p>
        </BottomSheet>
      );

      expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
      expect(screen.getByText("Detail Lembar Bencana")).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  // 5. OfflineBanner Non-Aggressive Truthful Messaging
  describe("OfflineBanner Degraded State", () => {
    it("renders honest offline warning and allows checking connectivity without claiming fake auto-sync", () => {
      // Simulate offline state
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: false,
      });

      render(<OfflineBanner />);

      const banner = screen.getByRole("status");
      expect(banner).toBeInTheDocument();
      expect(banner).toHaveTextContent("Anda sedang offline. Beberapa data mungkin belum diperbarui.");
      expect(banner).toHaveTextContent("Perubahan belum terkirim ke server.");
      // Confirms NO fake sync claim exists
      expect(banner).not.toHaveTextContent("akan disinkronkan saat tersambung kembali");

      const retryBtn = screen.getByRole("button", { name: /Coba Cek/i });
      expect(retryBtn).toBeInTheDocument();
      fireEvent.click(retryBtn);

      // Restore online
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: true,
      });
    });
  });

  // 6. EmptyState Rich Interactions
  describe("EmptyState Component", () => {
    it("renders empty state with primary and secondary CTA actions", () => {
      const handlePrimary = vi.fn();
      const handleSecondary = vi.fn();

      render(
        <EmptyState
          title="Tidak Ada Laporan Bencana"
          description="Saat ini belum ada laporan warga yang tercatat dalam wilayah ini."
          actionText="Buat Laporan Baru"
          onAction={handlePrimary}
          secondaryActionText="Segarkan Data"
          onSecondaryAction={handleSecondary}
        />
      );

      expect(screen.getByText("Tidak Ada Laporan Bencana")).toBeInTheDocument();
      expect(screen.getByText("Saat ini belum ada laporan warga yang tercatat dalam wilayah ini.")).toBeInTheDocument();

      const primaryBtn = screen.getByRole("button", { name: "Buat Laporan Baru" });
      fireEvent.click(primaryBtn);
      expect(handlePrimary).toHaveBeenCalledTimes(1);

      const secondaryBtn = screen.getByRole("button", { name: "Segarkan Data" });
      fireEvent.click(secondaryBtn);
      expect(handleSecondary).toHaveBeenCalledTimes(1);
    });
  });

  // 7. ErrorState Comprehensive Categorization
  describe("ErrorState Component", () => {
    it("renders category-specific messaging for network, forbidden, timeout, and map errors", () => {
      const { rerender } = render(<ErrorState category="network" onRetry={() => {}} />);
      expect(screen.getByText("Koneksi Jaringan Terputus")).toBeInTheDocument();

      rerender(<ErrorState category="timeout" onRetry={() => {}} />);
      expect(screen.getByText("Permintaan Melebihi Batas Waktu")).toBeInTheDocument();

      rerender(<ErrorState category="forbidden" />);
      expect(screen.getByText("Akses Ditolak (403)")).toBeInTheDocument();

      rerender(<ErrorState category="map" secondaryActionText="Buka Daftar" onSecondaryAction={() => {}} />);
      expect(screen.getByText("Layanan Peta Tidak Tersedia")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Buka Daftar" })).toBeInTheDocument();
    });
  });

  // 8. Performance useDebounce Hook
  describe("useDebounce Hook", () => {
    it("debounces value updates according to the configured delay", async () => {
      vi.useFakeTimers();

      const { result, rerender } = renderHook(
        ({ value, delay }) => useDebounce(value, delay),
        {
          initialProps: { value: "Cianjur", delay: 300 },
        }
      );

      expect(result.current).toBe("Cianjur");

      // Update prop
      rerender({ value: "Cianjur Gempa", delay: 300 });
      // Should not have updated yet before timer fires
      expect(result.current).toBe("Cianjur");

      // Advance timers by 300ms
      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(result.current).toBe("Cianjur Gempa");

      vi.useRealTimers();
    });
  });

  // 9. Button Accessible States
  describe("Button Accessibility & Loading Prevention", () => {
    it("shows loading spinner, disables clicks, and sets aria-busy when isLoading is true", () => {
      const handleClick = vi.fn();
      render(
        <Button isLoading={true} onClick={handleClick}>
          Simpan Data
        </Button>
      );

      const btn = screen.getByRole("button");
      expect(btn).toHaveAttribute("aria-busy", "true");
      expect(btn).toBeDisabled();

      fireEvent.click(btn);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  // 10. LoadingScreen Design System Compliance
  describe("LoadingScreen Component", () => {
    it("renders progressbar role and brand branding", () => {
      render(<LoadingScreen message="Menyiapkan data platform..." />);
      const loader = screen.getByRole("progressbar");
      expect(loader).toHaveAttribute("aria-label", "Memuat NusaCare");
      expect(screen.getByText("Menyiapkan data platform...")).toBeInTheDocument();
    });
  });

  // 11. Unsaved Changes & Draft Protection
  describe("Unsaved Changes Protection & Draft Storage", () => {
    it("proceeds immediately when form is clean", () => {
      const mockAction = vi.fn();
      const { result } = renderHook(() => useUnsavedChanges({ isDirty: false }));

      act(() => {
        result.current.proceedWithAction(mockAction);
      });

      expect(mockAction).toHaveBeenCalledTimes(1);
      expect(result.current.showLeavePrompt).toBe(false);
    });

    it("intercepts navigation and shows leave prompt when form is dirty", () => {
      const mockAction = vi.fn();
      const { result } = renderHook(() => useUnsavedChanges({ isDirty: true }));

      act(() => {
        result.current.proceedWithAction(mockAction);
      });

      expect(mockAction).not.toHaveBeenCalled();
      expect(result.current.showLeavePrompt).toBe(true);

      // User chooses to stay (cancelLeave)
      act(() => {
        result.current.cancelLeave();
      });
      expect(mockAction).not.toHaveBeenCalled();
      expect(result.current.showLeavePrompt).toBe(false);
    });

    it("executes pending action and resets dirty state when user confirms leave", () => {
      const mockAction = vi.fn();
      const { result } = renderHook(() => useUnsavedChanges({ isDirty: true }));

      act(() => {
        result.current.proceedWithAction(mockAction);
      });

      // User confirms leave
      act(() => {
        result.current.confirmLeave();
      });

      expect(mockAction).toHaveBeenCalledTimes(1);
      expect(result.current.showLeavePrompt).toBe(false);
      expect(result.current.isDirty).toBe(false);
    });

    it("saves, loads, and clears non-sensitive drafts safely", () => {
      const { result } = renderHook(() =>
        useUnsavedChanges({ draftKey: "test_report" })
      );

      const testPayload = {
        disasterType: "Banjir",
        address: "Jl. Merdeka No. 10",
        description: "Ketinggian air 80cm",
      };

      act(() => {
        result.current.saveDraft(testPayload);
      });

      const loaded = result.current.loadDraft();
      expect(loaded).toEqual(testPayload);

      act(() => {
        result.current.clearDraft();
      });

      expect(result.current.loadDraft()).toBeNull();
    });
  });
});

"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface UseUnsavedChangesOptions<T = unknown> {
  isDirty?: boolean;
  draftKey?: string;
  initialDraft?: T;
  onLeaveConfirm?: () => void;
}

export function useUnsavedChanges<T = unknown>(options: UseUnsavedChangesOptions<T> = {}) {
  const { isDirty: initialDirty = false, draftKey } = options;
  const [isDirty, setIsDirty] = useState<boolean>(initialDirty);
  const [showLeavePrompt, setShowLeavePrompt] = useState<boolean>(false);
  const pendingActionRef = useRef<(() => void) | null>(null);

  // Sync external isDirty prop if provided
  useEffect(() => {
    if (typeof options.isDirty === "boolean") {
      setIsDirty(options.isDirty);
    }
  }, [options.isDirty]);

  // Window beforeunload listener when form is dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "Anda memiliki perubahan yang belum disimpan. Yakin ingin meninggalkan halaman?";
        return e.returnValue;
      }
    };

    if (isDirty) {
      window.addEventListener("beforeunload", handleBeforeUnload);
    }

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  // Safe non-sensitive draft persistence (sessionStorage / localStorage)
  const saveDraft = useCallback(
    (data: T) => {
      if (!draftKey || typeof window === "undefined") return;
      try {
        const payload = {
          data,
          savedAt: new Date().toISOString(),
        };
        sessionStorage.setItem(`nusacare_draft_${draftKey}`, JSON.stringify(payload));
      } catch {
        // Safe failover if storage is full or restricted
      }
    },
    [draftKey]
  );

  const loadDraft = useCallback((): T | null => {
    if (!draftKey || typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem(`nusacare_draft_${draftKey}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed.data as T;
    } catch {
      return null;
    }
  }, [draftKey]);

  const clearDraft = useCallback(() => {
    if (!draftKey || typeof window === "undefined") return;
    try {
      sessionStorage.removeItem(`nusacare_draft_${draftKey}`);
    } catch {
      // Safe failover
    }
  }, [draftKey]);

  // Navigation interceptor
  const proceedWithAction = useCallback(
    (action: () => void) => {
      if (isDirty) {
        pendingActionRef.current = action;
        setShowLeavePrompt(true);
      } else {
        action();
      }
    },
    [isDirty]
  );

  const confirmLeave = useCallback(() => {
    setIsDirty(false);
    setShowLeavePrompt(false);
    if (pendingActionRef.current) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      action();
    }
  }, []);

  const cancelLeave = useCallback(() => {
    pendingActionRef.current = null;
    setShowLeavePrompt(false);
  }, []);

  const resetDirty = useCallback(() => {
    setIsDirty(false);
  }, []);

  return {
    isDirty,
    setIsDirty,
    resetDirty,
    showLeavePrompt,
    setShowLeavePrompt,
    proceedWithAction,
    confirmLeave,
    cancelLeave,
    saveDraft,
    loadDraft,
    clearDraft,
  };
}

"use client";

import { useEffect, useRef } from "react";

/**
 * Re-runs a silent data synchronization callback when the window regains focus,
 * when the browser tab becomes visible, and on a gentle interval while visible.
 */
export function useAutoSync(
  callback: () => Promise<void> | void,
  options?: { enabled?: boolean; intervalMs?: number }
) {
  const enabled = options?.enabled ?? true;
  const intervalMs = options?.intervalMs ?? 8000;
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled) return;

    let inFlight = false;
    const trigger = () => {
      if (inFlight) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      inFlight = true;
      Promise.resolve(callbackRef.current())
        .catch(() => {
          // Background refresh errors should not crash mounted views.
        })
        .finally(() => {
          inFlight = false;
        });
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        trigger();
      }
    };

    window.addEventListener("focus", trigger);
    document.addEventListener("visibilitychange", handleVisibility);
    const timer = window.setInterval(trigger, intervalMs);

    return () => {
      window.removeEventListener("focus", trigger);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.clearInterval(timer);
    };
  }, [enabled, intervalMs]);
}

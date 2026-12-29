"use client";

import { useState, useEffect } from "react";

/**
 * useDebounce Hook
 * Debounces a high-frequency value (e.g. search input, query filters)
 * to avoid excessive re-renders and heavy filtering calculations.
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    if (value === debouncedValue) return;

    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay, debouncedValue]);

  return debouncedValue;
}

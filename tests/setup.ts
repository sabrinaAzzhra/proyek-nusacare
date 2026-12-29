import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock Next.js navigation hooks universally
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useParams: () => ({}),
}));

// Mock matchMedia for window if not available in jsdom
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

// Mock window.scrollTo for jsdom
Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: vi.fn(),
});

// Mock localStorage for test environment
const createStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = String(value);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    get length() {
      return Object.keys(store).length;
    },
    key: (index: number) => Object.keys(store)[index] || null,
  };
};

const storageInstance = createStorageMock();
const sessionInstance = createStorageMock();

Object.defineProperty(window, "localStorage", {
  value: storageInstance,
  writable: true,
});
Object.defineProperty(globalThis, "localStorage", {
  value: storageInstance,
  writable: true,
});

Object.defineProperty(window, "sessionStorage", {
  value: sessionInstance,
  writable: true,
});
Object.defineProperty(globalThis, "sessionStorage", {
  value: sessionInstance,
  writable: true,
});


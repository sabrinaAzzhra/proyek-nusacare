"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { PUBLIC_NAV_ITEMS } from "@/config/navigation";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/AuthContext";
import { Role } from "@/types/role";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { role, loginAs, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hamburgerRef = React.useRef<HTMLButtonElement>(null);

  // Close mobile menu on Escape and return focus to hamburger button
  React.useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-nc-border bg-nc-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded-xl">
          <Logo size="md" showText={true} />
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Navigasi Utama Desktop" className="hidden md:flex items-center gap-1">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-body-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                  isActive
                    ? "bg-nc-blue-50/90 text-nc-navy font-bold after:absolute after:bottom-0.5 after:left-3.5 after:right-3.5 after:h-0.5 after:rounded-full after:bg-nc-blue-500"
                    : "text-nc-slate hover:bg-nc-bg hover:text-nc-navy"
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Role Quick Switcher, Auth CTA & Mobile Hamburger */}
        <div className="flex items-center gap-2.5">
          {/* Quick Role Switcher strictly hidden in production or when disabled */}
          {process.env.NODE_ENV !== "production" &&
            process.env.NEXT_PUBLIC_ENV !== "production" &&
            process.env.NEXT_PUBLIC_ENABLE_ROLE_TEST_PANEL === "true" && (
            <div className="hidden xl:flex items-center gap-1 rounded-lg border border-nc-border bg-nc-bg p-1 text-caption">
              <span className="px-2 text-nc-gray font-medium">Dev QA:</span>
              {(["guest", "user", "officer", "partner", "admin"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    if (r === "guest") {
                      logout();
                      router.push("/");
                    } else {
                      loginAs(r);
                      const dest =
                        r === "officer"
                          ? "/officer"
                          : r === "partner"
                          ? "/partner"
                          : r === "admin"
                          ? "/admin"
                          : "/app";
                      router.push(dest);
                    }
                  }}
                  className={cn(
                    "rounded-md px-2 py-0.5 font-bold uppercase transition-colors text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                    role === r
                      ? "bg-nc-navy text-white shadow-xs"
                      : "text-nc-gray hover:text-nc-navy"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          {role === "guest" ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login" tabIndex={-1}>
                <Button variant="outline" size="sm">
                  Masuk
                </Button>
              </Link>
              <Link href="/register" tabIndex={-1}>
                <Button variant="secondary" size="sm">
                  Daftar
                </Button>
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href={
                  role === "officer"
                    ? "/officer"
                    : role === "partner"
                    ? "/partner"
                    : role === "admin"
                    ? "/admin"
                    : "/app"
                }
                tabIndex={-1}
              >
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
              >
                Keluar
              </Button>
            </div>
          )}

          {/* Mobile Menu Hamburger Button */}
          <button
            ref={hamburgerRef}
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Tutup Menu" : "Buka Menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-nc-border bg-nc-surface text-nc-navy shadow-nc-sm md:hidden hover:bg-nc-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown for Guest / Public */}
      {isMobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          role="region"
          aria-label="Menu Navigasi Mobile"
          className="border-b border-nc-border bg-nc-surface px-4 py-4 md:hidden shadow-nc-lg animate-in slide-in-from-top-2 duration-200"
        >
          <nav aria-label="Navigasi Menu Mobile" className="flex flex-col space-y-1">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center rounded-xl px-4 py-3 text-body-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                    isActive
                      ? "bg-nc-blue-50 text-nc-navy font-bold border border-nc-blue-200/70"
                      : "text-nc-slate hover:bg-nc-bg hover:text-nc-navy"
                  )}
                >
                  {item.title}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-nc-border flex flex-col gap-2">
              {role === "guest" ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">
                      Masuk
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="secondary" size="sm" className="w-full">
                      Daftar
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={
                      role === "officer"
                        ? "/officer"
                        : role === "partner"
                        ? "/partner"
                        : role === "admin"
                        ? "/admin"
                        : "/app"
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Button variant="secondary" size="sm" className="w-full">
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                      router.push("/");
                    }}
                  >
                    Keluar
                  </Button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

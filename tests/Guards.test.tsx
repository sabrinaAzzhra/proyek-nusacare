import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { RoleGuard } from "@/components/layout/RoleGuard";

describe("Access Control Guards", () => {
  it("denies access when user role is not in allowed roles", () => {
    // Default role in AuthProvider is "guest"
    render(
      <AuthProvider>
        <RoleGuard roles={["officer", "admin"]}>
          <div>Konten Rahasia Petugas</div>
        </RoleGuard>
      </AuthProvider>
    );

    expect(screen.queryByText("Konten Rahasia Petugas")).not.toBeInTheDocument();
    expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
  });

  it("permits access when user role is in allowed roles", () => {
    render(
      <AuthProvider>
        <RoleGuard roles={["guest", "user"]}>
          <div>Konten Publik Warga</div>
        </RoleGuard>
      </AuthProvider>
    );

    expect(screen.getByText("Konten Publik Warga")).toBeInTheDocument();
  });
});

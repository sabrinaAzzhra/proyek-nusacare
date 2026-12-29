import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Switch } from "@/components/ui/Switch";
import AdminSettingsPage from "@/app/(admin)/admin/settings/page";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";
import { mockStore } from "@/lib/data/mockStore";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/admin/settings",
}));

describe("Switch Component & Admin Settings Toggle", () => {
  it("renders unchecked switch with slate background and allows toggle", () => {
    const handleCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch
        checked={false}
        onCheckedChange={handleCheckedChange}
        aria-label="Test Switch"
      />
    );

    const switchBtn = screen.getByRole("switch", { name: "Test Switch" });
    expect(switchBtn).toBeInTheDocument();
    expect(switchBtn).toHaveAttribute("aria-checked", "false");
    expect(switchBtn.className).toContain("bg-slate-200");
    expect(switchBtn.className).not.toContain("bg-nc-blue-600");

    fireEvent.click(switchBtn);
    expect(handleCheckedChange).toHaveBeenCalledWith(true);

    // Rerender as checked
    rerender(
      <Switch
        checked={true}
        onCheckedChange={handleCheckedChange}
        aria-label="Test Switch"
      />
    );
    expect(switchBtn).toHaveAttribute("aria-checked", "true");
    expect(switchBtn.className).toContain("bg-nc-blue-600");
  });

  it("toggles maintenance mode switch color and state in AdminSettingsPage", async () => {
    mockStore.reset();
    localStorage.setItem("nc_role", "admin");
    localStorage.setItem(
      "nc_user",
      JSON.stringify({
        id: "admin-1",
        name: "Super Admin",
        role: "admin",
        permissions: ["admin.settings.manage"],
        scopes: [{ type: "national", name: "Indonesia" }],
        isActive: true,
      })
    );

    render(
      <AuthProvider>
        <ToastProvider>
          <AdminSettingsPage />
        </ToastProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Pengaturan Sistem (System Settings)")).toBeInTheDocument();
    });

    const maintenanceSwitch = screen.getByRole("switch", { name: "Mode Pemeliharaan" });
    expect(maintenanceSwitch).toBeInTheDocument();

    // Initial state is inactive (false -> bg-slate-200)
    expect(maintenanceSwitch).toHaveAttribute("aria-checked", "false");
    expect(maintenanceSwitch.className).toContain("bg-slate-200");

    // Click to toggle ON
    fireEvent.click(maintenanceSwitch);

    // After click, should immediately change state and color to bg-nc-blue-600
    expect(maintenanceSwitch).toHaveAttribute("aria-checked", "true");
    expect(maintenanceSwitch.className).toContain("bg-nc-blue-600");

    // Click to toggle OFF
    fireEvent.click(maintenanceSwitch);
    expect(maintenanceSwitch).toHaveAttribute("aria-checked", "false");
    expect(maintenanceSwitch.className).toContain("bg-slate-200");
  });
});

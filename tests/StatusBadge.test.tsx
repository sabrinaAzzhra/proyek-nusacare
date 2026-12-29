import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/components/ui/StatusBadge";

describe("StatusBadge Component", () => {
  it("renders with status label text (never color alone)", () => {
    render(<StatusBadge status="critical" label="Kritis / Darurat" />);
    expect(screen.getByText("Kritis / Darurat")).toBeInTheDocument();
  });

  it("renders count badge when provided", () => {
    render(<StatusBadge status="warning" label="Butuh Aksi" count={5} />);
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("Butuh Aksi")).toBeInTheDocument();
  });

  it("applies correct status colors", () => {
    const { container, rerender } = render(
      <StatusBadge status="critical" label="Kritis" />
    );
    expect(container.firstChild).toHaveClass("text-nc-critical");

    rerender(<StatusBadge status="success" label="Aman" />);
    expect(container.firstChild).toHaveClass("text-nc-success");

    rerender(<StatusBadge status="pending" label="Pending" />);
    expect(container.firstChild).toHaveClass("text-nc-pending");

    rerender(<StatusBadge status="info" label="Info" />);
    expect(container.firstChild).toHaveClass("text-nc-info");
  });
});

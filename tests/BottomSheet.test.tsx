import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BottomSheet } from "@/components/ui/BottomSheet";

describe("BottomSheet Primitive Component", () => {
  it("does not render when closed", () => {
    render(
      <BottomSheet isOpen={false} onClose={() => {}} title="Opsi Sheet">
        <p>Konten Sheet</p>
      </BottomSheet>
    );
    expect(screen.queryByText("Konten Sheet")).not.toBeInTheDocument();
  });

  it("renders when isOpen is true", () => {
    render(
      <BottomSheet isOpen={true} onClose={() => {}} title="Opsi Sheet">
        <p>Konten Sheet</p>
      </BottomSheet>
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Opsi Sheet")).toBeInTheDocument();
    expect(screen.getByText("Konten Sheet")).toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", () => {
    const handleClose = vi.fn();
    render(
      <BottomSheet isOpen={true} onClose={handleClose} title="Opsi Sheet">
        <p>Konten Sheet</p>
      </BottomSheet>
    );
    const closeBtn = screen.getByLabelText("Tutup lembar");
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});

import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Input } from "@/components/ui/Input";

describe("Input Primitive Component", () => {
  it("renders with label associated with the input", () => {
    render(<Input label="Nama Lengkap" id="fullname" />);
    const label = screen.getByText("Nama Lengkap");
    const input = screen.getByLabelText("Nama Lengkap");

    expect(label).toBeInTheDocument();
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("id", "fullname");
  });

  it("renders required indicator when required is true", () => {
    render(<Input label="Nomor Telepon" required />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("renders error message and sets aria-invalid", () => {
    render(
      <Input
        label="Email"
        id="email"
        error="Format email tidak valid"
      />
    );
    const input = screen.getByLabelText("Email");
    const errorMsg = screen.getByRole("alert");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(errorMsg).toHaveTextContent("Format email tidak valid");
  });

  it("handles input change events", () => {
    const handleChange = vi.fn();
    render(<Input placeholder="Cari..." onChange={handleChange} />);
    const input = screen.getByPlaceholderText("Cari...");

    fireEvent.change(input, { target: { value: "Banjir" } });
    expect(handleChange).toHaveBeenCalled();
  });

  it("is disabled when disabled prop is set", () => {
    render(<Input placeholder="Disabled" disabled />);
    expect(screen.getByPlaceholderText("Disabled")).toBeDisabled();
  });
});

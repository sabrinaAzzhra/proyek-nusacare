import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "@/components/ui/Button";

describe("Button Primitive Component", () => {
  it("renders correctly with children text", () => {
    render(<Button>Kirim Laporan</Button>);
    expect(screen.getByRole("button", { name: "Kirim Laporan" })).toBeInTheDocument();
  });

  it("handles click events", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Klik Saya</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire click when disabled", () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("shows loading spinner and disables clicks when isLoading is true", () => {
    const handleClick = vi.fn();
    render(
      <Button isLoading onClick={handleClick}>
        Memproses
      </Button>
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders all locked variants correctly", () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-nc-pink-500");

    rerender(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-nc-blue-500");

    rerender(<Button variant="gradient">Gradient</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-nc-gradient");

    rerender(<Button variant="outline">Outline</Button>);
    expect(screen.getByRole("button")).toHaveClass("border-nc-blue-500");

    rerender(<Button variant="danger">Danger</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-nc-critical");
  });

  it("preserves text-caption and height classes when combined with text-white and border overrides", () => {
    const { rerender } = render(
      <Button size="sm" variant="secondary">
        Jelajahi Kampanye
      </Button>
    );
    const btn1 = screen.getByRole("button", { name: "Jelajahi Kampanye" });
    expect(btn1).toHaveClass("h-9");
    expect(btn1).toHaveClass("text-caption");

    rerender(
      <Button
        size="sm"
        variant="outline"
        className="border border-white/40 text-white hover:bg-white/10"
      >
        Riwayat Donasi Saya
      </Button>
    );
    const btn2 = screen.getByRole("button", { name: "Riwayat Donasi Saya" });
    expect(btn2).toHaveClass("h-9");
    expect(btn2).toHaveClass("text-caption");
    expect(btn2).toHaveClass("text-white");
    expect(btn2).toHaveClass("px-3.5");
  });
});


import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoadingScreen } from "@/components/feedback/LoadingScreen";

describe("LoadingScreen Component", () => {
  it("renders with progressbar role and logo", () => {
    render(<LoadingScreen message="Memuat aplikasi..." />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByAltText("NusaCare Logo")).toBeInTheDocument();
    expect(screen.getByText("Stronger Communities")).toBeInTheDocument();
    expect(screen.getByText("Memuat aplikasi...")).toBeInTheDocument();
  });
});

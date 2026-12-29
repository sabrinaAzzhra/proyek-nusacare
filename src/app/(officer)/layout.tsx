import React from "react";
import { RoleGuard } from "@/components/layout/RoleGuard";

export default function OfficerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard roles={["officer"]}>
      {children}
    </RoleGuard>
  );
}

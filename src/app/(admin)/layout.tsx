import React from "react";
import { RoleGuard } from "@/components/layout/RoleGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard roles={["admin"]}>
      {children}
    </RoleGuard>
  );
}

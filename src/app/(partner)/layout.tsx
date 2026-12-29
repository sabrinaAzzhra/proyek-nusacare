import React from "react";
import { RoleGuard } from "@/components/layout/RoleGuard";

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard roles={["partner"]}>
      {children}
    </RoleGuard>
  );
}

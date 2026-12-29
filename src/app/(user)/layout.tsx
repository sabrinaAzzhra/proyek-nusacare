import React from "react";
import { RoleGuard } from "@/components/layout/RoleGuard";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard roles={["user"]}>
      {children}
    </RoleGuard>
  );
}

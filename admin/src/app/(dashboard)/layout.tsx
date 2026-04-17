"use client";

import React from "react";
import { SidebarProvider } from "@/context/SidebarContext";
import { AdminLayoutShell } from "@/components/layout/AdminLayoutShell";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <AdminLayoutShell>
        {children}
      </AdminLayoutShell>
    </SidebarProvider>
  );
}

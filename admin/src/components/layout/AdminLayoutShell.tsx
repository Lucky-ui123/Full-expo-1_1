"use client";

import React from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useSidebar } from "@/context/SidebarContext";
import { cn } from "@/lib/utils";

export const AdminLayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex w-full overflow-hidden">
      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div 
        className={cn(
          "flex-1 flex flex-col min-h-screen relative overflow-y-auto transition-all duration-300 ease-in-out",
          !isCollapsed ? "md:ml-[296px]" : "md:ml-[104px]" // Precisely matches Sidebar width (280/88) + margin-left (16)
        )}
      >
        <TopBar />
        <main className="p-4 md:p-6 pb-20 max-w-[1600px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

"use client";

import React from 'react';
import { 
  Bell, 
  Search, 
  Menu, 
  ChevronDown, 
  Globe,
  Zap
} from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';
import { cn } from '@/lib/utils';

export const TopBar = () => {
  const { toggleMobile } = useSidebar();

  return (
    <header className={cn(
      "sticky top-0 z-[50] w-full px-6 md:px-10 py-4 transition-all duration-500 bg-transparent",
    )}>
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-6">
          <button 
            onClick={toggleMobile}
            className="md:hidden p-2.5 bg-white border border-border-main rounded-lg text-text-secondary hover:text-primary-base hover:border-primary-base/50 transition-all shadow-sm"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Global Search Interface */}
          <div className="relative group hidden lg:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light group-focus-within:text-primary-base transition-colors" />
            <input 
              type="text" 
              placeholder="Search Platform..." 
              className="h-10 w-72 bg-bg-main border border-transparent pl-10 pr-12 rounded-lg text-sm shadow-sm transition-all outline-none focus:bg-white focus:border-primary-base/30 focus:ring-2 focus:ring-primary-base/5 placeholder:text-text-light"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-white border border-border-main rounded text-[10px] font-medium text-text-light pointer-events-none shadow-sm">
              ⌘K
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Quick Stats Pill */}
          <div className="hidden md:flex items-center gap-2 px-3 h-9 bg-emerald-50 border border-emerald-100 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-700">All Systems Operational</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Global Actions */}
            <div className="hidden sm:flex items-center gap-1 p-1 bg-bg-main rounded-lg border border-border-divider/50">
              <button title="Global Broadcast" className="p-2 hover:bg-white hover:text-primary-base rounded-md transition-all text-text-secondary shadow-sm">
                <Globe className="w-4 h-4" />
              </button>
              <button title="System Settings" className="p-2 hover:bg-white hover:text-primary-base rounded-md transition-all text-text-secondary shadow-sm">
                <Zap className="w-4 h-4" />
              </button>
              <button title="Notifications" className="relative p-2 hover:bg-white hover:text-primary-base rounded-md transition-all text-text-secondary shadow-sm">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary-base rounded-full" />
              </button>
            </div>

            {/* Mobile notification toggle */}
            <button className="sm:hidden relative p-2 bg-white border border-border-main rounded-lg text-text-secondary shadow-sm">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary-base rounded-full" />
            </button>

            {/* Profile Cluster */}
            <button className="flex items-center gap-2.5 p-1.5 bg-white border border-border-main rounded-lg hover:border-border-hover transition-all text-left">
              <div className="w-8 h-8 rounded-md bg-primary-base flex items-center justify-center text-white font-medium text-sm">
                AD
              </div>
              <div className="hidden md:flex flex-col pr-1">
                <span className="text-sm font-semibold text-text-primary leading-none">Super Admin</span>
                <span className="text-xs text-text-secondary mt-0.5">Admin Account</span>
              </div>
              <ChevronDown className="w-4 h-4 text-text-light mr-1 hidden md:block" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

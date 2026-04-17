"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LogOut,
  LayoutDashboard,
  Hotel,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldCheck,
  Users,
  Settings,
  Briefcase
} from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Workers', href: '/workers', icon: Users },
  { label: 'Customers', href: '/customers', icon: Users },
  { label: 'Hotels', href: '/hotels', icon: Hotel },
  { label: 'Bookings', href: '/bookings', icon: CalendarCheck },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar = () => {
  const pathname = usePathname();
  const { isCollapsed, toggleSidebar, isMobileOpen, toggleMobile } = useSidebar();

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-[60] md:hidden backdrop-blur-md transition-opacity"
          onClick={toggleMobile}
        />
      )}

      <aside className={cn(
        "h-[calc(100vh-2rem)] my-4 ml-4 bg-white border border-border-main rounded-xl flex flex-col fixed left-0 top-0 z-[70] transition-all duration-300 ease-in-out shadow-sm",
        isCollapsed ? "w-[88px]" : "w-[280px]",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        {/* Header / Logo */}
        <div className={cn("p-6 flex items-center justify-between", isCollapsed && "px-0 justify-center")}>
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-base rounded-[12px] flex items-center justify-center shrink-0">
              <Briefcase className="text-white w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-heading font-bold text-text-primary tracking-tight">
                  Marketplace
                </span>
                <span className="text-[11px] font-medium text-text-secondary">Admin Portal</span>
              </div>
            )}
          </Link>
          
          {isMobileOpen && (
            <button onClick={toggleMobile} className="md:hidden p-2 hover:bg-bg-main rounded-lg transition-colors">
              <X className="w-5 h-5 text-text-secondary" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 overflow-y-auto scrollbar-hide py-2">
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              return (
                <li key={item.href} className="relative group">
                  <Link 
                    href={item.href}
                    className={cn(
                      "flex items-center transition-all duration-200 font-medium",
                      isCollapsed ? "justify-center h-12 w-12 mx-auto rounded-lg" : "gap-3 px-4 h-12 rounded-lg",
                      isActive 
                        ? 'bg-primary-base/10 text-primary-base' 
                        : 'text-text-secondary hover:bg-bg-main hover:text-text-primary'
                    )}
                  >
                    <Icon className={cn("w-[22px] h-[22px] shrink-0", isActive ? 'text-primary-base component-active' : 'text-text-light group-hover:text-text-primary')} />
                    {!isCollapsed && <span className="text-sm">{item.label}</span>}
                    
                    {/* Tooltip for collapsed mode */}
                    {isCollapsed && (
                      <div className="absolute left-16 bg-text-primary text-white px-3 py-1.5 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Institutional Status / Toggle */}
        <div className="p-4 mt-auto flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 px-2">
             <button className={cn(
                "flex items-center transition-all duration-200 text-text-secondary hover:text-status-error font-medium",
                isCollapsed ? "justify-center h-10 w-10 mx-auto" : "gap-3 h-10 flex-1"
              )}>
                <LogOut className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span className="text-sm">Log out</span>}
              </button>

              {!isCollapsed && (
                <button 
                  onClick={toggleSidebar}
                  className="w-8 h-8 rounded-lg bg-bg-main text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center shrink-0 border border-border-divider/50"
                  aria-label="Collapse Sidebar"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
          </div>

          {isCollapsed && (
            <button 
              onClick={toggleSidebar}
              className="w-10 h-10 mx-auto rounded-lg bg-bg-main text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center border border-border-divider/50"
              aria-label="Expand Sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

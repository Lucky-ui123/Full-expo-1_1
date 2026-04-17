"use client";

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const SidePanel: React.FC<SidePanelProps> = ({ isOpen, onClose, title, children }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-[80] transition-opacity duration-300",
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />

      <aside 
        className={cn(
          "fixed top-4 right-4 bottom-4 w-full max-w-[480px] bg-white shadow-lg z-[90] rounded-lg border border-border-divider transition-all duration-300 ease-in-out transform flex flex-col",
          isOpen ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0 pointer-events-none'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-divider bg-white shrink-0 rounded-t-lg">
          <h2 className="text-xl font-heading font-semibold text-text-primary">{title}</h2>
          <button 
            onClick={onClose}
            className="p-2 -mr-2 bg-transparent hover:bg-bg-main text-text-secondary rounded-lg transition-colors"
            aria-label="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide bg-bg-main/10 rounded-b-lg">
          {children}
        </div>
      </aside>
    </>
  );
};

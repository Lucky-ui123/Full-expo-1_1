"use client";

import React from 'react';
import { Button } from './Button';
import { cn } from '@/lib/utils';
import { Sparkles, Globe, ShieldCheck } from 'lucide-react';

interface BannerCardProps {
  title: string;
  subtitle: string;
  actionTitle?: string;
  onAction?: () => void;
  className?: string;
}

export const BannerCard: React.FC<BannerCardProps> = ({ 
  title, 
  subtitle, 
  actionTitle, 
  onAction,
  className = '' 
}) => {
  return (
    <div className={cn(
      "relative min-h-[340px] w-full rounded-[2.5rem] bg-gradient-to-br from-red-600 via-red-500 to-rose-400 p-12 overflow-hidden flex flex-col justify-center shadow-premium-crimson group animate-in-up",
      className
    )}>
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-white/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 animate-pulse" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-red-800/10 blur-[80px] rounded-full animate-pulse blur-3xl" />
      
      {/* Decorative Icons */}
      <div className="absolute top-10 right-14 flex items-center gap-4 text-white/40 pointer-events-none group-hover:text-white transition-colors duration-700">
        <Sparkles className="w-8 h-8" />
        <Globe className="w-12 h-12" />
        <ShieldCheck className="w-10 h-10" />
      </div>

      <div className="relative z-10 max-w-3xl flex flex-col items-start gap-8">
        <div className="flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full border border-white/30 text-white text-[9px] font-black uppercase tracking-[0.2em] shadow-lg">
             <Zap className="w-3 h-3 text-yellow-300 fill-yellow-300" />
             Strategic Administrative Core
          </div>
          <h1 className="text-5xl font-display font-black text-white uppercase tracking-tighter leading-none group-hover:translate-x-2 transition-transform duration-700">
            {title}
          </h1>
          <p className="text-lg font-bold text-white/80 leading-relaxed max-w-2xl group-hover:translate-x-1 transition-transform duration-700 delay-75">
            {subtitle}
          </p>
        </div>

        {actionTitle && (
          <Button 
            title={actionTitle} 
            onClick={onAction}
            variant="glass"
            size="xl"
            className="group-hover:scale-105 transition-transform duration-500 shadow-2xl shadow-red-900/40"
          >
            <Sparkles className="w-5 h-5 text-red-500" />
          </Button>
        )}
      </div>
      
      {/* Progress Pill Indicator */}
      <div className="absolute bottom-8 right-12 flex items-center gap-2 px-4 py-2 bg-black/10 backdrop-blur-sm rounded-xl border border-white/10 shadow-inner">
         <span className="text-[9px] font-black text-white/60 uppercase tracking-[0.2em]">Operational Nexus 01</span>
      </div>
    </div>
  );
};

// Add missing Zap import
import { Zap } from 'lucide-react';

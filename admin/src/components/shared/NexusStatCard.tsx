"use client";

import React from 'react';
import { LucideIcon, TrendingUp } from 'lucide-react';
import { Card } from './Card';
import { cn } from '@/lib/utils';
import { Skeleton } from './Skeleton';

interface NexusStatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  description?: string;
  loading?: boolean;
}

export const NexusStatCard: React.FC<NexusStatCardProps> = ({
  label,
  value,
  icon: Icon,
  trend,
  description,
  loading = false,
}) => {
  return (
    <div className="group relative transition-all duration-700 hover:-translate-y-2">
      {/* Background Glow Effect - Interactive */}
      <div className="absolute inset-0 bg-primary-base rounded-[2.5rem] blur-[60px] opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
      
      <Card noPadding className="h-full border-none shadow-premium relative overflow-hidden group/nexus">
        {/* Animated Refraction Strip */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover/nexus:translate-x-[100%] transition-transform duration-1000" />
        
        <div className="p-10 flex flex-col h-full relative z-10">
          <div className="flex items-center justify-between mb-10">
            <div className="w-16 h-16 lava-gradient rounded-xl flex items-center justify-center text-white shadow-crimson-glow transform group-hover/nexus:rotate-6 group-hover/nexus:scale-110 transition-all duration-700">
              <Icon className="w-7 h-7" />
            </div>
            
            {trend && (
              <div className="flex flex-col items-end">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{trend}</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto">
            <div className="flex flex-col gap-1">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] leading-none mb-2 group-hover/nexus:text-primary-base transition-colors duration-500">
                 {label}
               </span>
               
               {loading ? (
                 <Skeleton className="h-12 w-28 mb-3 rounded-lg bg-slate-100" />
               ) : (
                 <h2 className="text-5xl font-display font-black text-slate-900 tracking-tighter leading-none italic mb-3">
                   {typeof value === 'number' ? value.toLocaleString() : value}
                 </h2>
               )}
            </div>
            
            <div className="flex items-center gap-3 pt-4 border-t border-slate-100/60 mt-2">
               <span className="w-1.5 h-1.5 rounded-full bg-primary-base animate-pulse" />
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">{description || 'Operational Baseline'}</p>
            </div>
          </div>
        </div>
        
        {/* Subtle Bottom Grain Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none" />
      </Card>
    </div>
  );
};

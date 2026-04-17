"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
  title?: string;
  subtitle?: string;
  glass?: boolean;
  animate?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  noPadding = false, 
  title, 
  subtitle,
  animate = true
}) => {
  return (
    <div 
      className={cn(
        "bg-white border border-border-divider/60 shadow-sm rounded-lg overflow-hidden transition-all duration-300",
        animate && "animate-in-up",
        className
      )}
    >
      {(title || subtitle) && (
        <div className="px-6 py-5 border-b border-border-divider/50 bg-bg-main/30">
          {title && (
            <h3 className="font-heading font-semibold text-text-primary text-lg leading-tight">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-text-secondary mt-1 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div className={cn(noPadding ? '' : 'p-6')}>
        {children}
      </div>
    </div>
  );
};

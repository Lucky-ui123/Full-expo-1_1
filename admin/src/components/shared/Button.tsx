"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  title?: string;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  title, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children,
  loading = false,
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary-base text-white hover:bg-primary-dark shadow-sm hover:shadow-md active:translate-y-px",
    secondary: "bg-bg-main text-text-primary hover:bg-[#E8E8E8] active:translate-y-px",
    outline: "bg-transparent border-2 border-border-main text-text-primary hover:border-primary-base hover:text-primary-base",
    ghost: "bg-transparent text-text-secondary hover:bg-bg-main hover:text-text-primary",
    danger: "bg-status-error text-white shadow-sm hover:bg-red-600 active:translate-y-px",
    glass: "bg-white/40 border border-border-divider/50 text-text-primary hover:bg-bg-main active:translate-y-px"
  };

  const sizes = {
    sm: "h-9 px-3 text-xs rounded-lg",
    md: "h-11 px-5 text-sm rounded-lg",
    lg: "h-12 px-6 text-base rounded-lg",
    xl: "h-14 px-8 text-base rounded-xl"
  };

  return (
    <button 
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {children}
          {title && <span>{title}</span>}
        </div>
      )}
    </button>
  );
};

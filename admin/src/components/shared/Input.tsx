import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  icon, 
  className = '',
  ...props 
}) => {
  return (
    <div className={`flex flex-col gap-2 w-full ${className}`}>
      {label && <label className="text-sm font-bold text-foreground uppercase tracking-wider">{label}</label>}
      <div className={`
        relative flex items-center bg-white border-1.5 border-neutral-border 
        rounded-input h-14 px-4 transition-all focus-within:border-primary-base focus-within:shadow-md
        ${error ? 'border-status-error' : ''}
      `}>
        {icon && <div className="mr-3 text-text-light">{icon}</div>}
        <input 
          className="flex-1 bg-transparent text-foreground placeholder:text-text-light font-semibold outline-none"
          {...props}
        />
      </div>
      {error && <span className="text-xs font-semibold text-status-error ml-1">{error}</span>}
    </div>
  );
};

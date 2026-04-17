import React from 'react';
import Image from 'next/image';

interface AvatarProps {
  src?: string;
  name: string;
  size?: number;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 48, className = '' }) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div 
      className={`relative overflow-hidden rounded-full bg-neutral-background flex items-center justify-center border-2 border-white shadow-sm ${className}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image 
          src={src} 
          alt={name} 
          width={size} 
          height={size} 
          className="object-cover" 
        />
      ) : (
        <span className="text-text-secondary font-bold" style={{ fontSize: size * 0.4 }}>
          {initials}
        </span>
      )}
    </div>
  );
};

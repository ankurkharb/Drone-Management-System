import React from 'react';

interface BrutalCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'accent' | 'success' | 'danger' | 'warning';
  onClick?: () => void;
}

export default function BrutalCard({ 
  children, 
  className = '', 
  variant = 'default',
  onClick 
}: BrutalCardProps) {
  const variantClasses = {
    default: 'brutal-card',
    accent: 'brutal-card-accent',
    success: 'brutal-card-success',
    danger: 'brutal-card-danger',
    warning: 'border-brutal border-brutal-black bg-brutal-yellow shadow-brutal',
  };

  return (
    <div 
      className={`${variantClasses[variant]} p-6 ${onClick ? 'cursor-pointer hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

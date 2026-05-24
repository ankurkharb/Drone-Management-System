import React from 'react';

interface BrutalButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'default';
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  fullWidth?: boolean;
}

export default function BrutalButton({
  children,
  onClick,
  variant = 'default',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  fullWidth = false,
}: BrutalButtonProps) {
  const variantClasses = {
    default: 'brutal-btn',
    primary: 'brutal-btn-primary',
    secondary: 'brutal-btn-secondary',
    danger: 'brutal-btn-danger',
    success: 'brutal-btn bg-brutal-green text-brutal-black',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

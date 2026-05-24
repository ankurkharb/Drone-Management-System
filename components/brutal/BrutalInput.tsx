import React from 'react';

interface BrutalInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

export default function BrutalInput({
  label,
  error,
  fullWidth = false,
  className = '',
  ...props
}: BrutalInputProps) {
  return (
    <div className={`${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="mb-2 block font-bold uppercase text-sm">
          {label}
        </label>
      )}
      <input
        className={`brutal-input ${fullWidth ? 'w-full' : ''} ${error ? 'border-brutal-red' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm font-medium text-brutal-red">{error}</p>
      )}
    </div>
  );
}

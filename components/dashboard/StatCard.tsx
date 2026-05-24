'use client';

import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  subtitle?: string;
}

export default function StatCard({ 
  title, 
  value, 
  icon, 
  variant = 'default',
  subtitle 
}: StatCardProps) {
  const variantClasses = {
    default: 'bg-brutal-white',
    success: 'bg-brutal-green',
    warning: 'bg-brutal-yellow',
    danger: 'bg-brutal-red text-brutal-white',
    info: 'bg-brutal-blue text-brutal-white',
  };

  return (
    <div className={`brutal-card ${variantClasses[variant]} p-6`}>
      <div className="mb-4 text-4xl">{icon}</div>
      <div className="mb-2 text-sm font-bold uppercase text-gray-600">
        {title}
      </div>
      <div className="mb-1 text-4xl font-black">
        {value}
      </div>
      {subtitle && (
        <div className="text-sm font-medium text-gray-500">
          {subtitle}
        </div>
      )}
    </div>
  );
}

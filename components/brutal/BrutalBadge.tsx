import React from 'react';
import { DroneStatus, MissionStatus } from '@/types';

interface BrutalBadgeProps {
  status: DroneStatus | MissionStatus | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function BrutalBadge({ status, size = 'md', className = '' }: BrutalBadgeProps) {
  const getStatusColor = (status: string) => {
    const statusMap: Record<string, string> = {
      // Drone statuses
      AVAILABLE: 'bg-status-available text-brutal-black',
      IN_MISSION: 'bg-status-active text-brutal-white',
      MAINTENANCE: 'bg-status-warning text-brutal-black',
      OFFLINE: 'bg-status-offline text-brutal-white',
      
      // Mission statuses
      PLANNED: 'bg-brutal-blue text-brutal-white',
      ACTIVE: 'bg-status-active text-brutal-white',
      PAUSED: 'bg-status-warning text-brutal-black',
      COMPLETED: 'bg-status-available text-brutal-black',
      ABORTED: 'bg-status-error text-brutal-white',
      FAILED: 'bg-status-error text-brutal-white',
    };

    return statusMap[status] || 'bg-gray-500 text-white';
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <span
      className={`
        brutal-badge
        ${getStatusColor(status)}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {status.replace('_', ' ')}
    </span>
  );
}

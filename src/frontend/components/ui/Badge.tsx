'use client';

import React from 'react';

export interface BadgeProps {
  variant?: 'status' | 'type' | 'default';
  status?: string;
  type?: string;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  status,
  type,
  label,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs';

  if (variant === 'status' && status) {
    const s = status.toUpperCase();
    switch (s) {
      case 'ACTIVE':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/90 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
            <span>Active</span>
          </span>
        );
      case 'PENDING_APPROVAL':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200/90 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>Pending Approval</span>
          </span>
        );
      case 'APPROVED':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200/90 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
            <span>Approved</span>
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-orange-50 text-orange-700 border border-orange-200/90 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 animate-ping" />
            <span>Suspended</span>
          </span>
        );
      case 'CLOSED':
      case 'CLOSED_VERIFIED':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
            <span>{s === 'CLOSED_VERIFIED' ? 'Closed & Verified' : 'Closed'}</span>
          </span>
        );
      case 'EXPIRED':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-rose-50 text-rose-700 border border-rose-200/90 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            <span>Expired</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-red-50 text-red-700 border border-red-200/90 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            <span>Rejected</span>
          </span>
        );
      case 'CANCELLED':
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-slate-100 text-slate-500 border border-slate-200 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
            <span>Cancelled</span>
          </span>
        );
      case 'DRAFT':
      default:
        return (
          <span className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-slate-50 text-slate-600 border border-slate-200 shadow-2xs ${sizeClasses} ${className}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
            <span>Draft</span>
          </span>
        );
    }
  }

  if (variant === 'type' && type) {
    const t = type.toUpperCase();
    switch (t) {
      case 'HOT_WORK':
        return (
          <span className={`inline-flex items-center font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs truncate ${sizeClasses} ${className}`}>
            Hot Work
          </span>
        );
      case 'CONFINED_SPACE':
        return (
          <span className={`inline-flex items-center font-semibold rounded-full bg-purple-50 text-purple-700 border border-purple-200/80 shadow-2xs truncate ${sizeClasses} ${className}`}>
            Confined Space
          </span>
        );
      case 'ELECTRICAL_WORK':
      case 'ELECTRICAL_LOTO':
        return (
          <span className={`inline-flex items-center font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs truncate ${sizeClasses} ${className}`}>
            Electrical Work
          </span>
        );
      case 'WORK_AT_HEIGHT':
      case 'WORKING_AT_HEIGHT':
        return (
          <span className={`inline-flex items-center font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs truncate ${sizeClasses} ${className}`}>
            Work at Height
          </span>
        );
      case 'EXCAVATION':
        return (
          <span className={`inline-flex items-center font-semibold rounded-full bg-teal-50 text-teal-700 border border-teal-200/80 shadow-2xs truncate ${sizeClasses} ${className}`}>
            Excavation
          </span>
        );
      case 'GENERAL_WORK':
      default:
        return (
          <span className={`inline-flex items-center font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 shadow-2xs truncate ${sizeClasses} ${className}`}>
            {label || type.replace(/_/g, ' ')}
          </span>
        );
    }
  }

  return (
    <span className={`inline-flex items-center font-semibold rounded-md bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs ${sizeClasses} ${className}`}>
      {label}
    </span>
  );
};

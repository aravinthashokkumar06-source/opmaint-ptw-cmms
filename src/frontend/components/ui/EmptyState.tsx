'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from './Button';
import Link from 'next/link';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onActionClick?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  actionHref,
  onActionClick,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-12 sm:p-16 text-center shadow-2xs max-w-lg mx-auto my-6">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-200/60 shadow-xs">
        {icon || <ShieldAlert className="w-7 h-7 stroke-[1.8]" />}
      </div>
      <h3 className="text-base font-bold text-slate-900 mb-1 tracking-tight">{title}</h3>
      <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
        {description}
      </p>

      {actionText && (
        actionHref ? (
          <Link href={actionHref}>
            <Button variant="primary" size="md">
              {actionText}
            </Button>
          </Link>
        ) : onActionClick ? (
          <Button variant="primary" size="md" onClick={onActionClick}>
            {actionText}
          </Button>
        ) : null
      )}
    </div>
  );
};

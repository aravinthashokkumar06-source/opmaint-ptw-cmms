'use client';

import React from 'react';
import { Shield, Clock, AlertTriangle, BarChart2 } from 'lucide-react';

interface MetricCardsProps {
  total: number;
  active: number;
  pending: number;
  expired: number;
  complianceRate?: string;
  currentFilter: string;
  onFilterClick: (cardId: string) => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  total,
  active,
  pending,
  expired,
  complianceRate = '100%',
  currentFilter,
  onFilterClick,
}) => {
  const cards = [
    {
      id: 'ALL',
      title: 'Total Permits',
      count: total,
      icon: Shield,
      iconBg: 'bg-blue-600 text-white',
      trend: '↑ 12%',
      trendColor: 'text-emerald-600 font-bold',
      sparklineColor: '#2563eb', // Blue
      activeStyles: 'ring-2 ring-blue-500 border-blue-500 shadow-md',
      inactiveStyles: 'border-slate-200/80 hover:border-blue-300 shadow-2xs',
    },
    {
      id: 'ACTIVE',
      title: 'Active Permits',
      count: active,
      icon: Clock,
      iconBg: 'bg-emerald-500 text-white',
      trend: '↑ 8%',
      trendColor: 'text-emerald-600 font-bold',
      sparklineColor: '#10b981', // Green
      activeStyles: 'ring-2 ring-emerald-500 border-emerald-500 shadow-md',
      inactiveStyles: 'border-slate-200/80 hover:border-emerald-300 shadow-2xs',
    },
    {
      id: 'EXPIRED',
      title: 'Expired Permits',
      count: expired,
      icon: AlertTriangle,
      iconBg: 'bg-rose-500 text-white',
      trend: '↓ 2%',
      trendColor: 'text-rose-600 font-bold',
      sparklineColor: '#f43f5e', // Rose
      activeStyles: 'ring-2 ring-rose-500 border-rose-500 shadow-md',
      inactiveStyles: 'border-slate-200/80 hover:border-rose-300 shadow-2xs',
    },
    {
      id: 'PENDING_APPROVAL',
      title: 'Compliance Rate',
      count: complianceRate,
      icon: BarChart2,
      iconBg: 'bg-blue-600 text-white',
      trend: '100% EHS',
      trendColor: 'text-blue-600 font-bold',
      sparklineColor: '#3b82f6', // Blue wave
      activeStyles: 'ring-2 ring-blue-500 border-blue-500 shadow-md',
      inactiveStyles: 'border-slate-200/80 hover:border-blue-300 shadow-2xs',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      {cards.map((c) => {
        const Icon = c.icon;
        const isSelected = currentFilter === c.id;

        return (
          <div
            key={c.id}
            onClick={() => onFilterClick(c.id)}
            role="button"
            tabIndex={0}
            className={`bg-white rounded-2xl p-4 sm:p-4.5 border transition-all duration-200 cursor-pointer select-none flex items-center justify-between gap-3 group ${
              isSelected ? c.activeStyles : c.inactiveStyles
            }`}
          >
            {/* Left: Round colored icon + numbers */}
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${c.iconBg}`}>
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums leading-none">
                  {c.count}
                </div>
                <div className="text-xs font-medium text-slate-500 mt-1">
                  {c.title}
                </div>
              </div>
            </div>

            {/* Right: Sparkline Curve SVG */}
            <div className="flex flex-col items-end shrink-0 pl-1">
              <svg className="w-16 h-7 overflow-visible" viewBox="0 0 64 24" fill="none">
                <path
                  d="M0 18 Q 16 2, 32 14 T 64 6"
                  stroke={c.sparklineColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="64" cy="6" r="2.5" fill={c.sparklineColor} />
              </svg>
              <span className={`text-[11px] font-bold mt-1.5 flex items-center gap-0.5 ${c.trendColor}`}>
                {c.trend}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

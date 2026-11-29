'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  X, 
  ChevronDown,
  Check,
  Filter,
  SlidersHorizontal,
  Flame,
  Box,
  Zap,
  ArrowUpRight,
  FlaskConical,
  Snowflake,
  ShieldAlert,
  Building2,
  MapPin,
  CheckSquare,
  ClockAlert,
  RotateCcw
} from 'lucide-react';

interface FilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  type: string;
  onTypeChange: (val: string) => void;
  permitTypes?: { id: string; code: string; name: string }[];
  areaId: string;
  onAreaChange: (val: string) => void;
  areas: { id: string; name: string; plant: { name: string; code?: string } }[];
  myApprovalsOnly: boolean;
  onMyApprovalsToggle: () => void;
  expiringSoon: boolean;
  onExpiringSoonToggle: () => void;
  onReset: () => void;
  activeCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  type,
  onTypeChange,
  permitTypes = [],
  areaId,
  onAreaChange,
  areas,
  myApprovalsOnly,
  onMyApprovalsToggle,
  expiringSoon,
  onExpiringSoonToggle,
  onReset,
  activeCount,
}) => {
  const isFiltered = Boolean(search || status || type || areaId || myApprovalsOnly || expiringSoon);

  const [openDropdown, setOpenDropdown] = useState<'status' | 'type' | 'area' | 'more' | null>(null);

  const statusRef = useRef<HTMLDivElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  // Close on outside click or escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        statusRef.current && !statusRef.current.contains(target) &&
        typeRef.current && !typeRef.current.contains(target) &&
        areaRef.current && !areaRef.current.contains(target) &&
        moreRef.current && !moreRef.current.contains(target)
      ) {
        setOpenDropdown(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenDropdown(null);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const statusOptions = [
    { value: '', label: 'All' },
    { value: 'ACTIVE', label: 'Active', dot: 'bg-emerald-500' },
    { value: 'PENDING_APPROVAL', label: 'Pending Approval', dot: 'bg-amber-500' },
    { value: 'APPROVED', label: 'Approved', dot: 'bg-blue-500' },
    { value: 'EXPIRED', label: 'Expired', dot: 'bg-rose-500' },
    { value: 'CLOSED', label: 'Closed', dot: 'bg-slate-400' },
    { value: 'DRAFT', label: 'Draft', dot: 'bg-slate-400' },
  ];

  const typeOptions = [
    { value: '', label: 'All Types' },
    ...(permitTypes.length > 0
      ? permitTypes.map(pt => ({
          value: pt.code,
          label: pt.name,
        }))
      : [
          { value: 'GENERAL_WORK', label: 'General Work' },
          { value: 'HOT_WORK', label: 'Hot Work' },
          { value: 'CONFINED_SPACE', label: 'Confined Space' },
          { value: 'ELECTRICAL_WORK', label: 'Electrical Work' },
          { value: 'WORK_AT_HEIGHT', label: 'Work at Height' },
          { value: 'EXCAVATION', label: 'Excavation' },
        ]),
  ];

  const currentStatusObj = statusOptions.find(s => s.value === status);
  const currentTypeObj = typeOptions.find(t => t.value === type);
  const currentAreaObj = areas.find(a => a.id === areaId);

  return (
    <div className="bg-white p-3 sm:p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
      <div className="flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
        {/* Search Input matching reference image */}
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Permit #, Title, Equipment, or Requester..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 placeholder-slate-400 bg-slate-50/50 hover:bg-white focus:bg-white transition-all font-medium"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 4 Filter Pills matching reference image */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          {/* 1. Status Filter */}
          <div className="relative" ref={statusRef}>
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                status
                  ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-2xs'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span>Status: <strong className="text-slate-900 font-bold">{currentStatusObj?.label || 'All'}</strong></span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === 'status' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'status' && (
              <div className="absolute right-0 lg:left-0 mt-1.5 w-48 rounded-xl bg-white border border-slate-200 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                {statusOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onStatusChange(opt.value);
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      status === opt.value ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {opt.dot && <span className={`w-2 h-2 rounded-full ${opt.dot}`} />}
                      <span>{opt.label}</span>
                    </div>
                    {status === opt.value && <Check className="w-3.5 h-3.5 text-blue-600 stroke-[2.5]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Type Filter */}
          <div className="relative" ref={typeRef}>
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                type
                  ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-2xs'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <span>Type: <strong className="text-slate-900 font-bold">{currentTypeObj?.label || 'All'}</strong></span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === 'type' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'type' && (
              <div className="absolute right-0 lg:left-0 mt-1.5 w-52 rounded-xl bg-white border border-slate-200 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                {typeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onTypeChange(opt.value);
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      type === opt.value ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {type === opt.value && <Check className="w-3.5 h-3.5 text-blue-600 stroke-[2.5]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. Area Filter */}
          <div className="relative" ref={areaRef}>
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'area' ? null : 'area')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                areaId
                  ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-2xs'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <span className="truncate max-w-[140px]">
                Area: <strong className="text-slate-900 font-bold">{currentAreaObj?.name || 'All Areas'}</strong>
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === 'area' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'area' && (
              <div className="absolute right-0 mt-1.5 w-72 rounded-xl bg-white border border-slate-200 shadow-xl p-1 z-50 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    onAreaChange('');
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    !areaId ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  All Areas (Global)
                </button>
                {areas.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      onAreaChange(a.id);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      areaId === a.id ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="font-bold text-slate-900 truncate">{a.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{a.plant.name}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. More Filters Toggle (Matching reference image) */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'more' ? null : 'more')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                myApprovalsOnly || expiringSoon
                  ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-2xs font-bold'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>More Filters</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${openDropdown === 'more' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'more' && (
              <div className="absolute right-0 mt-1.5 w-60 rounded-xl bg-white border border-slate-200 shadow-xl p-2 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={onMyApprovalsToggle}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    myApprovalsOnly ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                    <span>My Approvals Pending</span>
                  </div>
                  {myApprovalsOnly && <Check className="w-3.5 h-3.5 text-blue-600" />}
                </button>

                <button
                  type="button"
                  onClick={onExpiringSoonToggle}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    expiringSoon ? 'bg-rose-50 text-rose-900' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ClockAlert className="w-3.5 h-3.5 text-rose-600" />
                    <span>Expiring Soon (&lt; 2h)</span>
                  </div>
                  {expiringSoon && <Check className="w-3.5 h-3.5 text-rose-600" />}
                </button>

                {isFiltered && (
                  <div className="pt-1.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        onReset();
                        setOpenDropdown(null);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset All Filters</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

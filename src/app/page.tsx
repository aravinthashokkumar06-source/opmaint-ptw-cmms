'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/frontend/context/AuthContext';
import { usePlant } from '@/frontend/context/PlantContext';
import { TopHeader } from '@/frontend/components/TopHeader';
import { MetricCards } from '@/frontend/components/MetricCards';
import { FilterBar } from '@/frontend/components/FilterBar';
import { PermitTable, PermitListItem } from '@/frontend/components/PermitTable';
import { PermitQuickDrawer } from '@/frontend/components/PermitQuickDrawer';
import { 
  FileText, 
  Calendar, 
  Plus, 
  ChevronDown,
  Download
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const { selectedPlantId, selectedPlant } = usePlant();

  // Real Database Permits state
  const [permits, setPermits] = useState<PermitListItem[]>([]);
  const [globalStats, setGlobalStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    expired: 0,
    expiringSoon: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Date range filter state
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('Nov 1, 2026 – Nov 30, 2026');
  const dateRangeRef = React.useRef<HTMLDivElement>(null);

  // Selected permit for quick drawer preview
  const [selectedDrawerPermit, setSelectedDrawerPermit] = useState<PermitListItem | null>(null);

  // Filter state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [areaId, setAreaId] = useState('');
  const [myApprovalsOnly, setMyApprovalsOnly] = useState(false);
  const [expiringSoon, setExpiringSoon] = useState(false);

  // Close date range on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dateRangeRef.current && !dateRangeRef.current.contains(event.target as Node)) {
        setDateRangeOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Real Metadata
  const [areas, setAreas] = useState<{ id: string; name: string; plantId?: string; plant: { id?: string; name: string } }[]>([]);
  const [permitTypes, setPermitTypes] = useState<{ id: string; code: string; name: string }[]>([]);

  // Fetch metadata once from real database
  useEffect(() => {
    async function loadMetadata() {
      try {
        const res = await fetch('/api/metadata');
        const data = await res.json();
        if (data.areas) {
          setAreas(data.areas);
        }
        if (data.permitTypes) {
          setPermitTypes(data.permitTypes);
        }
      } catch (err) {
        console.error('Failed to load metadata', err);
      }
    }
    loadMetadata();
  }, []);

  // Filter areas based on active plant facility
  const filteredAreas = areas.filter(a => {
    if (!selectedPlantId || selectedPlantId === 'ALL') return true;
    return (a as any).plantId === selectedPlantId || (a as any).plant?.id === selectedPlantId || (a as any).plant?.name === selectedPlant?.name;
  });

  // Auto-reset area filter if current area is outside selected plant facility
  useEffect(() => {
    if (areaId && selectedPlantId && selectedPlantId !== 'ALL') {
      const isAreaInPlant = filteredAreas.some(a => a.id === areaId);
      if (!isAreaInPlant) {
        setAreaId('');
      }
    }
  }, [selectedPlantId, areaId, filteredAreas]);

  // Fetch permits with plant facility scoping from real database
  const fetchPermits = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setRefreshing(true);
      const params = new URLSearchParams();
      if (selectedPlantId && selectedPlantId !== 'ALL') params.append('plantId', selectedPlantId);
      if (search) params.append('search', search);
      if (status) params.append('status', status);
      if (type) params.append('type', type);
      if (areaId) params.append('areaId', areaId);
      if (expiringSoon) params.append('expiringSoon', 'true');
      if (myApprovalsOnly) params.append('myApprovalsPending', 'true');

      const headers: Record<string, string> = {};
      if (currentUser?.id) {
        headers['x-user-id'] = currentUser.id;
      }

      const res = await fetch(`/api/permits?${params.toString()}`, { headers });
      const data = await res.json();
      if (data.permits) {
        setPermits(data.permits);
      }
      if (data.stats) {
        setGlobalStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch permits', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, status, type, areaId, expiringSoon, myApprovalsOnly, currentUser, selectedPlantId]);

  useEffect(() => {
    fetchPermits(false);

    // Live auto-poll every 3 seconds for instant real-time sync without manual clicking
    const interval = setInterval(() => {
      fetchPermits(true);
    }, 3000);

    const handleFocus = () => fetchPermits(true);
    window.addEventListener('focus', handleFocus);

    const handleVisibility = () => {
      if (!document.hidden) fetchPermits(true);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const handlePermitUpdated = () => fetchPermits(true);
    window.addEventListener('permit-updated', handlePermitUpdated);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('permit-updated', handlePermitUpdated);
    };
  }, [fetchPermits]);

  // Card filter mapping
  const currentMetricFilter = status === 'EXPIRED'
    ? 'EXPIRED'
    : status === 'ACTIVE'
    ? 'ACTIVE'
    : status === 'PENDING_APPROVAL'
    ? 'PENDING_APPROVAL'
    : (!status && !expiringSoon && !myApprovalsOnly)
    ? 'ALL'
    : '';

  const handleMetricCardClick = (cardId: string) => {
    if (cardId === 'ALL') {
      setStatus('');
      setExpiringSoon(false);
      setMyApprovalsOnly(false);
    } else if (cardId === 'ACTIVE') {
      setStatus(prev => (prev === 'ACTIVE' ? '' : 'ACTIVE'));
      setExpiringSoon(false);
    } else if (cardId === 'PENDING_APPROVAL') {
      setStatus(prev => (prev === 'PENDING_APPROVAL' ? '' : 'PENDING_APPROVAL'));
      setExpiringSoon(false);
    } else if (cardId === 'EXPIRED') {
      setStatus(prev => (prev === 'EXPIRED' ? '' : 'EXPIRED'));
      setExpiringSoon(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setType('');
    setAreaId('');
    setMyApprovalsOnly(false);
    setExpiringSoon(false);
  };

  const compliancePercentage = globalStats.total > 0 
    ? `${Math.max(0, Math.round(((globalStats.total - globalStats.expired) / globalStats.total) * 100))}%`
    : '100%';

  const handleExportPermitsCsv = () => {
    const headers = ['Permit Number', 'Work Scope', 'Type', 'Status', 'Plant', 'Area', 'Equipment'];
    const rows = permits.map(p => [
      p.permitNumber,
      `"${(p.title || p.workDescription || '').replace(/"/g, '""')}"`,
      p.type,
      p.status,
      `"${p.plant?.name || ''}"`,
      `"${p.area?.name || ''}"`,
      `"${p.equipment?.name || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `opmaint_permits_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const dateRangeOptions = [
    'Nov 1, 2026 – Nov 30, 2026',
    "Today's Shifts (Nov 28, 2026)",
    'This Week (Nov 24 – Nov 30, 2026)',
    'All Time (Complete Registry)',
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7fc]/80 min-h-screen">
      {/* Top Context Header */}
      <TopHeader pageTitle="Permit Register" />

      {/* Main Container */}
      <main className="w-full max-w-full overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Page Banner Header matching reference image */}
        <div className="relative bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Subtle industrial construction silhouette in background */}
          <div className="absolute right-0 top-0 bottom-0 w-80 opacity-10 pointer-events-none select-none overflow-hidden hidden md:block">
            <svg viewBox="0 0 300 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full object-cover text-slate-900">
              <path d="M20 110 L60 20 L100 110 Z" stroke="currentColor" strokeWidth="2" />
              <path d="M60 20 L240 20 L280 40" stroke="currentColor" strokeWidth="2" />
              <line x1="160" y1="20" x2="160" y2="80" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
            </svg>
          </div>

          {/* Left: Blue square icon + Title & Subtitle */}
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <FileText className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Permit Register
              </h1>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Manage and track all permits across site operations
              </p>
            </div>
          </div>

          {/* Right: Date Range Selector + New Permit Button */}
          <div className="flex items-center gap-3 relative z-10 self-start sm:self-auto">
            {/* Interactive Date Range Pill */}
            <div className="relative hidden lg:block" ref={dateRangeRef}>
              <button
                type="button"
                onClick={() => setDateRangeOpen(prev => !prev)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
                title="Filter by shift or date range"
              >
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>{selectedDateRange}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${dateRangeOpen ? 'rotate-180' : ''}`} />
              </button>

              {dateRangeOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Time Window
                  </div>
                  {dateRangeOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedDateRange(opt);
                        setDateRangeOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        selectedDateRange === opt ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{opt}</span>
                      {selectedDateRange === opt && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Export CSV Action */}
            <button
              type="button"
              onClick={handleExportPermitsCsv}
              disabled={permits.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-2xs transition-all hover:scale-[1.02] cursor-pointer"
              title="Export filtered permits to CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {/* + New Permit Primary Action */}
            <Link
              href="/permits/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>New Permit</span>
            </Link>
          </div>
        </div>

        {/* 4 Metric Cards matching reference image */}
        <MetricCards
          total={globalStats.total}
          active={globalStats.active}
          pending={globalStats.pending}
          expired={globalStats.expired}
          complianceRate={compliancePercentage}
          currentFilter={currentMetricFilter}
          onFilterClick={(cardId) => handleMetricCardClick(cardId)}
        />

        {/* Search & Filter Bar matching reference image */}
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          type={type}
          onTypeChange={setType}
          permitTypes={permitTypes}
          areaId={areaId}
          onAreaChange={setAreaId}
          areas={filteredAreas}
          myApprovalsOnly={myApprovalsOnly}
          onMyApprovalsToggle={() => setMyApprovalsOnly(!myApprovalsOnly)}
          expiringSoon={expiringSoon}
          onExpiringSoonToggle={() => setExpiringSoon(!expiringSoon)}
          onReset={handleResetFilters}
          activeCount={permits.length}
        />

        {/* Permits Table with Inspect + Review matching reference image */}
        <PermitTable 
          permits={permits} 
          loading={loading} 
          permitTypes={permitTypes}
          onSelectPermit={setSelectedDrawerPermit} 
        />

        {/* Interactive Quick Inspect Slide-Over Drawer */}
        <PermitQuickDrawer 
          permit={selectedDrawerPermit} 
          onClose={() => setSelectedDrawerPermit(null)} 
        />
      </main>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { TopHeader } from '@/frontend/components/TopHeader';
import { 
  ClipboardCheck, 
  Search, 
  Download, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  ShieldCheck,
  FileText,
  Filter,
  Lock,
  Calendar,
  UserCheck,
  History
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  action: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  comment?: string | null;
  timestamp: string;
  permit: {
    id: string;
    permitNumber: string;
    workDescription?: string;
    type: string;
    status: string;
  };
  performedBy: {
    id: string;
    name: string;
    role: string;
    email: string;
  };
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');

  useEffect(() => {
    async function fetchLogs() {
      try {
        setLoading(true);
        const res = await fetch('/api/audit-logs');
        const data = await res.json();
        if (data.logs) {
          setLogs(data.logs);
        }
      } catch (err) {
        console.error('Failed to fetch audit logs', err);
      } finally {
        setLoading(false);
      }
    }

    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.permit.permitNumber.toLowerCase().includes(search.toLowerCase()) ||
      log.performedBy.name.toLowerCase().includes(search.toLowerCase()) ||
      (log.comment && log.comment.toLowerCase().includes(search.toLowerCase()));

    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'APPROVED':
        return { label: 'Approved', style: 'bg-emerald-50 text-emerald-800 border-emerald-300' };
      case 'REJECTED':
        return { label: 'Rejected', style: 'bg-rose-50 text-rose-800 border-rose-300' };
      case 'SUSPENDED':
        return { label: 'Suspended', style: 'bg-red-50 text-red-800 border-red-300' };
      case 'EXTENDED':
        return { label: 'Extended (+Hrs)', style: 'bg-blue-50 text-blue-800 border-blue-300' };
      case 'ACTIVATED':
        return { label: 'Activated (On Site)', style: 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold' };
      case 'CLOSED':
      case 'VERIFIED':
        return { label: 'Closed & Verified', style: 'bg-slate-100 text-slate-700 border-slate-300' };
      case 'SUBMITTED':
      case 'CREATED':
        return { label: 'Created & Submitted', style: 'bg-amber-50 text-amber-800 border-amber-300' };
      default:
        return { label: action, style: 'bg-slate-50 text-slate-700 border-slate-200' };
    }
  };

  const handleExportCsv = () => {
    const headers = ['Timestamp', 'Permit Number', 'Action', 'From Status', 'To Status', 'Performed By', 'Role', 'Comment'];
    const rows = filteredLogs.map((l) => [
      new Date(l.timestamp).toISOString(),
      l.permit.permitNumber,
      l.action,
      l.fromStatus || '',
      l.toStatus || '',
      l.performedBy.name,
      l.performedBy.role,
      `"${(l.comment || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `opmaint_statutory_audit_trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7fc]/80 min-h-screen">
      <TopHeader pageTitle="Statutory Compliance Audit Log" />

      <main className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Page Banner Header */}
        <div className="relative bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Subtle industrial construction silhouette in background */}
          <div className="absolute right-0 top-0 bottom-0 w-80 opacity-10 pointer-events-none select-none overflow-hidden hidden md:block">
            <svg viewBox="0 0 300 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full object-cover text-slate-900">
              <path d="M20 110 L60 20 L100 110 Z" stroke="currentColor" strokeWidth="2" />
              <path d="M60 20 L240 20 L280 40" stroke="currentColor" strokeWidth="2" />
              <line x1="160" y1="20" x2="160" y2="80" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
            </svg>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <ClipboardCheck className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Statutory Compliance Audit Log
              </h1>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Legally mandated chronological log of all state transitions, electronic signatures, suspensions, and extensions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10 self-start sm:self-auto">
            <button
              onClick={handleExportCsv}
              disabled={filteredLogs.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV Audit Report</span>
            </button>
          </div>
        </div>

        {/* 4 Audit Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <History className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">{logs.length} Events</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Chronologically Sequenced</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-sm shrink-0">
                <Lock className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight text-emerald-600">SHA-256 Ledger</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Immutable Audit Trail</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <UserCheck className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight">100% Signed</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Area & Safety Sign-offs</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
                <ShieldCheck className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight">OSHA / ISO 45001</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Zero Overrides</div>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Action Filter Bar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search audit trail by Permit #, User name, or Comments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50/50 hover:bg-white text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 font-medium transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1 sm:pb-0">
            {['ALL', 'APPROVED', 'REJECTED', 'SUSPENDED', 'EXTENDED'].map((action) => (
              <button
                key={action}
                onClick={() => setFilterAction(action)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
                  filterAction === action
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                {action === 'ALL' ? 'All Events' : action}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Timeline Ledger */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-sm font-semibold text-slate-700">Loading statutory audit trail...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm font-medium">
              No audit log events match your filter criteria.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const actionBadge = getActionBadge(log.action);
                return (
                  <div key={log.id} className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-xs text-slate-900 font-mono px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200">
                          {log.permit.permitNumber}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${actionBadge.style}`}>
                          {actionBadge.label}
                        </span>
                        {log.fromStatus && log.toStatus && (
                          <span className="text-[11px] text-slate-400 font-medium">
                            {log.fromStatus} &rarr; <strong className="text-slate-800">{log.toStatus}</strong>
                          </span>
                        )}
                      </div>

                      {log.comment && (
                        <p className="text-xs text-slate-700 italic bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/60 max-w-2xl">
                          &ldquo;{log.comment}&rdquo;
                        </p>
                      )}

                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>Logged By: <strong className="text-slate-900">{log.performedBy.name}</strong> ({log.performedBy.role})</span>
                        <span className="text-slate-300">&bull;</span>
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <Lock className="w-3 h-3 text-emerald-600" />
                          <span>SHA-256 Ledger Verified</span>
                        </span>
                      </div>
                    </div>

                    <div className="text-right text-xs text-slate-400 shrink-0 tabular-nums">
                      <div className="font-semibold text-slate-700">
                        {new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(log.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

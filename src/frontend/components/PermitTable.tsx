'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Factory, 
  Eye, 
  ChevronDown, 
  MoreVertical, 
  ChevronLeft, 
  ChevronRight, 
  Copy, 
  Check,
  ShieldAlert
} from 'lucide-react';

export interface PermitListItem {
  id: string;
  permitNumber: string;
  title?: string;
  workDescription?: string;
  type: string;
  status: string;
  plannedStartTime?: string;
  plannedEndTime?: string;
  plannedStart?: string;
  plannedEnd?: string;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  plant: { id: string; name: string };
  area: { id: string; name: string };
  equipment: { id: string; name: string; tag?: string; tagNumber?: string };
  requester: { id: string; name: string; email?: string; department?: string | null };
  approvals: {
    id: string;
    roleRequired?: string;
    role?: string;
    status: string;
    approver?: { name: string } | null;
  }[];
}

interface PermitTableProps {
  permits: PermitListItem[];
  loading: boolean;
  onSelectPermit?: (permit: PermitListItem) => void;
  permitTypes?: { id: string; code: string; name: string }[];
}

export const PermitTable: React.FC<PermitTableProps> = ({ permits, loading, onSelectPermit, permitTypes = [] }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const pageSize = 10;

  // Close row actions menu on click outside
  React.useEffect(() => {
    const handleOutside = () => setOpenMenuId(null);
    window.addEventListener('click', handleOutside);
    return () => window.removeEventListener('click', handleOutside);
  }, []);

  const copyToClipboard = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const getTypeStyle = (type: string) => {
    const matched = permitTypes?.find(pt => pt.code === type);
    const label = matched ? matched.name : (
      type === 'HOT_WORK' ? 'Hot Work' :
      type === 'CONFINED_SPACE' ? 'Confined Space' :
      type === 'ELECTRICAL_WORK' || type === 'ELECTRICAL_LOTO' ? 'Electrical Work' :
      type === 'WORK_AT_HEIGHT' || type === 'WORKING_AT_HEIGHT' ? 'Work at Height' :
      type === 'EXCAVATION' ? 'Excavation' :
      type === 'GENERAL_WORK' ? 'General Work' :
      type.replace(/_/g, ' ')
    );

    switch (type) {
      case 'HOT_WORK':
        return { label, pill: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'ELECTRICAL_WORK':
      case 'ELECTRICAL_LOTO':
        return { label, pill: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'WORK_AT_HEIGHT':
      case 'WORKING_AT_HEIGHT':
        return { label, pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'CONFINED_SPACE':
        return { label, pill: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'EXCAVATION':
        return { label, pill: 'bg-teal-50 text-teal-700 border-teal-200' };
      default:
        return { label, pill: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { label: 'Active', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
      case 'EXPIRED':
        return { label: 'Expired', pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' };
      case 'PENDING_APPROVAL':
        return { label: 'Pending', pill: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
      case 'APPROVED':
        return { label: 'Approved', pill: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' };
      case 'CLOSED':
      case 'CLOSED_VERIFIED':
        return { label: 'Closed', pill: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' };
      default:
        return { label: status, pill: 'bg-slate-50 text-slate-700 border-slate-200', dot: 'bg-slate-400' };
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-16 text-center shadow-2xs">
        <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-700">Loading permit register...</p>
        <p className="text-xs text-slate-400 mt-0.5">Fetching verified records from plant database</p>
      </div>
    );
  }

  if (permits.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-16 text-center shadow-2xs">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-200/60">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-900 mb-1">No Matching Permits Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
          No safety permits match your current search or plant filter criteria.
        </p>
        <Link
          href="/permits/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-transform hover:scale-105"
        >
          Create New Permit
        </Link>
      </div>
    );
  }

  // Real Database Pagination calculations
  const totalPages = Math.ceil(permits.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentPermits = permits.slice(startIndex, startIndex + pageSize);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden w-full">
      {/* Responsive Table Container with smooth horizontal scrolling when needed */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[980px] text-left border-collapse table-auto">
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[13%]" />
            <col className="w-[23%]" />
            <col className="w-[12%]" />
            <col className="w-[18%]" />
          </colgroup>

          {/* Table Header matching reference image: PERMIT DETAILS, TYPE, PLANT & AREA, STATUS, ACTION */}
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200/90 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4 sm:px-5">Permit Details</th>
              <th className="py-3.5 px-3 whitespace-nowrap">Type</th>
              <th className="py-3.5 px-3">Plant & Area</th>
              <th className="py-3.5 px-3 whitespace-nowrap">Status</th>
              <th className="py-3.5 pr-4 sm:pr-5 pl-2 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs">
            {currentPermits.map((permit) => {
              const typeConfig = getTypeStyle(permit.type);
              const statusConfig = getStatusStyle(permit.status);
              const titleText = permit.title || permit.workDescription || 'Maintenance Work';
              const equipmentTag = permit.equipment.tag || permit.equipment.tagNumber || 'EQ-CORE';

              return (
                <tr
                  key={permit.id}
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  onClick={() => onSelectPermit?.(permit)}
                >
                  {/* Column 1: Permit Details with blue document icon */}
                  <td className="py-3.5 px-4 sm:px-5 align-middle">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 shadow-2xs">
                        <FileText className="w-4 h-4 stroke-[2.2]" />
                      </div>

                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                            {permit.permitNumber}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => copyToClipboard(permit.permitNumber, e)}
                            className="text-slate-400 hover:text-slate-700 p-0.5"
                            title="Copy Permit Number"
                          >
                            {copiedId === permit.permitNumber ? (
                              <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </button>
                        </div>

                        <div className="font-bold text-xs sm:text-sm text-slate-900 truncate" title={titleText}>
                          {titleText}
                        </div>

                        <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                          <span className="text-slate-400 font-medium">Target:</span>
                          <span className="font-medium text-slate-700 truncate">{permit.equipment.name}</span>
                          <span className="text-slate-300">|</span>
                          <span className="font-mono text-slate-600 font-semibold shrink-0">{equipmentTag}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Column 2: Type soft colored pill */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${typeConfig.pill}`}>
                      <span>{typeConfig.label}</span>
                    </span>
                  </td>

                  {/* Column 3: Plant & Area with factory icon */}
                  <td className="py-3.5 px-3 align-middle min-w-[180px] max-w-[240px]">
                    <div className="flex items-start gap-2 min-w-0">
                      <div className="p-1 rounded-md bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                        <Factory className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-900 text-xs truncate" title={permit.area.name}>
                          {permit.area.name}
                        </div>
                        <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate mt-0.5" title={permit.plant.name}>
                          {permit.plant.name}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Column 4: Status with dot badge */}
                  <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusConfig.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusConfig.dot}`} />
                      <span>{statusConfig.label}</span>
                    </span>
                  </td>

                  {/* Column 5: Action with Inspect + Review + Menu dots */}
                  <td className="py-3.5 pr-4 sm:pr-5 pl-2 align-middle text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5 relative shrink-0">
                      {/* Inspect button matching reference image */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPermit?.(permit);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50/70 hover:bg-blue-100 border border-blue-200/90 transition-colors cursor-pointer shadow-2xs"
                        title="Quick Inspect"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="inline">Inspect</span>
                      </button>

                      {/* Review primary button matching reference image: dark pill with chevron */}
                      <Link
                        href={`/permits/${permit.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs"
                      >
                        <span>Review</span>
                        <ChevronDown className="w-3 h-3 text-slate-300" />
                      </Link>

                      {/* Three dots menu */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === permit.id ? null : permit.id);
                          }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            openMenuId === permit.id
                              ? 'bg-slate-200 text-slate-900'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                          title="More Actions"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>

                        {/* Interactive Dropdown */}
                        {openMenuId === permit.id && (
                          <div 
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 text-left text-xs font-medium"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectPermit?.(permit);
                                setOpenMenuId(null);
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 flex items-center gap-2 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-blue-600" />
                              <span>Quick Inspect</span>
                            </button>

                            <Link
                              href={`/permits/${permit.id}`}
                              onClick={() => setOpenMenuId(null)}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 flex items-center gap-2 block cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Review & Sign</span>
                            </Link>

                            <button
                              type="button"
                              onClick={(e) => {
                                copyToClipboard(permit.permitNumber, e);
                                setOpenMenuId(null);
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 flex items-center gap-2 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5 text-slate-400" />
                              <span>Copy Permit #</span>
                            </button>

                            <div className="my-1 border-t border-slate-100" />

                            <Link
                              href="/audit-logs"
                              onClick={() => setOpenMenuId(null)}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-900 flex items-center gap-2 block cursor-pointer text-[11px]"
                            >
                              <FileText className="w-3 h-3 text-slate-400" />
                              <span>Audit History</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/40">
        <div className="text-slate-500 font-medium">
          Showing <span className="text-slate-900 font-bold">{permits.length > 0 ? startIndex + 1 : 0}–{Math.min(startIndex + pageSize, permits.length)}</span> of{' '}
          <span className="text-slate-900 font-bold">{permits.length}</span> permits
        </div>

        <div className="flex items-center gap-3">
          {/* Pagination buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                  currentPage === page
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Rows per page */}
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold">
            <span>10 / page</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

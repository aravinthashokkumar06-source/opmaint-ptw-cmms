'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  X, 
  ExternalLink, 
  Copy, 
  Check, 
  Flame, 
  Box, 
  Zap, 
  ArrowUpRight, 
  FlaskConical, 
  Snowflake, 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Building2, 
  UserCheck, 
  FileCheck2, 
  QrCode, 
  Printer,
  ChevronRight,
  HardHat
} from 'lucide-react';
import { PermitListItem } from './PermitTable';
import { CountdownTimer } from './CountdownTimer';

interface PermitQuickDrawerProps {
  permit: PermitListItem | null;
  onClose: () => void;
}

export const PermitQuickDrawer: React.FC<PermitQuickDrawerProps> = ({ permit, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CHECKLIST' | 'APPROVALS'>('OVERVIEW');
  const [drawerQr, setDrawerQr] = useState<string | null>(null);

  // Load real QR code on permit selection
  useEffect(() => {
    const currentId = permit?.id;
    if (!currentId) {
      setDrawerQr(null);
      return;
    }
    async function loadQr() {
      try {
        const res = await fetch(`/api/permits/${currentId}/qrcode`);
        const data = await res.json();
        const code = data.qrCode || data.qrDataUrl;
        if (code) setDrawerQr(code);
      } catch {}
    }
    loadQr();
  }, [permit?.id]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!permit) return null;

  const copyPermitId = () => {
    navigator.clipboard.writeText(permit.permitNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'HOT_WORK':
        return { label: 'Hot Work', icon: Flame, style: 'bg-orange-50 text-orange-700 border-orange-200' };
      case 'CONFINED_SPACE':
        return { label: 'Confined Space', icon: Box, style: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'WORK_AT_HEIGHT':
      case 'WORKING_AT_HEIGHT':
        return { label: 'Work at Height', icon: ArrowUpRight, style: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'ELECTRICAL_WORK':
      case 'ELECTRICAL_LOTO':
        return { label: 'Electrical Work', icon: Zap, style: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'EXCAVATION':
        return { label: 'Excavation', icon: HardHat, style: 'bg-teal-50 text-teal-700 border-teal-200' };
      case 'GENERAL_WORK':
        return { label: 'General Work', icon: FileCheck2, style: 'bg-slate-100 text-slate-700 border-slate-200' };
      default:
        return { label: type.replace(/_/g, ' '), icon: ShieldAlert, style: 'bg-slate-50 text-slate-700 border-slate-200' };
    }
  };

  const typeConfig = getTypeBadge(permit.type);
  const TypeIcon = typeConfig.icon;
  const plannedEnd = permit.plannedEndTime || permit.plannedEnd;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200" 
      />

      {/* Drawer Container */}
      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-50 animate-in slide-in-from-right duration-250 ease-out border-l border-slate-200">
        {/* Top Header */}
        <div className="p-4 sm:px-6 border-b border-slate-200/90 flex items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-900 tabular-nums px-2.5 py-1 rounded-md bg-white border border-slate-200 shadow-2xs">
              {permit.permitNumber}
            </span>
            <button
              onClick={copyPermitId}
              title="Copy Permit Number"
              className="p-1 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${typeConfig.style}`}>
              <TypeIcon className="w-3 h-3" />
              <span>{typeConfig.label}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/permits/${permit.id}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-2xs"
            >
              <span>Full Page</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-slate-100 bg-white">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`pb-2.5 px-2 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'OVERVIEW'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Work Scope & Asset
          </button>
          <button
            onClick={() => setActiveTab('APPROVALS')}
            className={`pb-2.5 px-2 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'APPROVALS'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Approvals ({permit.approvals?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('CHECKLIST')}
            className={`pb-2.5 px-2 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'CHECKLIST'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Safety QR & QR Badge
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {activeTab === 'OVERVIEW' && (
            <>
              {/* Work Scope Header */}
              <div>
                <h3 className="text-base font-bold text-slate-950 leading-snug">
                  {permit.title || permit.workDescription || 'Industrial Maintenance Scope'}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Issued under Opmaint EHS Statutory Framework (OSHA 1910.119 / ISO 45001)
                </p>
              </div>

              {/* Status & Validity Card */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Permit Status</span>
                  <span className="font-bold text-xs text-slate-900 mt-0.5 inline-block">
                    {permit.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Validity Window</span>
                  <div className="mt-0.5">
                    <CountdownTimer plannedEnd={plannedEnd} status={permit.status} />
                  </div>
                </div>
              </div>

              {/* Asset & Location Information */}
              <div className="p-4 rounded-xl border border-slate-200/90 bg-white space-y-3 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Target Equipment & Facility</span>
                </span>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Equipment Name</span>
                    <span className="text-xs font-bold text-slate-900">{permit.equipment.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Asset Tag</span>
                    <span className="text-xs font-bold font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                      {permit.equipment.tag || permit.equipment.tagNumber || 'EQ-CORE'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Plant Area</span>
                    <span className="text-xs font-semibold text-slate-800">{permit.area.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Manufacturing Facility</span>
                    <span className="text-xs font-semibold text-slate-700">{permit.plant.name}</span>
                  </div>
                </div>
              </div>

              {/* Maintenance Crew & Requester */}
              <div className="p-4 rounded-xl border border-slate-200/90 bg-white space-y-3 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <HardHat className="w-3.5 h-3.5 text-slate-500" />
                  <span>Execution Personnel</span>
                </span>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Lead Requester</span>
                    <span className="text-xs font-bold text-slate-900">{permit.requester.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Department</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {permit.requester.department || 'Mechanical Maintenance'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'APPROVALS' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Mandatory Electronic Sign-offs</span>
                <span className="text-xs text-slate-500 font-medium">2-Tier Multi-Role Authorization</span>
              </div>

              <div className="space-y-3">
                {permit.approvals?.map((app, index) => {
                  const isApproved = app.status === 'APPROVED';
                  const isRejected = app.status === 'REJECTED';
                  const roleLabel = (app.roleRequired || app.role || '').replace('_', ' ');

                  return (
                    <div 
                      key={app.id || index}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          isApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isApproved ? <ShieldCheck className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 capitalize">{roleLabel}</div>
                          <div className="text-[11px] text-slate-500 font-normal">
                            {app.approver?.name ? `Signed by ${app.approver.name}` : 'Awaiting digital signature'}
                          </div>
                        </div>
                      </div>

                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        isApproved
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : isRejected
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'CHECKLIST' && (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-4">
              <div className="w-44 h-44 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mx-auto overflow-hidden p-2">
                {drawerQr ? (
                  <img src={drawerQr} alt="Verification QR Code" className="w-full h-full object-contain rounded-xl" />
                ) : (
                  <QrCode className="w-10 h-10 text-slate-400 animate-pulse" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Physical PTW Floor Verification Badge</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  On-site technicians scan this cryptographic QR code at the lockout tag station to verify isolation validity.
                </p>
              </div>
              <div className="pt-2 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={copyPermitId}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs"
                >
                  {copied ? 'Copied Token!' : 'Copy Safety Token'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 sm:px-6 border-t border-slate-200 bg-white flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Close
          </button>

          <Link
            href={`/permits/${permit.id}`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-sm transition-all hover:scale-[1.01]"
          >
            <span>Review Full Permit Dossier</span>
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </Link>
        </div>
      </div>
    </div>
  );
};

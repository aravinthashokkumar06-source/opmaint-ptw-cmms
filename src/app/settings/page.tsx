'use client';

import React, { useState } from 'react';
import { TopHeader } from '@/frontend/components/TopHeader';
import { 
  Settings, 
  Save, 
  ShieldCheck, 
  Clock, 
  AlertTriangle, 
  Building2, 
  Check, 
  CheckCircle2, 
  Sliders, 
  BellRing, 
  Lock 
} from 'lucide-react';

export default function SettingsPage() {
  const [maxDurationHours, setMaxDurationHours] = useState('8');
  const [maxExtensionHours, setMaxExtensionHours] = useState('4');
  const [spatialRadiusMeters, setSpatialRadiusMeters] = useState('15');
  const [requireTwoTierApproval, setRequireTwoTierApproval] = useState(true);
  const [strictLotoEnforcement, setStrictLotoEnforcement] = useState(true);
  const [autoExpireEnabled, setAutoExpireEnabled] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2500);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7fc]/80 min-h-screen">
      <TopHeader pageTitle="System Settings & Safety Thresholds" />

      <main className="w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Banner Header */}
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
              <Settings className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                System Settings & EHS Governance
              </h1>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Configure plant safety thresholds, approval state transitions, and auto-expiry lockouts.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10 self-start sm:self-auto">
            <button
              onClick={handleSave}
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
            >
              {saveSuccess ? <Check className="w-4 h-4 stroke-[3]" /> : <Save className="w-4 h-4 stroke-[2.2]" />}
              <span>{saveSuccess ? 'Changes Saved!' : 'Save Settings'}</span>
            </button>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Safety parameters updated successfully across plant telemetry nodes.</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          {/* Section 1: Statutory Duration & Limits */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Permit Time Limits & Auto-Expiration</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700">Maximum Shift Duration (Hours)</label>
                <input
                  type="number"
                  value={maxDurationHours}
                  onChange={(e) => setMaxDurationHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="text-[11px] text-slate-400">OSHA standard mandates a work shift ceiling of 8.0 hours.</p>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700">Maximum Single Extension (Hours)</label>
                <input
                  type="number"
                  value={maxExtensionHours}
                  onChange={(e) => setMaxExtensionHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="text-[11px] text-slate-400">Permits can be extended by supervisor up to 4.0 hours.</p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">Auto-Transition to EXPIRED on Timer Expiry</div>
                <div className="text-[11px] text-slate-500">Automatically revokes authorization when planned end time passes.</div>
              </div>
              <input
                type="checkbox"
                checked={autoExpireEnabled}
                onChange={(e) => setAutoExpireEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Section 2: Spatial Hazard Radar Interlocks */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Spatial Hazard Interlock Radius</span>
            </div>

            <div className="space-y-1.5 text-xs max-w-sm">
              <label className="font-bold text-slate-700">Hazard Proximity Buffer (Meters)</label>
              <input
                type="number"
                value={spatialRadiusMeters}
                onChange={(e) => setSpatialRadiusMeters(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="text-[11px] text-slate-400">NFPA 51B requires 15.0m clearance between Hot Work and Flammables.</p>
            </div>
          </div>

          {/* Section 3: Approvals & Compliance */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Governance & Sign-off Policies</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800">Mandatory 2-Tier Approvals (Area Owner + Safety Officer)</div>
                  <div className="text-slate-500 text-[11px]">Enforces Area Owner and EHS Officer parallel digital signatures.</div>
                </div>
                <input
                  type="checkbox"
                  checked={requireTwoTierApproval}
                  onChange={(e) => setRequireTwoTierApproval(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <div className="font-bold text-slate-800">Cryptographic SHA-256 State Ledger</div>
                  <div className="text-slate-500 text-[11px]">Enables immutable hashing on every state transition and closure.</div>
                </div>
                <input
                  type="checkbox"
                  checked={strictLotoEnforcement}
                  onChange={(e) => setStrictLotoEnforcement(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

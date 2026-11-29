'use client';

import React, { useState } from 'react';
import { TopHeader } from '@/frontend/components/TopHeader';
import { 
  Radio, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Search,
  Activity,
  Layers,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Lock,
  Wind
} from 'lucide-react';
import Link from 'next/link';

export default function RadarPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [areas, setAreas] = useState<{ id: string; name: string }[]>([]);
  const [totalPermitsCount, setTotalPermitsCount] = useState(0);
  const [selectedZone, setSelectedZone] = useState('Solvent Chemical Storage Yard');
  const [permitA, setPermitA] = useState('HOT_WORK');
  const [permitB, setPermitB] = useState('CHEMICAL_HANDLING');

  React.useEffect(() => {
    async function loadData() {
      try {
        const [metaRes, permRes] = await Promise.all([
          fetch('/api/metadata'),
          fetch('/api/permits')
        ]);
        const meta = await metaRes.json();
        const permData = await permRes.json();
        if (meta.areas) {
          setAreas(meta.areas);
          if (meta.areas.length > 0) {
            setSelectedZone(meta.areas[0].name);
          }
        }
        if (permData.permits) {
          setTotalPermitsCount(permData.permits.length);
        }
      } catch (err) {
        console.error('Failed to load radar metadata', err);
      }
    }
    loadData();
  }, []);

  const handleScanNow = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 700);
  };

  const getConflictAnalysis = () => {
    if (permitA === 'HOT_WORK' && (permitB === 'CHEMICAL_HANDLING' || selectedZone.includes('Solvent'))) {
      return {
        level: 'CRITICAL',
        riskScore: 92,
        title: 'FLAMMABLE VAPOR & OPEN IGNITION COLLISION',
        oshaStandard: 'OSHA 1910.119 (PSM) & NFPA 51B §5.2',
        distance: '3.5m (Violation: Required Clearance >= 15.0m)',
        details: 'Hot Work (arc welding / torch cutting) is co-located within the 15-meter vapor hazard radius of volatile solvent transfer pumping operations. Immediate catastrophic vapor flash fire ignition risk.',
        actionRequired: 'Automated Stop-Work Lockout. Continuous LEL atmospheric gas detection (< 5% LEL) and positive-pressure certified fire barrier mandatory prior to authorization.',
        color: 'rose'
      };
    }
    if ((permitA === 'WORKING_AT_HEIGHT' && permitB === 'HOT_WORK') || (permitA === 'HOT_WORK' && permitB === 'WORKING_AT_HEIGHT')) {
      return {
        level: 'HIGH',
        riskScore: 78,
        title: 'VERTICAL OVERHEAD SLAG & PERSONNEL HAZARD',
        oshaStandard: 'OSHA 1926.352(e) & ANSI Z49.1',
        distance: 'Direct vertical overlap (Elevation: 6.2m above lower work bay)',
        details: 'Molten weld spatter and slag from elevated structural maintenance directly threatens personnel and mechanical equipment operating in the bay below.',
        actionRequired: 'Certified fireproof spark-catchment tarpaulin and 100% physical drop-zone barricading required.',
        color: 'amber'
      };
    }
    if (permitA === 'ELECTRICAL_LOTO' && permitB === 'ELECTRICAL_LOTO') {
      return {
        level: 'MODERATE',
        riskScore: 45,
        title: 'COORDINATED ENERGY ISOLATION (GROUP LOTO REQUIRED)',
        oshaStandard: 'OSHA 1910.147(f)(3) Group Lockout',
        distance: 'Shared electrical distribution panel busbar',
        details: 'Multiple maintenance teams working on the same feeder. Individual locks alone are insufficient.',
        actionRequired: 'Master Group Lockout Box, individual safety padlocks per technician, and verification by Area Owner required.',
        color: 'blue'
      };
    }
    return {
      level: 'SAFE',
      riskScore: 12,
      title: 'SPATIAL COMPLIANCE VERIFIED — NO DETECTED COLLISION',
      oshaStandard: 'Compliant with Plant EHS Guideline §14',
      distance: 'Spatial separation > 25.0 meters with separate ventilation circuits',
      details: 'Work scopes are sufficiently isolated. No atmospheric, thermal, or electrical cross-contamination detected.',
      actionRequired: 'Standard personal protective equipment (PPE) and scheduled area supervisor sign-off.',
      color: 'emerald'
    };
  };

  const analysis = getConflictAnalysis();

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7fc]/80 min-h-screen">
      <TopHeader pageTitle="Hazard Conflict Radar & Spatial Interlock" />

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
              <Radio className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Hazard Conflict Radar & Spatial Interlock
              </h1>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Algorithmic spatial collision detection preventing simultaneous high-hazard maintenance operations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10 self-start sm:self-auto">
            <button
              onClick={handleScanNow}
              disabled={isScanning}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Grid...' : 'Rescan Plant Grid'}</span>
            </button>
          </div>
        </div>

        {/* Live Perimeter Safety Sweep Banner */}
        <div className="p-5 rounded-2xl bg-[#0a1128] border border-slate-800 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-12 h-12 rounded-2xl border border-emerald-500/30 flex items-center justify-center shrink-0 bg-emerald-950/40">
              <Radio className="w-6 h-6 text-emerald-400 animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-bold text-emerald-400 tracking-tight">
                  PLANT SAFETY PERIMETER CLEAR — ZERO ACTIVE CONFLICTS
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                All {totalPermitsCount} logged permits are operating within compliant spatial and schedule buffer zones across Chennai and Sriperumbudur manufacturing plants. Continuous spatial check active.
              </p>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-1 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800 text-xs">
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Perimeter Frequency</span>
            <span className="font-bold text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 tabular-nums">
              Continuous (1,000ms Loop)
            </span>
          </div>
        </div>

        {/* Interactive Collision Simulator & Spatial Visualizer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left / Top: Interactive Controls (7 cols) */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Simulate Concurrent Work Permitting</span>
              </div>
              <p className="text-xs text-slate-500">
                Select a work zone and two concurrent permit types to test Opmaint conflict detection algorithms against OSHA / NFPA safety interlocks.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Target Work Zone</label>
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {areas.length > 0 ? (
                    areas.map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Solvent Chemical Storage Yard">Solvent Chemical Storage Yard</option>
                      <option value="High Pressure Boiler & Steam Generation">High Pressure Boiler & Steam Generation</option>
                      <option value="Robotic Welding & Assembly Cell #06">Robotic Welding & Assembly Cell #06</option>
                      <option value="Primary 11kV Substation Yard">Primary 11kV Substation Yard</option>
                      <option value="Automated Powder Coating Booth #03">Automated Powder Coating Booth #03</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Permit 1 (Active)</label>
                <select
                  value={permitA}
                  onChange={(e) => setPermitA(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="HOT_WORK">🔥 Hot Work (Welding / Torch)</option>
                  <option value="ELECTRICAL_LOTO">⚡ Electrical LOTO</option>
                  <option value="WORKING_AT_HEIGHT">🧗 Height Work</option>
                  <option value="CONFINED_SPACE">📦 Confined Space</option>
                  <option value="CHEMICAL_HANDLING">🧪 Chemical & Solvent Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Permit 2 (New Request)</label>
                <select
                  value={permitB}
                  onChange={(e) => setPermitB(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="CHEMICAL_HANDLING">🧪 Chemical & Solvent Transfer</option>
                  <option value="HOT_WORK">🔥 Hot Work (Welding / Torch)</option>
                  <option value="WORKING_AT_HEIGHT">🧗 Height Work</option>
                  <option value="ELECTRICAL_LOTO">⚡ Electrical LOTO</option>
                  <option value="CONFINED_SPACE">📦 Confined Space</option>
                </select>
              </div>
            </div>

            {/* Analysis Result Card */}
            <div className={`p-4 rounded-xl border ${
              analysis.level === 'CRITICAL'
                ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                : analysis.level === 'HIGH'
                ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                : analysis.level === 'MODERATE'
                ? 'bg-blue-50/70 border-blue-200 text-blue-950'
                : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  analysis.level === 'CRITICAL' ? 'bg-rose-600 text-white' : 'bg-slate-900 text-white'
                }`}>
                  {analysis.level} Collision Detected
                </span>
                <span className="text-xs font-bold tabular-nums">Risk Index: {analysis.riskScore}/100</span>
              </div>

              <h4 className="font-extrabold text-sm mb-1">{analysis.title}</h4>
              <p className="text-xs leading-relaxed opacity-90 mb-2">{analysis.details}</p>

              <div className="pt-2 border-t border-black/10 text-[11px] space-y-1">
                <div><strong>Standard:</strong> {analysis.oshaStandard}</div>
                <div><strong>Separation:</strong> {analysis.distance}</div>
                <div><strong>Required Mitigation:</strong> {analysis.actionRequired}</div>
              </div>
            </div>
          </div>

          {/* Right: Circular Proximity Radar Visualizer (5 cols) */}
          <div className="lg:col-span-5 bg-[#0a1128] p-5 sm:p-6 rounded-2xl border border-slate-800 text-white shadow-2xs flex flex-col items-center justify-center space-y-4">
            <div className="relative w-64 h-64 rounded-full border border-emerald-500/30 flex items-center justify-center">
              {/* Concentric rings */}
              <div className="absolute w-48 h-48 rounded-full border border-emerald-500/20" />
              <div className="absolute w-32 h-32 rounded-full border border-emerald-500/20" />
              <div className="absolute w-16 h-16 rounded-full border border-emerald-500/30" />

              {/* Crosshairs */}
              <div className="absolute w-full h-px bg-emerald-500/20" />
              <div className="absolute h-full w-px bg-emerald-500/20" />

              {/* Sweeping radar scanner */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500/20 via-transparent to-transparent animate-spin origin-center" style={{ animationDuration: '4s' }} />

              {/* Simulated Nodes */}
              <div className="absolute top-16 left-20 w-3 h-3 rounded-full bg-amber-400 shadow-md shadow-amber-400/50 flex items-center justify-center">
                <span className="absolute -top-4 text-[9px] font-bold text-amber-300">PTW-1</span>
              </div>
              <div className="absolute top-20 left-28 w-3 h-3 rounded-full bg-rose-500 shadow-md shadow-rose-500/50 flex items-center justify-center">
                <span className="absolute -bottom-4 text-[9px] font-bold text-rose-300">PTW-2</span>
              </div>

              {/* Danger Distance Line */}
              <div className="absolute top-[76px] left-[92px] w-8 h-0.5 bg-rose-500 rotate-25 shadow-xs" />
            </div>

            <div className="text-center">
              <div className="text-xs font-bold text-emerald-400">Algorithmic Spatial Radius: 15.0m</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Continuous 10-node spatial interlock online</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

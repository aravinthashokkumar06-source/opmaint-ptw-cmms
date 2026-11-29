'use client';

import React, { useState, useEffect } from 'react';
import { TopHeader } from '@/frontend/components/TopHeader';
import { 
  Building2, 
  Layers, 
  Wrench, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  Plus, 
  Search, 
  Activity, 
  Cpu, 
  Zap, 
  Gauge,
  MapPin,
  Clock,
  Filter,
  ShieldCheck,
  ChevronDown,
  X,
  FileText,
  User,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { usePlant } from '@/frontend/context/PlantContext';

interface EquipmentItem {
  id: string;
  name: string;
  tagNumber: string;
  areaId: string;
  area: {
    id: string;
    name: string;
    plantId: string;
    plant: {
      id: string;
      name: string;
      code?: string;
    };
  };
  criticality?: string;
  healthScore?: number;
  specs?: string;
  activePermitsCount?: number;
}

export default function AssetsPage() {
  const { selectedPlantId, setPlantId } = usePlant();
  const [searchTerm, setSearchTerm] = useState('');
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([]);
  const [plantsCount, setPlantsCount] = useState(2);
  const [areasCount, setAreasCount] = useState(5);
  const [liveLockoutsCount, setLiveLockoutsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<EquipmentItem | null>(null);

  // Sync internal plant filter with global PlantContext
  const activePlantFilter = selectedPlantId === 'plant-1'
    ? 'AP-CHN-01'
    : selectedPlantId === 'plant-2'
    ? 'PF-SRP-02'
    : 'ALL';

  const handleSelectPlant = (plantCode: 'ALL' | 'AP-CHN-01' | 'PF-SRP-02') => {
    if (plantCode === 'ALL') setPlantId('ALL');
    else if (plantCode === 'AP-CHN-01') setPlantId('plant-1');
    else if (plantCode === 'PF-SRP-02') setPlantId('plant-2');
  };

  // Fetch real equipment and permits from database
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [metaRes, permitsRes] = await Promise.all([
          fetch('/api/metadata'),
          fetch('/api/permits')
        ]);
        const meta = await metaRes.json();
        const permitsData = await permitsRes.json();

        if (meta.plants) setPlantsCount(meta.plants.length);
        if (meta.areas) setAreasCount(meta.areas.length);

        const permits = permitsData.permits || [];
        const activePermits = permits.filter((p: any) => p.status === 'ACTIVE');
        setLiveLockoutsCount(activePermits.length);

        if (meta.equipment) {
          const specsMap: Record<string, { criticality: string; health: number; specs: string }> = {
            'EQ-BLR-01': { criticality: 'CRITICAL', health: 78, specs: 'Max Pressure: 42 Bar | Operational Temp: 450°C | Dual Safety Relief Valves' },
            'EQ-ROB-06': { criticality: 'HIGH', health: 84, specs: '400V 3-Phase | 6-Axis Heavy Duty Articulated Arm | Optical Light Curtains' },
            'EQ-PMP-02': { criticality: 'HIGH', health: 92, specs: 'Explosion-Proof Motor Ex d IIC T4 | 250 L/min Flow | Viton Chemical Seals' },
            'EQ-PNT-03': { criticality: 'MEDIUM', health: 96, specs: 'Class 1 Div 1 Downdraft Air Filtration | VOC Exhaust Gas Recovery System' },
            'EQ-TRF-01': { criticality: 'CRITICAL', health: 71, specs: '11kV to 415V 2500kVA | Oil ONAN Insulated | Buchholz Surge Relay Protected' },
            'EQ-CRN-05': { criticality: 'MEDIUM', health: 94, specs: '24m Crane Span | Safe Working Load: 15 Tonnes | Dual Hoist Wire Ropes' },
          };

          const enriched = meta.equipment.map((eq: any) => {
            const tag = eq.tagNumber || eq.tag || 'EQ-CORE';
            const specData = specsMap[tag] || {
              criticality: 'HIGH',
              health: 88,
              specs: 'Industrial Heavy Manufacturing Standard | EHS Lockout Qualified',
            };

            const count = activePermits.filter((p: any) => p.equipmentId === eq.id || p.equipment?.id === eq.id).length;

            return {
              ...eq,
              tagNumber: tag,
              criticality: specData.criticality,
              healthScore: specData.health,
              specs: specData.specs,
              activePermitsCount: count,
            };
          });

          setEquipmentList(enriched);
        }
      } catch (err) {
        console.error('Failed to load assets', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredAssets = equipmentList.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.tagNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.area.name.toLowerCase().includes(searchTerm.toLowerCase());

    const plantCode = asset.area.plant.code || (asset.area.plant.id === 'plant-1' ? 'AP-CHN-01' : 'PF-SRP-02');
    const matchesPlant =
      activePlantFilter === 'ALL' || plantCode === activePlantFilter;

    return matchesSearch && matchesPlant;
  });

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7fc]/80 min-h-screen">
      <TopHeader pageTitle="Plant Topology & Asset Register" />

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
              <Building2 className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Plant Topology & Equipment Asset Register
              </h1>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Statutory asset catalog, operational health scoring, and active Permit to Work (PTW) maintenance lockouts.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10 self-start sm:self-auto">
            <Link
              href="/permits/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>New Permit</span>
            </Link>
          </div>
        </div>

        {/* 4 Plant KPI Metric Banners (Real Database Computed) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <Building2 className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">{plantsCount} Plants</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Chennai & Sriperumbudur</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <Layers className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">{areasCount} Areas</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Boilers, Substation, Paint</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
                <Cpu className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">{equipmentList.length} Assets</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Monitored High-Hazard</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-sm shrink-0">
                <Activity className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight text-emerald-600 tabular-nums">
                  {liveLockoutsCount} Live Permits
                </div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Zero Safety Breaches</div>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Plant Filter Tabs */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search equipment by Tag # (EQ-BLR-01), name, or area zone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50/50 hover:bg-white text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 font-medium transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto text-xs">
            <button
              onClick={() => handleSelectPlant('ALL')}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activePlantFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              All Plants ({equipmentList.length})
            </button>
            <button
              onClick={() => handleSelectPlant('AP-CHN-01')}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activePlantFilter === 'AP-CHN-01'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              Chennai Assembly
            </button>
            <button
              onClick={() => handleSelectPlant('PF-SRP-02')}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                activePlantFilter === 'PF-SRP-02'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              Sriperumbudur
            </button>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/90">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs font-bold text-slate-700">Loading equipment registry and live safety lockouts...</p>
          </div>
        )}

        {/* Equipment Cards Grid */}
        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredAssets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => setSelectedAsset(asset)}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-4 group cursor-pointer"
              >
                <div className="space-y-3">
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-900 border border-slate-200">
                          {asset.tagNumber}
                        </span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          asset.criticality === 'CRITICAL'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {asset.criticality}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {asset.name}
                      </h3>
                    </div>

                    {/* Health score badge */}
                    <div className="text-right shrink-0 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Health Score</span>
                      <span className="tabular-nums font-extrabold text-base text-emerald-600">{asset.healthScore}%</span>
                    </div>
                  </div>

                  {/* Location meta */}
                  <div className="text-xs text-slate-500 flex items-center gap-2 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-700">{asset.area.name}</span>
                    <span className="text-slate-300">•</span>
                    <span>{asset.area.plant.name}</span>
                  </div>

                  {/* Technical Specs box */}
                  <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-normal">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Technical Specs & Safety Limits</div>
                    {asset.specs}
                  </div>
                </div>

                {/* Bottom footer row */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      (asset.activePermitsCount || 0) > 0
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${
                        (asset.activePermitsCount || 0) > 0 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                      }`} />
                      <span>{(asset.activePermitsCount || 0) > 0 ? `${asset.activePermitsCount} Live Lockouts` : 'Operational'}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Link
                      href={`/?search=${encodeURIComponent(asset.name)}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 font-bold text-xs transition-colors border border-slate-200"
                    >
                      View Permits
                    </Link>
                    <Link
                      href="/permits/new"
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1"
                    >
                      <span>Issue PTW</span>
                      <ArrowRight className="w-3 h-3 stroke-[3]" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Interactive Asset Detail Drawer / Modal */}
        {selectedAsset && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
                      {selectedAsset.tagNumber}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {selectedAsset.criticality} Criticality
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-slate-900">{selectedAsset.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAsset(null)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Plant Facility</span>
                    <div className="font-bold text-slate-900 mt-0.5">{selectedAsset.area.plant.name}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Hazard Zone Area</span>
                    <div className="font-bold text-slate-900 mt-0.5">{selectedAsset.area.name}</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Technical Specifications</span>
                  <p className="text-slate-700 leading-relaxed">{selectedAsset.specs}</p>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
                  <div>
                    <span className="text-[10px] font-bold text-blue-700 uppercase">Active Maintenance PTWs</span>
                    <div className="text-sm font-extrabold text-blue-950">
                      {selectedAsset.activePermitsCount || 0} Live Lockouts
                    </div>
                  </div>
                  <Link
                    href={`/?search=${encodeURIComponent(selectedAsset.name)}`}
                    onClick={() => setSelectedAsset(null)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                  >
                    Filter Table
                  </Link>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAsset(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Close
                </button>
                <Link
                  href="/permits/new"
                  onClick={() => setSelectedAsset(null)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20"
                >
                  Issue Safety Permit
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

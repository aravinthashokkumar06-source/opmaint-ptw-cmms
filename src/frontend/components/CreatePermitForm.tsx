'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { ConflictBanner, ConflictingPermit } from './ConflictBanner';
import { TypeSpecificFields } from './TypeSpecificFields';
import { 
  Flame, 
  Box, 
  ArrowUpRight, 
  Zap, 
  FlaskConical, 
  Snowflake, 
  ShieldAlert, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Save, 
  Send,
  Building2,
  HardHat,
  Calendar,
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  Clock,
  Sparkles,
  FileCheck2,
  Info,
  ChevronDown,
  Factory,
  MapPin,
  Wrench,
  Timer,
  ArrowRight
} from 'lucide-react';

interface Plant {
  id: string;
  name: string;
  code?: string;
  location?: string;
}

interface Area {
  id: string;
  name: string;
  code?: string;
  plantId: string;
  type?: string;
}

interface Equipment {
  id: string;
  name: string;
  tag?: string;
  tagNumber?: string;
  areaId: string;
  criticality?: string;
}

export const CreatePermitForm: React.FC = () => {
  const router = useRouter();
  const { currentUser } = useAuth();

  // Wizard Step: 1, 2, 3, 4
  const [currentStep, setCurrentStep] = useState(1);

  // Metadata dropdowns
  const [plants, setPlants] = useState<Plant[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [dbPermitTypes, setDbPermitTypes] = useState<{ id: string; code: string; name: string; description?: string }[]>([]);
  const [loadingMetadata, setLoadingMetadata] = useState(true);

  // Hierarchy Custom Dropdown state
  const [openDropdown, setOpenDropdown] = useState<'plant' | 'area' | 'equipment' | null>(null);
  const hierarchyRef = useRef<HTMLDivElement>(null);

  // Close custom dropdown on outside click or Esc
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (hierarchyRef.current && !hierarchyRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleDocumentClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Step 1: Core Details
  const [title, setTitle] = useState('');
  const [type, setType] = useState('HOT_WORK');
  const [workDescription, setWorkDescription] = useState('');
  const [contractorName, setContractorName] = useState('Delta Industrial Maintenance');
  const [plantId, setPlantId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [equipmentId, setEquipmentId] = useState('');

  // Default times: start in 1 hour, end in 5 hours
  const now = new Date();
  const defaultStart = new Date(now.getTime() + 1 * 3600 * 1000).toISOString().slice(0, 16);
  const defaultEnd = new Date(now.getTime() + 6 * 3600 * 1000).toISOString().slice(0, 16);

  const [plannedStartTime, setPlannedStartTime] = useState(defaultStart);
  const [plannedEndTime, setPlannedEndTime] = useState(defaultEnd);

  // Calculate validity duration and OSHA shift compliance
  const getValidityDetails = () => {
    if (!plannedStartTime || !plannedEndTime) return null;
    const start = new Date(plannedStartTime).getTime();
    const end = new Date(plannedEndTime).getTime();
    const diffMs = end - start;
    const hours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;

    if (isNaN(hours) || hours <= 0) {
      return {
        hours: 0,
        isValid: false,
        statusLabel: 'Invalid Window (End must be after Start)',
        statusColor: 'bg-rose-50 text-rose-700 border-rose-200',
        statusDot: 'bg-rose-500',
      };
    }

    if (hours <= 8.0) {
      return {
        hours,
        isValid: true,
        statusLabel: `${hours}h — Standard Shift (OSHA 1910 Compliant)`,
        statusColor: 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold',
        statusDot: 'bg-emerald-500',
      };
    }

    if (hours <= 12.0) {
      return {
        hours,
        isValid: true,
        statusLabel: `${hours}h — Extended Shift (Safety Officer Review Required)`,
        statusColor: 'bg-amber-50 text-amber-900 border-amber-300 font-bold',
        statusDot: 'bg-amber-500 animate-pulse',
      };
    }

    return {
      hours,
      isValid: true,
      statusLabel: `${hours}h — Multi-Shift Turnaround (Handover Required)`,
      statusColor: 'bg-purple-50 text-purple-900 border-purple-300 font-bold',
      statusDot: 'bg-purple-500',
    };
  };

  const formatHumanDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const applyShiftPreset = (hours: number) => {
    const start = plannedStartTime ? new Date(plannedStartTime) : new Date();
    if (isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + hours * 3600 * 1000);
    setPlannedEndTime(end.toISOString().slice(0, 16));
  };

  const setNowPlusFour = () => {
    const n = new Date();
    const start = new Date(n.getTime() + 10 * 60 * 1000); // in 10 mins
    const end = new Date(start.getTime() + 4 * 3600 * 1000); // +4 hours
    setPlannedStartTime(start.toISOString().slice(0, 16));
    setPlannedEndTime(end.toISOString().slice(0, 16));
  };

  const validityDetails = getValidityDetails();

  // Step 2: Hazards & PPE Checklists
  const [hazards, setHazards] = useState<string[]>([
    'Open Flame / Sparks',
    'Combustible Dust',
    'High Heat',
  ]);
  const [ppe, setPpe] = useState<string[]>([
    'Safety Goggles',
    'Flame Retardant Coverall',
    'Leather Welding Gloves',
    'Steel-Toe Safety Boots',
  ]);
  const [precautions, setPrecautions] = useState([
    { item: 'Combustibles cleared within 10-meter radius', checked: true },
    { item: 'Fire extinguisher inspected and positioned within arm reach', checked: true },
    { item: 'Designated Fire Watch assigned with audible emergency horn', checked: true },
    { item: 'Atmospheric gas testing completed (0% LEL, 20.9% O2)', checked: true },
  ]);

  // Step 3: Type Specific Data
  const [typeData, setTypeData] = useState<Record<string, any>>({
    hotWorkType: 'welding',
    fireWatchAssigned: 'Vignesh Kumar',
    fireExtinguisherType: 'CO2 5kg + DCP 9kg',
    combustiblesClearedRadiusMeters: 10,
    gasTestReadings: {
      lelPercent: 0,
      o2Percent: 20.9,
      testedBy: 'Murugan Technician',
      testTime: defaultStart,
    },
  });

  // Step 4: Real-time Conflicts
  const [conflicts, setConflicts] = useState<ConflictingPermit[]>([]);
  const [checkingConflicts, setCheckingConflicts] = useState(false);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch Metadata on mount
  useEffect(() => {
    async function loadMetadata() {
      try {
        const res = await fetch('/api/metadata');
        const data = await res.json();
        if (data.plants) setPlants(data.plants);
        if (data.areas) setAreas(data.areas);
        if (data.equipment) setEquipmentList(data.equipment);
        if (data.permitTypes) setDbPermitTypes(data.permitTypes);

        if (data.plants && data.plants.length > 0) {
          setPlantId(data.plants[0].id);
        }
      } catch (err) {
        console.error('Failed to load metadata', err);
      } finally {
        setLoadingMetadata(false);
      }
    }
    loadMetadata();
  }, []);

  // Filtered dropdowns:
  const filteredAreas = areas.filter((a) => a.plantId === plantId);
  const filteredEquipment = equipmentList.filter((e) => e.areaId === areaId);

  // Auto-select first area when plant changes
  useEffect(() => {
    if (filteredAreas.length > 0 && !filteredAreas.some((a) => a.id === areaId)) {
      setAreaId(filteredAreas[0].id);
    }
  }, [plantId, filteredAreas, areaId]);

  // Auto-select first equipment when area changes
  useEffect(() => {
    if (filteredEquipment.length > 0 && !filteredEquipment.some((e) => e.id === equipmentId)) {
      setEquipmentId(filteredEquipment[0].id);
    }
  }, [areaId, filteredEquipment, equipmentId]);

  // Live conflict detection checker
  useEffect(() => {
    async function checkConflicts() {
      if (!areaId || !type || !plannedStartTime || !plannedEndTime) return;
      try {
        setCheckingConflicts(true);
        const res = await fetch('/api/permits/check-conflicts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            areaId,
            plannedStartTime,
            plannedEndTime,
          }),
        });
        const data = await res.json();
        if (data.hasConflict) {
          setConflicts(data.conflictingPermits || []);
        } else {
          setConflicts([]);
        }
      } catch (err) {
        console.error('Failed to check conflicts', err);
      } finally {
        setCheckingConflicts(false);
      }
    }
    checkConflicts();
  }, [type, areaId, plannedStartTime, plannedEndTime]);

  // Toggle helpers
  const toggleHazard = (hazard: string) => {
    setHazards((prev) =>
      prev.includes(hazard) ? prev.filter((h) => h !== hazard) : [...prev, hazard]
    );
  };

  const togglePpe = (item: string) => {
    setPpe((prev) =>
      prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item]
    );
  };

  const togglePrecaution = (index: number) => {
    setPrecautions((prev) =>
      prev.map((p, i) => (i === index ? { ...p, checked: !p.checked } : p))
    );
  };

  // Submit Handler
  const handleSubmit = async (isDraft: boolean) => {
    try {
      setFormError(null);
      setSubmitting(true);

      if (!title.trim()) {
        setFormError('Please enter a clear permit title.');
        setSubmitting(false);
        return;
      }

      if (!workDescription.trim()) {
        setFormError('Please provide a detailed maintenance work description.');
        setSubmitting(false);
        return;
      }

      if (!plantId || !areaId || !equipmentId) {
        setFormError('Please select Plant, Area, and Target Equipment.');
        setSubmitting(false);
        return;
      }

      const payload = {
        title,
        workDescription,
        type,
        contractorName,
        plantId,
        areaId,
        equipmentId,
        plannedStartTime,
        plannedEndTime,
        hazardsIdentified: hazards,
        ppeRequired: ppe,
        precautionsChecklist: precautions,
        typeSpecificData: typeData,
        isDraft,
      };

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (currentUser?.id) {
        headers['x-user-id'] = currentUser.id;
      }

      const res = await fetch('/api/permits', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create permit.');
      }

      // Navigate to dashboard or permit details
      router.push(`/permits/${data.permit.id}`);
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Error creating safety permit.');
    } finally {
      setSubmitting(false);
    }
  };

  const getTypeStyling = (code: string) => {
    switch (code) {
      case 'HOT_WORK':
        return {
          icon: Flame,
          desc: 'Welding, torch cutting, sparks & open flames',
          bgSelected: 'bg-orange-50/90 border-orange-500 text-orange-950 ring-2 ring-orange-500/20',
          badgeColor: 'bg-orange-600 text-white',
        };
      case 'CONFINED_SPACE':
        return {
          icon: Box,
          desc: 'Tanks, boilers, pits & low-oxygen vessels',
          bgSelected: 'bg-purple-50/90 border-purple-500 text-purple-950 ring-2 ring-purple-500/20',
          badgeColor: 'bg-purple-600 text-white',
        };
      case 'WORK_AT_HEIGHT':
      case 'WORKING_AT_HEIGHT':
        return {
          icon: ArrowUpRight,
          desc: 'Work > 1.8m, scaffolding, ladders & MEWPs',
          bgSelected: 'bg-sky-50/90 border-sky-500 text-sky-950 ring-2 ring-sky-500/20',
          badgeColor: 'bg-sky-600 text-white',
        };
      case 'ELECTRICAL_WORK':
      case 'ELECTRICAL_LOTO':
        return {
          icon: Zap,
          desc: 'Isolation, padlocks, 415V/11kV de-energization',
          bgSelected: 'bg-amber-50/90 border-amber-500 text-amber-950 ring-2 ring-amber-500/20',
          badgeColor: 'bg-amber-600 text-slate-950',
        };
      case 'EXCAVATION':
        return {
          icon: HardHat,
          desc: 'Trenching, earthworks, shoring & underground clearance',
          bgSelected: 'bg-teal-50/90 border-teal-500 text-teal-950 ring-2 ring-teal-500/20',
          badgeColor: 'bg-teal-600 text-white',
        };
      case 'GENERAL_WORK':
      default:
        return {
          icon: FileCheck2,
          desc: 'Standard maintenance, inspections & non-hazardous servicing',
          bgSelected: 'bg-slate-100 border-slate-600 text-slate-900 ring-2 ring-slate-400/20',
          badgeColor: 'bg-slate-700 text-white',
        };
    }
  };

  const permitTypes = dbPermitTypes.length > 0
    ? dbPermitTypes.map(pt => {
        const styling = getTypeStyling(pt.code);
        return {
          id: pt.code,
          label: pt.name,
          desc: pt.description || styling.desc,
          icon: styling.icon,
          bgSelected: styling.bgSelected,
          badgeColor: styling.badgeColor,
        };
      })
    : [
        { id: 'HOT_WORK', label: 'Hot Work', desc: 'Welding, torch cutting, sparks & open flames', icon: Flame, bgSelected: 'bg-orange-50/90 border-orange-500 text-orange-950 ring-2 ring-orange-500/20', badgeColor: 'bg-orange-600 text-white' },
        { id: 'CONFINED_SPACE', label: 'Confined Space', desc: 'Tanks, boilers, pits & low-oxygen vessels', icon: Box, bgSelected: 'bg-purple-50/90 border-purple-500 text-purple-950 ring-2 ring-purple-500/20', badgeColor: 'bg-purple-600 text-white' },
        { id: 'WORK_AT_HEIGHT', label: 'Work at Height', desc: 'Work > 1.8m, scaffolding, ladders & MEWPs', icon: ArrowUpRight, bgSelected: 'bg-sky-50/90 border-sky-500 text-sky-950 ring-2 ring-sky-500/20', badgeColor: 'bg-sky-600 text-white' },
        { id: 'ELECTRICAL_WORK', label: 'Electrical Work', desc: 'Isolation, padlocks, 415V/11kV de-energization', icon: Zap, bgSelected: 'bg-amber-50/90 border-amber-500 text-amber-950 ring-2 ring-amber-500/20', badgeColor: 'bg-amber-600 text-slate-950' },
        { id: 'EXCAVATION', label: 'Excavation', desc: 'Trenching, earthworks, shoring & underground clearance', icon: HardHat, bgSelected: 'bg-teal-50/90 border-teal-500 text-teal-950 ring-2 ring-teal-500/20', badgeColor: 'bg-teal-600 text-white' },
        { id: 'GENERAL_WORK', label: 'General Work', desc: 'Standard maintenance, inspections & non-hazardous servicing', icon: FileCheck2, bgSelected: 'bg-slate-100 border-slate-600 text-slate-900 ring-2 ring-slate-400/20', badgeColor: 'bg-slate-700 text-white' },
      ];

  const currentTypeMeta = permitTypes.find(p => p.id === type) || permitTypes[0];
  const CurrentTypeIcon = currentTypeMeta.icon;

  const selectedPlant = plants.find(p => p.id === plantId);
  const selectedArea = filteredAreas.find(a => a.id === areaId);
  const selectedPlantName = selectedPlant?.name || 'Plant';
  const selectedAreaName = selectedArea?.name || 'Area';
  const selectedEquip = equipmentList.find(e => e.id === equipmentId);

  // Compute completeness score for right-hand preview
  const completeness = [
    Boolean(title.trim()),
    Boolean(workDescription.trim()),
    Boolean(plantId && areaId && equipmentId),
    hazards.length > 0,
    ppe.length > 0,
  ].filter(Boolean).length * 20;

  return (
    <div className="w-full space-y-6">
      {/* Page Banner Header */}
      <div className="relative bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
            <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Create Permit to Work (PTW)
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                Step {currentStep} of 4
              </span>
            </div>
            <p className="text-xs text-slate-500 font-normal mt-0.5">
              Follow the standardized industrial safety workflow to request high-hazard maintenance authorization.
            </p>
          </div>
        </div>

        {/* Right: Linear Stepper + Back Link */}
        <div className="flex items-center gap-2.5 relative z-10 self-start lg:self-auto flex-wrap">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-2xs transition-all hover:scale-[1.02] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>

          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shadow-2xs">
            {[
              { step: 1, label: 'Core Scope' },
              { step: 2, label: 'Hazards & PPE' },
              { step: 3, label: 'Safety Specs' },
              { step: 4, label: 'Verification' },
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStep(s.step)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentStep === s.step
                    ? 'bg-white text-slate-900 shadow-xs font-bold border border-slate-200/80'
                    : currentStep > s.step
                    ? 'text-emerald-700 hover:bg-emerald-50'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums ${
                  currentStep === s.step
                    ? 'bg-amber-400 text-slate-950'
                    : currentStep > s.step
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {currentStep > s.step ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : s.step}
                </span>
                <span className="hidden sm:inline text-[11px]">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-300 text-red-800 text-xs font-semibold flex items-center gap-2 shadow-sm animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      {/* 2-Column Split: Left = Form Wizard (68%), Right = Sticky Live Safety Permit Document (32%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ==================================================================== */}
        {/* LEFT COLUMN: ACTIVE STEP FORM */}
        {/* ==================================================================== */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
          {/* STEP 1: CORE PERMIT DETAILS */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Safety Type Card Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  1. Select Industrial Safety Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {permitTypes.map((pt) => {
                    const Icon = pt.icon;
                    const isSelected = type === pt.id;
                    return (
                      <div
                        key={pt.id}
                        onClick={() => setType(pt.id)}
                        role="button"
                        tabIndex={0}
                        className={`cursor-pointer p-4 rounded-2xl border-2 transition-all select-none relative group ${
                          isSelected
                            ? pt.bgSelected + ' shadow-md scale-[1.01]'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className={`p-2 rounded-xl ${
                            isSelected ? pt.badgeColor : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-current animate-ping" />
                          )}
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 leading-tight">
                          {pt.label}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-normal leading-snug mt-1">
                          {pt.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Title & Contractor */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Permit Title / Work Heading <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Tack welding reinforcement brackets onto High Pressure Steam Rack"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm font-semibold text-slate-900 placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Assigned Contractor / Crew
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Delta Industrial Services"
                    value={contractorName}
                    onChange={(e) => setContractorName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm text-slate-800"
                  />
                </div>
              </div>

              {/* Work Scope Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Detailed Work Scope & Engineering Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail tools involved (e.g. angle grinders, torch cutting, hydraulic presses), specific pipe racks, welding passes, insulation stripping..."
                  value={workDescription}
                  onChange={(e) => setWorkDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm text-slate-800 placeholder-slate-400"
                />
              </div>

              {/* Cascading Plant -> Area -> Equipment Hierarchy */}
              <div ref={hierarchyRef} className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <span>Physical Plant Location Hierarchy</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Cascading 3-Tier Asset Resolution
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 relative">
                  {/* 1. Plant Facility Custom Dropdown */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>1. Plant Facility</span>
                      <span className="text-[10px] font-mono text-slate-400">L1 Plant</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(openDropdown === 'plant' ? null : 'plant')}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border bg-white text-left transition-all shadow-2xs cursor-pointer ${
                        openDropdown === 'plant'
                          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                          : 'border-slate-200/90 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Factory className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate" title={selectedPlant?.name}>
                            {selectedPlant?.name || 'Select Plant Facility'}
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium truncate">
                            {selectedPlant?.code ? `Facility Code: ${selectedPlant.code}` : 'Industrial Facility'}
                          </div>
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${openDropdown === 'plant' ? 'rotate-180 text-blue-600' : ''}`} />
                    </button>

                    {openDropdown === 'plant' && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-100 max-h-64 overflow-y-auto">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Select Plant Facility ({plants.length})
                        </div>
                        {plants.map((p) => {
                          const isSelected = p.id === plantId;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setPlantId(p.id);
                                setOpenDropdown(null);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200/60'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <Factory className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                                <div className="min-w-0">
                                  <div className="truncate font-semibold text-slate-900">{p.name}</div>
                                  <div className="text-[10px] text-slate-400 font-mono font-normal">
                                    {p.code || 'PLANT'} {p.location ? `• ${p.location}` : ''}
                                  </div>
                                </div>
                              </div>
                              {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 2. Plant Area Custom Dropdown */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>2. Plant Area</span>
                      <span className="text-[10px] font-mono text-slate-400">L2 Area</span>
                    </label>
                    <button
                      type="button"
                      disabled={filteredAreas.length === 0}
                      onClick={() => setOpenDropdown(openDropdown === 'area' ? null : 'area')}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border bg-white text-left transition-all shadow-2xs cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed ${
                        openDropdown === 'area'
                          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                          : 'border-slate-200/90 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <MapPin className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate" title={selectedArea?.name}>
                            {selectedArea?.name || 'Select Plant Area'}
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium truncate">
                            {filteredAreas.length} zone{filteredAreas.length === 1 ? '' : 's'} available
                          </div>
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${openDropdown === 'area' ? 'rotate-180 text-blue-600' : ''}`} />
                    </button>

                    {openDropdown === 'area' && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-100 max-h-64 overflow-y-auto">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Select Plant Area ({filteredAreas.length})
                        </div>
                        {filteredAreas.map((a) => {
                          const isSelected = a.id === areaId;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => {
                                setAreaId(a.id);
                                setOpenDropdown(null);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200/60'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                                <div className="min-w-0">
                                  <div className="truncate font-semibold text-slate-900">{a.name}</div>
                                  <div className="text-[10px] text-slate-400 font-normal">
                                    {a.code ? `Code: ${a.code}` : ''} {a.type ? `• ${a.type}` : ''}
                                  </div>
                                </div>
                              </div>
                              {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 3. Target Equipment Custom Dropdown */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>3. Target Equipment</span>
                      <span className="text-[10px] font-mono text-slate-400">L3 Machine</span>
                    </label>
                    <button
                      type="button"
                      disabled={filteredEquipment.length === 0}
                      onClick={() => setOpenDropdown(openDropdown === 'equipment' ? null : 'equipment')}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border bg-white text-left transition-all shadow-2xs cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed ${
                        openDropdown === 'equipment'
                          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                          : 'border-slate-200/90 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                          <Wrench className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate" title={selectedEquip?.name}>
                            {selectedEquip?.name || 'Select Target Equipment'}
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium truncate flex items-center gap-1.5 mt-0.5">
                            <span className="font-mono font-bold text-slate-600">{selectedEquip?.tag || (selectedEquip as any)?.tagNumber || 'EQ-CORE'}</span>
                            {selectedEquip?.criticality && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                                {selectedEquip.criticality}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${openDropdown === 'equipment' ? 'rotate-180 text-blue-600' : ''}`} />
                    </button>

                    {openDropdown === 'equipment' && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-100 max-h-64 overflow-y-auto">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Select Target Equipment ({filteredEquipment.length})
                        </div>
                        {filteredEquipment.map((eq) => {
                          const isSelected = eq.id === equipmentId;
                          const tag = eq.tag || (eq as any).tagNumber || 'EQ-CORE';
                          return (
                            <button
                              key={eq.id}
                              type="button"
                              onClick={() => {
                                setEquipmentId(eq.id);
                                setOpenDropdown(null);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200/60'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <Wrench className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-purple-600' : 'text-slate-400'}`} />
                                <div className="min-w-0">
                                  <div className="truncate font-semibold text-slate-900">{eq.name}</div>
                                  <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
                                    <span className="font-semibold text-slate-600">{tag}</span>
                                    {eq.criticality && (
                                      <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-slate-100 text-slate-600">
                                        {eq.criticality}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Planned Work Validity Window */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
                {/* Header with Title and Live Duration Pill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                    </div>
                    <span>Planned Work Validity Window</span>
                  </div>

                  {/* Live duration calculation pill */}
                  {validityDetails && (
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border ${validityDetails.statusColor}`}>
                      <span className={`w-2 h-2 rounded-full shrink-0 ${validityDetails.statusDot}`} />
                      <span>{validityDetails.statusLabel}</span>
                    </div>
                  )}
                </div>

                {/* Quick Shift Presets Bar */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5 text-slate-400" />
                    <span>Quick Shift Presets:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => applyShiftPreset(4)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200/80 transition-colors cursor-pointer"
                    title="Set end time to +4 hours after start time"
                  >
                    +4h Half Shift
                  </button>
                  <button
                    type="button"
                    onClick={() => applyShiftPreset(8)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200/80 transition-colors cursor-pointer"
                    title="Set end time to +8 hours (standard OSHA work shift)"
                  >
                    +8h Standard Shift
                  </button>
                  <button
                    type="button"
                    onClick={() => applyShiftPreset(12)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200/80 transition-colors cursor-pointer"
                    title="Set end time to +12 hours turnaround"
                  >
                    +12h Turnaround
                  </button>
                  <button
                    type="button"
                    onClick={setNowPlusFour}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors cursor-pointer ml-auto"
                    title="Reset start to now, end to +4h"
                  >
                    ⚡ Reset to Now (+4h)
                  </button>
                </div>

                {/* Date Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Start Date Card */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-colors focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>Planned Start Time</span>
                      </label>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Start Shift</span>
                    </div>
                    <input
                      type="datetime-local"
                      value={plannedStartTime}
                      onChange={(e) => setPlannedStartTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold tabular-nums text-slate-900 focus:outline-none cursor-pointer"
                    />
                    <div className="text-[11px] text-slate-500 font-medium mt-1.5 flex items-center gap-1 truncate">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{formatHumanDate(plannedStartTime) || 'Choose start date & time'}</span>
                    </div>
                  </div>

                  {/* End Date Card */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-colors focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Planned End Time</span>
                      </label>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Permit Expiry</span>
                    </div>
                    <input
                      type="datetime-local"
                      value={plannedEndTime}
                      onChange={(e) => setPlannedEndTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold tabular-nums text-slate-900 focus:outline-none cursor-pointer"
                    />
                    <div className="text-[11px] text-slate-500 font-medium mt-1.5 flex items-center gap-1 truncate">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{formatHumanDate(plannedEndTime) || 'Choose expiry date & time'}</span>
                    </div>
                  </div>
                </div>

                {/* Active Validity Timeline Summary */}
                {validityDetails && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs text-slate-600 gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700">Operational Window:</span>
                      <span className="font-medium text-slate-900">{formatHumanDate(plannedStartTime)}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-medium text-slate-900">{formatHumanDate(plannedEndTime)}</span>
                    </div>
                    <div className="font-bold text-slate-900 tabular-nums">
                      Total Shift Duration: <span className="text-blue-600">{validityDetails.hours} hrs</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: HAZARDS & PPE CHIPS */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Identified Hazards */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    1. Work Site Hazards Assessment
                  </label>
                  <span className="text-[11px] text-slate-500 font-semibold">
                    {hazards.length} hazards selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {[
                    'Open Flame / Sparks',
                    'Flammable Vapour / Gas',
                    'Combustible Dust',
                    'Toxic Atmosphere / Fumes',
                    'Oxygen Deficiency (<19.5%)',
                    'High Heat / Steam Burn',
                    'Electric Shock (415V/11kV)',
                    'Fall from Height (>2m)',
                    'Mechanical Pinch Points',
                    'Corrosive Chemical Splash',
                    'High Pressure Hydraulics',
                    'Falling Objects Overhead',
                  ].map((hazard) => {
                    const isChecked = hazards.includes(hazard);
                    return (
                      <button
                        key={hazard}
                        type="button"
                        onClick={() => toggleHazard(hazard)}
                        className={`text-left flex items-center justify-between p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                          isChecked
                            ? 'bg-amber-500/10 border-amber-500 text-amber-950 shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span>{hazard}</span>
                        {isChecked ? (
                          <Check className="w-4 h-4 text-amber-600 stroke-[3]" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mandatory PPE */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    2. Mandatory PPE Enforcement
                  </label>
                  <span className="text-[11px] text-slate-500 font-semibold">
                    {ppe.length} PPE items required
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {[
                    'Welding Helmet / Face Shield',
                    'Leather Welding Gloves',
                    'Safety Goggles with Side Shields',
                    'Full Body Harness with Double Lanyard',
                    '1000V Certified Insulated Gloves',
                    'Continuous Multi-Gas Detector',
                    'Flame Retardant Coverall',
                    'Steel-Toe Safety Boots',
                    'Ear Plugs / Noise Muffs',
                    'Chemical Splash Apron & Face Visor',
                    'Self-Contained Breathing Apparatus',
                    'Hard Hat with Chin Strap',
                  ].map((item) => {
                    const isChecked = ppe.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => togglePpe(item)}
                        className={`text-left flex items-center justify-between p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                          isChecked
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-950 shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span>{item}</span>
                        {isChecked ? (
                          <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pre-Operational Precautions */}
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/90 space-y-3">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  3. Standard Safety Precautions Checklist
                </label>
                <div className="space-y-2">
                  {precautions.map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => togglePrecaution(idx)}
                      role="button"
                      tabIndex={0}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 cursor-pointer select-none hover:bg-amber-50/50 transition-colors"
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center ${
                        p.checked ? 'bg-amber-500 text-slate-950' : 'border border-slate-300'
                      }`}>
                        {p.checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span>{p.item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: TYPE-SPECIFIC SAFETY SPECS */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <TypeSpecificFields
                type={type}
                data={typeData}
                onChange={(field, val) => setTypeData((prev) => ({ ...prev, [field]: val }))}
              />
            </div>
          )}

          {/* STEP 4: REVIEW & VERIFICATION */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Conflict Radar */}
              {conflicts.length > 0 ? (
                <ConflictBanner conflicts={conflicts} />
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-3 shadow-2xs">
                  <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-sm">Safe for Execution: Zero Conflicts Detected</h5>
                    <p className="text-[11px] text-emerald-800 font-normal mt-0.5">
                      The safety algorithm checked area schedules and confirmed zero hazardous permit collisions.
                    </p>
                  </div>
                </div>
              )}

              {/* Detailed Summary Table */}
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/90 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Permit Verification Record
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-500">
                    Target Area: {selectedAreaName}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Permit Type</span>
                    <span className="font-bold text-slate-900">{currentTypeMeta.label}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Assigned Contractor</span>
                    <span className="font-bold text-slate-900">{contractorName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Requester</span>
                    <span className="font-bold text-slate-900">{currentUser?.name || 'Murugan Technician'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Target Equipment</span>
                    <span className="font-bold text-slate-900">{selectedEquip?.name || 'Equipment'}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 text-xs">
                  <span className="text-slate-400 block font-medium mb-1">Permit Scope</span>
                  <p className="font-extrabold text-slate-900 text-sm">{title}</p>
                  <p className="text-slate-600 mt-1 text-xs">{workDescription}</p>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Footer Step Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-200">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition-all hover:scale-[1.02]"
                >
                  <span>Continue to Step {currentStep + 1}</span>
                  <ChevronRight className="w-4 h-4 stroke-[3]" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Draft</span>
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit(false)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                  >
                    <Send className="w-4 h-4 stroke-[2.5]" />
                    <span>{submitting ? 'Submitting...' : 'Submit for Approvals'}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* RIGHT COLUMN: STICKY LIVE SAFETY PERMIT DOCUMENT PREVIEW (32%) */}
        {/* ==================================================================== */}
        <div className="lg:col-span-4 sticky top-24 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-lg space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  Live Document Preview
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                PTW-2026-DRAFT
              </span>
            </div>

            {/* Type & Completeness Indicator */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${currentTypeMeta.badgeColor}`}>
                    <CurrentTypeIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-extrabold text-xs text-slate-900">
                    {currentTypeMeta.label}
                  </span>
                </div>
                <span className="text-[11px] font-black text-slate-700">
                  {completeness}% Ready
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>

            {/* Live Title & Description */}
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-400">Permit Scope</div>
              <div className="font-extrabold text-slate-900 text-sm line-clamp-2">
                {title.trim() || 'Untitled Safety Permit'}
              </div>
              <p className="text-slate-500 text-xs line-clamp-2">
                {workDescription.trim() || 'No detailed work description entered yet...'}
              </p>
            </div>

            {/* Hierarchy Snapshot */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="text-[10px] uppercase font-bold text-slate-400">Plant Target</div>
              <div className="font-bold text-slate-800">
                {selectedPlantName}
              </div>
              <div className="text-[11px] text-slate-600 flex items-center gap-1 font-medium">
                <span>Area:</span>
                <span className="font-bold text-slate-900">{selectedAreaName}</span>
              </div>
              {selectedEquip && (
                <div className="text-[11px] text-slate-600 flex items-center gap-1">
                  <span>Eq:</span>
                  <span className="font-bold text-slate-900">{selectedEquip.name}</span>
                  <span className="font-mono text-[10px] px-1 bg-white rounded border border-slate-200">
                    {selectedEquip.tag}
                  </span>
                </div>
              )}
            </div>

            {/* Active Hazards & PPE Badges */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-500">Hazards Identified:</span>
                <span className="font-bold text-slate-900">{hazards.length}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-500">PPE Required:</span>
                <span className="font-bold text-slate-900">{ppe.length} items</span>
              </div>
            </div>

            {/* Live Conflict Radar */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  Area Conflict Status
                </span>
                {checkingConflicts ? (
                  <span className="text-[10px] text-slate-400 animate-pulse">Checking...</span>
                ) : conflicts.length > 0 ? (
                  <span className="text-[10px] font-black text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    {conflicts.length} Overlap Alert
                  </span>
                ) : (
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Clear
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                {conflicts.length > 0
                  ? 'Concurrent hazardous permits found in this plant area.'
                  : 'Automated conflict engine reports no overlapping hazardous permits.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  FileText,
  Building2,
  Radio,
  ClipboardCheck,
  BarChart3,
  Settings,
  ChevronDown,
  Check,
  UserCog,
  Plus,
  Zap,
  Users
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { currentUser, allUsers, switchUser } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close persona dropdown on outside click or escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setDropdownOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'REQUESTER': return { label: 'Technician', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
      case 'AREA_OWNER': return { label: 'Area Owner', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
      case 'SAFETY_OFFICER': return { label: 'Safety Officer', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' };
      case 'ADMIN': return { label: 'Plant Admin', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };
      default: return { label: role, color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' };
    }
  };

  const navItems = [
    {
      name: 'Permits Register',
      href: '/',
      icon: FileText,
      active: pathname === '/' || pathname.startsWith('/permits'),
    },
    {
      name: 'Plant & Assets',
      href: '/assets',
      icon: Building2,
      active: pathname === '/assets',
    },
    {
      name: 'Hazard Conflict Radar',
      href: '/radar',
      icon: Radio,
      active: pathname === '/radar',
    },
    {
      name: 'Compliance Audit Log',
      href: '/audit-logs',
      icon: ClipboardCheck,
      active: pathname === '/audit-logs',
    },
    {
      name: 'Safety Reports & Analytics',
      href: '/reports',
      icon: BarChart3,
      active: pathname === '/reports',
    },
    {
      name: 'System Settings',
      href: '/settings',
      icon: Settings,
      active: pathname === '/settings',
    },
  ];

  const currentBadge = currentUser ? getRoleBadge(currentUser.role) : { label: 'Plant Admin', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };

  return (
    <aside className="w-64 bg-[#070d1e] text-slate-300 flex flex-col justify-between shrink-0 h-screen select-none z-40 border-r border-slate-800/80 relative overflow-hidden">
      {/* Top Header & Navigation */}
      <div className="p-4 space-y-3.5 flex-1 overflow-y-auto relative z-10">
        {/* Brand Header: Yellow Hardhat Shield + OPMAINT CMMS */}
        <Link href="/" className="flex items-center gap-3 px-1 py-1 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0 transition-transform group-hover:scale-105">
            <ShieldCheck className="w-5 h-5 stroke-[2.4]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white group-hover:text-amber-400 transition-colors">
                OPMAINT
              </span>
              <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-slate-800 text-amber-400 border border-amber-500/30 tracking-wide">
                CMMS
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">Permit to Work Module</p>
          </div>
        </Link>

        {/* Live Radar Status Pill matching image 1 */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#0d162d] border border-emerald-900/50 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-xs font-bold text-slate-200">Safety Radar Active</span>
          </div>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 tracking-wide">
            0 Conflicts
          </span>
        </div>

        {/* Quick Action Button: Vibrant Amber + Issue Safety Permit matching image 1 */}
        <div className="pt-0.5">
          <Link
            href="/permits/new"
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Issue Safety Permit</span>
          </Link>
        </div>

        {/* Section Label */}
        <div className="pt-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
            SAFETY OPERATIONS
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isPermitRegister = item.name === 'Permits Register';

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all group ${item.active
                  ? 'bg-[#121c38] text-white border border-blue-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${item.active
                  ? (isPermitRegister ? 'text-amber-400' : 'text-blue-400')
                  : 'text-slate-400 group-hover:text-white'
                  }`} />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Persona Switcher & Logout matching image 1 & 4 */}
      <div className="p-3 border-t border-slate-800/80 bg-[#060b19] relative z-20 space-y-2" ref={dropdownRef}>
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all text-left group cursor-pointer"
            title="Click to switch between 4 statutory roles for approvals testing"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-slate-700">
                {currentUser?.name.charAt(0) || 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">
                  {currentUser?.name || 'Anand Admin'}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${currentBadge.color}`}>
                    {currentBadge.label}
                  </span>
                </div>
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${dropdownOpen ? 'rotate-180 text-white' : ''
              }`} />
          </button>

          {/* Floating Persona Popover */}
          {dropdownOpen && (
            <div className="absolute left-0 bottom-full mb-2 w-72 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 text-slate-200 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2.5 py-2 border-b border-slate-800 mb-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  <UserCog className="w-3.5 h-3.5 text-amber-400" />
                  <span>Switch Plant Persona</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  Select a persona to test Area Owner sign-offs, Safety Officer approvals, or Tech requests.
                </p>
              </div>

              <div className="space-y-1 max-h-60 overflow-y-auto">
                {allUsers.map((user) => {
                  const isSelected = currentUser?.id === user.id;
                  const badge = getRoleBadge(user.role);

                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => {
                        switchUser(user.id);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2 rounded-xl flex items-center justify-between transition-all border cursor-pointer ${isSelected
                        ? 'bg-blue-950/70 border-blue-800 text-white font-medium shadow-xs'
                        : 'border-transparent hover:bg-slate-800/60 text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-200 truncate flex items-center gap-1.5">
                          <span>{user.name}</span>
                          {isSelected && <span className="text-[10px] text-blue-400">(Active)</span>}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-[9px] font-semibold px-1 py-0.2 rounded border ${badge.color}`}>
                            {badge.label}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate">{user.department}</span>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-blue-400 shrink-0 ml-1.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

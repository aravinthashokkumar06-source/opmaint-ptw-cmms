'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bell, 
  Sun, 
  Moon, 
  MapPin, 
  ChevronDown, 
  Check, 
  Globe2, 
  Factory, 
  Clock,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Zap,
  ExternalLink,
  CheckCheck
} from 'lucide-react';
import { usePlant } from '@/frontend/context/PlantContext';

interface TopHeaderProps {
  onRefresh?: () => void;
  refreshing?: boolean;
  pageTitle?: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ pageTitle = 'Permit Register' }) => {
  const { selectedPlantId, selectedPlant, plants, setPlantId } = usePlant();
  const [isOpen, setIsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isAllRead, setIsAllRead] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Check read status on mount
  useEffect(() => {
    try {
      const wasRead = sessionStorage.getItem('opmaint_notifications_read') === 'true';
      if (wasRead) {
        setIsAllRead(true);
        setUnreadCount(0);
      }
    } catch {}
  }, []);

  // Close dropdowns on outside click or escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setIsOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Check theme on mount and restore preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    }
  }, []);

  // Theme toggle with real HTML class toggle & localStorage persistence
  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
      return next;
    });
  };

  interface SafetyAlert {
    id: string;
    permitId: string;
    permitNumber: string;
    title: string;
    description: string;
    time: string;
    icon: any;
    iconColor: string;
  }

  const [alerts, setAlerts] = useState<SafetyAlert[]>([]);

  // Fetch real alerts dynamically from database
  useEffect(() => {
    async function loadAlerts() {
      try {
        const res = await fetch('/api/permits');
        const data = await res.json();
        if (data.permits && Array.isArray(data.permits)) {
          const generatedAlerts: SafetyAlert[] = [];
          data.permits.forEach((p: any) => {
            if (p.status === 'EXPIRED') {
              generatedAlerts.push({
                id: `exp-${p.id}`,
                permitId: p.id,
                permitNumber: p.permitNumber,
                title: `Permit Expired — ${p.equipment?.name || p.title || 'Asset'}`,
                description: `${p.title || p.workDescription || 'Work window expired'}. Lockout check required.`,
                time: 'Expired',
                icon: AlertTriangle,
                iconColor: 'text-rose-600 bg-rose-50',
              });
            } else if (p.status === 'ACTIVE') {
              generatedAlerts.push({
                id: `act-${p.id}`,
                permitId: p.id,
                permitNumber: p.permitNumber,
                title: `Active Work in ${p.area?.name || 'Plant'}`,
                description: `${p.title || p.workDescription || 'Active maintenance authorization on site'}.`,
                time: 'Active Now',
                icon: p.type === 'HOT_WORK' ? Flame : p.type === 'ELECTRICAL_WORK' ? Zap : ShieldCheck,
                iconColor: p.type === 'HOT_WORK' ? 'text-rose-600 bg-rose-50' : 'text-blue-600 bg-blue-50',
              });
            } else if (p.status === 'PENDING_APPROVAL') {
              generatedAlerts.push({
                id: `pend-${p.id}`,
                permitId: p.id,
                permitNumber: p.permitNumber,
                title: `Pending Sign-Off — ${p.permitNumber}`,
                description: `Awaiting authorization for ${p.equipment?.name || 'machinery'}.`,
                time: 'Pending',
                icon: ShieldCheck,
                iconColor: 'text-amber-600 bg-amber-50',
              });
            }
          });
          const wasRead = typeof window !== 'undefined' && sessionStorage.getItem('opmaint_notifications_read') === 'true';
          const finalAlerts = generatedAlerts.slice(0, 5);
          setAlerts(finalAlerts);
          if (wasRead) {
            setIsAllRead(true);
            setUnreadCount(0);
          } else {
            setUnreadCount(finalAlerts.length);
          }
        }
      } catch (err) {
        console.error('Failed to load safety alerts from DB', err);
      }
    }
    loadAlerts();
  }, []);

  const handleMarkAllRead = () => {
    setIsAllRead(true);
    setUnreadCount(0);
    try {
      sessionStorage.setItem('opmaint_notifications_read', 'true');
    } catch {}
  };

  const notifications = isAllRead ? [] : alerts;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs select-none max-w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 min-w-0">
        {/* Left: Page Title + Subtle Divider + Facility Pill */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Page Title */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-900 font-bold text-sm sm:text-base tracking-tight">{pageTitle}</span>
          </div>

          {/* Vertical Separator Divider */}
          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block shrink-0" />

          {/* Facility Selector Pill */}
          <div className="relative hidden sm:block min-w-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsOpen(prev => !prev)}
              aria-expanded={isOpen}
              title="Click to switch plant facility context"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200 transition-all cursor-pointer shadow-2xs"
            >
              {selectedPlantId === 'ALL' ? (
                <Globe2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              ) : (
                <Factory className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              )}

              <span className="truncate max-w-[200px] md:max-w-[280px]">
                {selectedPlant ? selectedPlant.name : 'All Facilities (Global View)'}
              </span>

              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-slate-800' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
              <div className="absolute left-0 mt-1.5 w-80 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Industrial Facility
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">2 Active Plants</span>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPlantId('ALL');
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between transition-colors cursor-pointer ${
                      selectedPlantId === 'ALL'
                        ? 'bg-blue-50/70 text-blue-950 font-semibold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Globe2 className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-bold text-slate-900">All Facilities (Global View)</span>
                    </div>
                    {selectedPlantId === 'ALL' && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  {plants.map((plant) => {
                    const isSelected = selectedPlantId === plant.id;
                    return (
                      <button
                        key={plant.id}
                        type="button"
                        onClick={() => {
                          setPlantId(plant.id);
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/70 text-blue-950 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Factory className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-500'}`} />
                          <div className="truncate">
                            <div className="text-xs font-bold text-slate-900 truncate">{plant.name}</div>
                            <div className="text-[10px] text-slate-400">{plant.code}</div>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0 ml-1.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Notification Bell with Badge (Interactive Popover) + Theme Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Notification Bell with Badge 3 (Clickable Popover) */}
          <div className="relative" ref={notifRef}>
            <button 
              type="button"
              onClick={() => setNotificationsOpen(prev => !prev)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer flex items-center justify-center relative"
              title={`${unreadCount} Statutory Safety Notifications`}
            >
              <Bell className="w-5 h-5 text-slate-700" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-xs pointer-events-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Popover Dropdown */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">Safety Notifications</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      unreadCount > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {unreadCount} New
                    </span>
                  </div>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>All Read</span>
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                      <div className="font-bold text-slate-900">All Clear — Zero Unread Alerts</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">All statutory safety notifications have been read and acknowledged.</div>
                    </div>
                  ) : (
                    notifications.map((n) => {
                      const Icon = n.icon;
                      return (
                        <Link
                          key={n.id}
                          href={`/permits/${n.permitId}`}
                          onClick={() => setNotificationsOpen(false)}
                          className="p-3.5 flex items-start gap-3 hover:bg-slate-50 transition-colors block group cursor-pointer"
                        >
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${n.iconColor}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[11px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {n.permitNumber}
                              </span>
                              <span className="text-[10px] text-slate-400">{n.time}</span>
                            </div>
                            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
                              {n.title}
                            </div>
                            <div className="text-[11px] text-slate-500 leading-snug line-clamp-2 mt-0.5">
                              {n.description}
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>

                <div className="px-3 pt-2 pb-1 border-t border-slate-100 text-center">
                  <Link
                    href="/audit-logs"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors inline-flex items-center gap-1"
                  >
                    <span>View Statutory Audit Trail</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Sun / Moon Light-Dark Mode Toggle Pill matching reference image */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center p-1 rounded-full bg-slate-100 hover:bg-slate-200/70 border border-slate-200 transition-all cursor-pointer shadow-2xs"
            title="Toggle Theme Mode"
          >
            <div className={`p-1 rounded-full transition-all ${!isDarkMode ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-400'}`}>
              <Sun className="w-3.5 h-3.5" />
            </div>
            <div className={`p-1 rounded-full transition-all ${isDarkMode ? 'bg-[#0a1128] text-white shadow-xs' : 'text-slate-400'}`}>
              <Moon className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};

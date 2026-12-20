import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ProjectLogo } from '../components/ProjectLogo';
import api from '../services/api';
import {
  ShieldAlert, Activity, Cpu, Users, Bell, FileText, Database,
  Sliders, BarChart2, HelpCircle, Terminal, LogOut, CheckCircle2,
  Server, Shield, AlertTriangle, ChevronLeft, ChevronRight
} from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeModelLabel, setActiveModelLabel] = useState('Loading...');

  useEffect(() => {
    api.get('/analytics/overview')
      .then((res) => {
        const name = res.data?.active_model_name || 'N/A';
        const acc = typeof res.data?.model_detection_accuracy === 'number'
          ? `${(res.data.model_detection_accuracy * 100).toFixed(2)}%`
          : '';
        setActiveModelLabel(acc ? `${name} (${acc})` : name);
      })
      .catch(() => setActiveModelLabel('Unavailable'));
  }, []);

  const navItems = [
    { label: 'SOC Overview', path: '/', icon: Activity },
    { label: 'Live Threat Monitoring', path: '/live-threats', icon: ShieldAlert },
    { label: 'Network Intrusion Detection', path: '/detection', icon: Cpu },
    { label: 'User Behaviour Analytics', path: '/uba', icon: Users },
    { label: 'Alerts & Notifications', path: '/alerts', icon: Bell },
    { label: 'Incident Management', path: '/incidents', icon: AlertTriangle },
    { label: 'Dataset Management', path: '/datasets', icon: Database },
    { label: 'ML Model Training', path: '/training', icon: Sliders },
    { label: 'Model Comparison', path: '/comparison', icon: BarChart2 },
    { label: 'Explainable AI (XAI)', path: '/xai', icon: HelpCircle },
    { label: 'Live Attack Simulation', path: '/simulation', icon: Terminal },
    { label: 'User Management & RBAC', path: '/users', icon: Shield, adminOnly: true },
    { label: 'Audit Logs', path: '/audit', icon: Server, adminOnly: true },
    { label: 'Research Reports & Analytics', path: '/reports', icon: FileText },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
          {isSidebarOpen ? (
            <ProjectLogo size={34} subtitle="SSIT M.Tech SOC" compact />
          ) : (
            <div className="mx-auto">
              <ProjectLogo size={34} showText={false} />
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {navItems
            .filter((item) => !item.adminOnly || isAdmin)
            .map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {isSidebarOpen && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
        </nav>

        <div className="p-3 border-t border-slate-200 bg-slate-50/70">
          <button
            onClick={() => setIsSidebarOpen((v) => !v)}
            className="w-full flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 py-1 mb-2 rounded hover:bg-slate-200/60 transition"
            title="Toggle sidebar"
          >
            {isSidebarOpen ? <><ChevronLeft className="w-3.5 h-3.5" /> Collapse</> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          <div className="flex items-center space-x-2.5 px-2 py-2 rounded-lg bg-white border border-slate-200 mb-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs flex-shrink-0">
              {user?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-slate-900 truncate">{user?.full_name}</p>
                <p className="text-[10px] text-blue-700 font-mono truncate">{user?.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 bg-white transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Status Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 flex-shrink-0">
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center space-x-1.5 text-emerald-700 font-mono text-[11px] font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>LIVE SOC OPERATIONAL</span>
            </span>
            <span className="hidden md:inline text-slate-300">|</span>
            <span className="hidden md:inline bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 font-mono text-[11px]">
              ACTIVE MODEL: <span className="font-semibold text-slate-900">{activeModelLabel}</span>
            </span>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <span className="hidden sm:inline text-[11px] text-slate-500 font-medium">
              CampusShield AI &middot; Light Mode
            </span>
          </div>
        </header>

        {/* Scrollable Page Canvas */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

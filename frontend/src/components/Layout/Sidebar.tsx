import React from 'react';
import { 
  BarChart3, 
  Database, 
  Users, 
  TrendingDown, 
  Activity, 
  Layers, 
  Cpu, 
  ShieldAlert, 
  PieChart, 
  Award, 
  FileText, 
  History, 
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  CheckCircle2
} from 'lucide-react';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const navItems = [
  { id: 'overview', label: 'Overview Dashboard', icon: BarChart3, badge: null },
  { id: 'dataset', label: 'Dataset Management', icon: Database, badge: null },
  { id: 'customers', label: 'Customer Analytics', icon: Users, badge: null },
  { id: 'churn', label: 'Churn Analysis', icon: TrendingDown, badge: 'Crucial' },
  { id: 'engagement', label: 'Engagement Analytics', icon: Activity, badge: null },
  { id: 'segmentation', label: 'Customer Segmentation', icon: Layers, badge: null },
  { id: 'prediction', label: 'Churn Prediction (ML)', icon: Cpu, badge: 'AI' },
  { id: 'retention', label: 'Retention Strategies', icon: ShieldAlert, badge: 'Smart' },
  { id: 'visuals', label: 'Visual Analytics', icon: PieChart, badge: '25 Charts' },
  { id: 'models', label: 'Model Performance', icon: Award, badge: null },
  { id: 'reports', label: 'Reports & Export', icon: FileText, badge: null },
  { id: 'history', label: 'Activity History', icon: History, badge: null },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, badge: null },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  setActivePage,
  collapsed,
  setCollapsed
}) => {
  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 transition-all duration-300 flex flex-col border-r ${
        collapsed ? 'w-20' : 'w-64'
      } bg-white/70 dark:bg-[#0B0F19]/80 backdrop-blur-xl border-slate-200/80 dark:border-white/10 shadow-xl`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80 dark:border-white/10">
        <button
          onClick={() => setActivePage('landing')}
          className="flex items-center gap-3 overflow-hidden text-left focus:outline-none group"
        >
          <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary via-secondary to-accent flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0 group-hover:scale-105 transition-transform duration-200 ring-2 ring-indigo-500/30">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          {!collapsed && (
            <div className="transition-opacity duration-200">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  ChurnIQ
                </span>
                <span className="px-1.5 py-0.2 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-[9px] font-bold text-indigo-400">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                Retention Platform
              </p>
            </div>
          )}
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent dark:hover:border-white/10 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={collapsed ? item.label : undefined}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r bg-cyan-400" />
              )}
              
              <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary dark:group-hover:text-cyan-400'
              }`} />
              
              {!collapsed && (
                <div className="flex-1 flex items-center justify-between truncate text-left">
                  <span className={`truncate ${isActive ? 'font-semibold' : ''}`}>{item.label}</span>
                  {item.badge && (
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      isActive 
                        ? 'bg-white/20 text-white' 
                        : item.badge === 'AI'
                          ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/30'
                          : item.badge === 'Crucial'
                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                            : 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-cyan-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Pro Badge & Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-200/80 dark:border-white/10">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-cyan-500/5 to-transparent border border-indigo-500/20 flex items-center gap-3 shadow-sm">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shrink-0 shadow-md shadow-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-800 dark:text-white">ChurnIQ Pro</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[10px] text-slate-400 truncate">ROC-AUC: 85.4% (GBDT)</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

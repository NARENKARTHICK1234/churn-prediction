import React from 'react';
import { 
  Sun, 
  Moon, 
  Database, 
  Download, 
  Sparkles,
  ExternalLink,
  ChevronDown,
  Cpu
} from 'lucide-react';
import { DatasetItem } from '../../types';

interface NavbarProps {
  datasets: DatasetItem[];
  activeDatasetId: string;
  onSelectDataset: (id: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onExportReport: () => void;
  sidebarCollapsed: boolean;
  onOpenLanding: () => void;
  onQuickPredict?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  datasets,
  activeDatasetId,
  onSelectDataset,
  darkMode,
  setDarkMode,
  onExportReport,
  sidebarCollapsed,
  onOpenLanding,
  onQuickPredict
}) => {
  const currentDataset = datasets.find(d => d.id === activeDatasetId) || datasets[0];

  return (
    <header
      className={`fixed top-0 right-0 h-16 z-30 transition-all duration-300 border-b flex items-center justify-between px-6 bg-white/70 dark:bg-[#0B0F19]/75 backdrop-blur-xl border-slate-200/80 dark:border-white/10 ${
        sidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Left: Active Dataset Selector */}
      <div className="flex items-center gap-3">
        <div className="relative group">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-primary/40 transition-all cursor-pointer shadow-sm">
            <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400">
              <Database className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-slate-900 dark:text-white max-w-[200px] sm:max-w-xs truncate">
              {currentDataset?.name || 'Loading Dataset...'}
            </span>
            {currentDataset?.is_sample && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] tracking-wide">
                5K Sample
              </span>
            )}
            <ChevronDown className="w-3 h-3 text-slate-400 group-hover:rotate-180 transition-transform duration-200" />
          </div>

          {/* Dataset Dropdown */}
          <div className="absolute top-full left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900/95 shadow-2xl border border-slate-200 dark:border-white/10 py-2 hidden group-hover:block transition-all z-50 backdrop-blur-xl">
            <div className="px-4 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
              <span>Active Datasets</span>
              <span className="text-[10px] lowercase text-slate-500">{datasets.length} loaded</span>
            </div>
            <div className="max-h-60 overflow-y-auto p-1.5">
              {datasets.map(ds => (
                <button
                  key={ds.id}
                  onClick={() => onSelectDataset(ds.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                    ds.id === activeDatasetId 
                      ? 'text-white font-semibold bg-indigo-600/20 border border-indigo-500/40' 
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className="truncate">{ds.name}</span>
                  <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                    {ds.row_count ? `${ds.row_count.toLocaleString()} rows` : ''}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Quick AI Predict Button */}
        {onQuickPredict && (
          <button
            onClick={onQuickPredict}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/15 to-cyan-500/15 hover:from-indigo-500/25 hover:to-cyan-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold shadow-sm transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Predict</span>
          </button>
        )}

        {/* Landing Page Link */}
        <button
          onClick={onOpenLanding}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-accent hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Landing Page
        </button>

        {/* Quick Export Report Button */}
        <button
          onClick={onExportReport}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary-light hover:to-secondary-light text-white text-xs font-semibold shadow-md shadow-primary/25 transition-all hover:scale-[1.02]"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export Intelligence Report</span>
          <span className="sm:hidden">Export</span>
        </button>

        {/* Dark/Light Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent dark:hover:border-white/10 transition-all"
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </div>
    </header>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  CheckCircle2, 
  ShieldCheck, 
  Sliders, 
  Database,
  Moon,
  Sun
} from 'lucide-react';
import { api } from '../services/api';

interface SettingsProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export const Settings: React.FC<SettingsProps> = ({ darkMode, setDarkMode }) => {
  const [lowThresh, setLowThresh] = useState(30.0);
  const [highThresh, setHighThresh] = useState(70.0);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.getSettings();
      if (res.low_risk_threshold) setLowThresh(res.low_risk_threshold);
      if (res.high_risk_threshold) setHighThresh(res.high_risk_threshold);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    try {
      await api.updateSettings({
        low_risk_threshold: lowThresh,
        high_risk_threshold: highThresh,
        theme: darkMode ? 'dark' : 'light'
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-primary" />
          Platform Configuration & Risk Thresholds
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Tune churn risk categorization cutoffs, visual themes, and diagnostic preferences.
        </p>
      </div>

      {savedMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Settings saved successfully and applied to runtime models.</span>
        </div>
      )}

      {/* Threshold Config */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Predictive Risk Categorization Thresholds</h3>
          <p className="text-slate-400 mt-0.5">Customize the probability bands defining Low, Medium, and High risk accounts</p>
        </div>

        <div className="space-y-5">
          <div>
            <div className="flex justify-between mb-1 font-semibold text-slate-800 dark:text-white">
              <span>Low-Risk Maximum Cutoff (&lt; {lowThresh}%)</span>
              <span className="font-bold text-emerald-500">{lowThresh}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              value={lowThresh}
              onChange={(e) => setLowThresh(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <p className="text-[11px] text-slate-400 mt-1">Subscribers below this probability are marked as Low Risk / Healthy.</p>
          </div>

          <div>
            <div className="flex justify-between mb-1 font-semibold text-slate-800 dark:text-white">
              <span>High-Risk Minimum Threshold (&gt;= {highThresh}%)</span>
              <span className="font-bold text-rose-500">{highThresh}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={90}
              value={highThresh}
              onChange={(e) => setHighThresh(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <p className="text-[11px] text-slate-400 mt-1">Subscribers at or above this threshold trigger immediate critical retention workflows.</p>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="font-bold text-slate-800 dark:text-white">Appearance Mode</p>
            <p className="text-slate-400">Toggle between Dark Indigo and Professional Light Mode</p>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            <span>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        </div>

        <button
          onClick={handleSave}
          className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md transition-all"
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
};

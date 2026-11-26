import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'primary' | 'secondary' | 'accent' | 'retention' | 'churn' | 'warning' | 'default';
  tooltip?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subValue,
  icon: Icon,
  trend,
  trendUp,
  color = 'primary',
  tooltip
}) => {
  const colorStyles = {
    primary: 'from-indigo-500/20 to-transparent text-indigo-400 border-indigo-500/30 shadow-indigo-500/10',
    secondary: 'from-blue-500/20 to-transparent text-blue-400 border-blue-500/30 shadow-blue-500/10',
    accent: 'from-cyan-500/20 to-transparent text-cyan-400 border-cyan-500/30 shadow-cyan-500/10',
    retention: 'from-emerald-500/20 to-transparent text-emerald-400 border-emerald-500/30 shadow-emerald-500/10',
    churn: 'from-rose-500/20 to-transparent text-rose-400 border-rose-500/30 shadow-rose-500/10',
    warning: 'from-amber-500/20 to-transparent text-amber-400 border-amber-500/30 shadow-amber-500/10',
    default: 'from-slate-500/20 to-transparent text-slate-400 border-slate-500/30 shadow-slate-500/10'
  };

  const topBorderGlow = {
    primary: 'bg-indigo-500',
    secondary: 'bg-blue-500',
    accent: 'bg-cyan-400',
    retention: 'bg-emerald-400',
    churn: 'bg-rose-500',
    warning: 'bg-amber-400',
    default: 'bg-slate-500'
  };

  const iconBgStyles = {
    primary: 'bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/25 ring-2 ring-indigo-500/20',
    secondary: 'bg-gradient-to-tr from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25 ring-2 ring-blue-500/20',
    accent: 'bg-gradient-to-tr from-cyan-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/25 ring-2 ring-cyan-500/20',
    retention: 'bg-gradient-to-tr from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-500/20',
    churn: 'bg-gradient-to-tr from-rose-600 to-rose-500 text-white shadow-lg shadow-rose-500/25 ring-2 ring-rose-500/20',
    warning: 'bg-gradient-to-tr from-amber-600 to-amber-500 text-white shadow-lg shadow-amber-500/25 ring-2 ring-amber-500/20',
    default: 'bg-slate-700 text-white shadow-lg shadow-slate-700/25'
  };

  return (
    <div 
      className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-[#111827]/70 backdrop-blur-xl p-5 shadow-lg border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl"
      title={tooltip}
    >
      {/* Top illuminated subtle border line */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] ${topBorderGlow[color]} opacity-80`} />

      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h3>
            {subValue && (
              <span className="text-xs text-slate-400 font-medium">
                {subValue}
              </span>
            )}
          </div>
        </div>

        <div className={`p-3 rounded-2xl ${iconBgStyles[color]} transition-transform duration-300 group-hover:scale-110 shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {trend && (
        <div className="mt-3.5 flex items-center gap-1.5 text-xs font-semibold">
          <span className={`px-1.5 py-0.5 rounded-md ${trendUp ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-500 dark:text-rose-400'}`}>
            {trend}
          </span>
          <span className="text-slate-400 font-normal">vs target benchmark</span>
        </div>
      )}

      {/* Subtle interior glow in corner */}
      <div className={`absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-gradient-to-br ${colorStyles[color]} blur-2xl pointer-events-none opacity-40 group-hover:opacity-70 transition-opacity`} />
    </div>
  );
};

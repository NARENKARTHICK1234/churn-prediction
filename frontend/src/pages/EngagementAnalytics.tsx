import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  HelpCircle, 
  Layers, 
  TrendingUp, 
  Zap, 
  CheckCircle2, 
  Users,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  Legend, 
  Tooltip,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { EngagementAnalysisData } from '../types';

interface EngagementAnalyticsProps {
  datasetId: string;
}

export const EngagementAnalytics: React.FC<EngagementAnalyticsProps> = ({ datasetId }) => {
  const [data, setData] = useState<EngagementAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEngagementData();
  }, [datasetId]);

  const fetchEngagementData = async () => {
    setLoading(true);
    try {
      const res = await api.getEngagement(datasetId);
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-cyan-500" />
            Customer Engagement Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Multi-Metric SaaS Engagement Index (MSEI) ranging from 0 to 100 with transparent documented weights.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold text-xs border border-cyan-500/20">
          MSEI Scoring Engine v2.0
        </div>
      </div>

      {/* Engagement Tiers Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data?.tiers_summary?.map((tier) => (
          <div key={tier.tier} className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">{tier.tier}</span>
              <span 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: tier.color }}
              />
            </div>

            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {tier.count.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400">{tier.percentage}% of active subscribers</p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs flex justify-between">
              <span className="text-slate-400">Churn Rate:</span>
              <span className={`font-bold ${tier.churn_rate > 35 ? 'text-rose-500' : 'text-emerald-500'}`}>
                {tier.churn_rate}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Transparent Formula Documentation */}
      {data?.formula_documentation && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Transparent Engagement Scoring Methodology
              </h3>
              <p className="text-xs text-slate-400">
                Formula: Engagement_Score = \u2211 (Weight_i \u00d7 Normalized_Metric_i)
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
              Deterministic 0 - 100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {data.formula_documentation.weights.map((w, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                <span className="text-[10px] font-bold text-primary uppercase">Weight: {w.weight * 100}%</span>
                <p className="font-semibold text-slate-900 dark:text-white">{w.metric}</p>
                <p className="text-[10px] text-slate-400 font-mono truncate">{w.normalization}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Radar Comparison Chart: Active vs Churned Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Active vs. Churned Engagement Profile
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Direct comparison across login rate, session duration, usage hours, and feature breadth
          </p>

          <div className="h-72">
            {data?.radar_comparison?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data.radar_comparison}>
                  <PolarGrid stroke="#334155" opacity={0.4} />
                  <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={11} />
                  <PolarRadiusAxis stroke="#64748B" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Radar name="Active Subscribers" dataKey="Active" stroke="#10B981" fill="#10B981" fillOpacity={0.4} />
                  <Radar name="Churned Users" dataKey="Churned" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Scatter Plot: Engagement vs Inactivity */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Engagement vs. Inactivity Scatter Matrix
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Subscriber distribution: Engagement Score (X) vs Days Since Last Activity (Y)
          </p>

          <div className="h-72">
            {data?.scatter_sample?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis type="number" dataKey="engagement_score" name="Engagement" stroke="#94A3B8" fontSize={11} unit="/100" />
                  <YAxis type="number" dataKey="days_inactive" name="Days Inactive" stroke="#94A3B8" fontSize={11} unit="d" />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                  />
                  <Scatter data={data.scatter_sample} fill="#06B6D4" opacity={0.7} />
                </ScatterChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

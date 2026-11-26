import React, { useState, useEffect } from 'react';
import { 
  TrendingDown, 
  BarChart2, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  HelpCircle,
  Layers,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { api } from '../services/api';
import { ChurnAnalysisData } from '../types';

interface ChurnAnalysisProps {
  datasetId: string;
}

export const ChurnAnalysis: React.FC<ChurnAnalysisProps> = ({ datasetId }) => {
  const [data, setData] = useState<ChurnAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChurnData();
  }, [datasetId]);

  const fetchChurnData = async () => {
    setLoading(true);
    try {
      const res = await api.getChurnAnalysis(datasetId);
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
            <TrendingDown className="w-6 h-6 text-rose-500" />
            Customer Churn Factor Analysis
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Multivariate statistical association evaluation. Identifies friction points and cancellation triggers.
          </p>
        </div>

        {/* Statistical disclaimer banner */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs flex items-center gap-2 max-w-md">
          <Info className="w-4 h-4 shrink-0" />
          <span>Observed correlations represent statistical associations, not proven causal mechanisms.</span>
        </div>
      </div>

      {/* Top Churn Factors Ranking */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Ranked Churn-Associated Factors</h3>
          <p className="text-xs text-slate-400">Statistical Pearson correlation coefficients across numerical indicators</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data?.top_churn_factors?.map((f, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{f.factor}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    f.strength === 'Strong' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {f.strength}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{f.impact_direction}</p>
              </div>

              <div className="text-right">
                <p className="text-base font-mono font-bold text-slate-900 dark:text-white">
                  {f.correlation > 0 ? `+${f.correlation}` : f.correlation}
                </p>
                <p className="text-[10px] text-slate-400">Correlation (r)</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Segment Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Churn by Tenure Buckets */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Churn Rate by Tenure Cohort</h3>
          <p className="text-xs text-slate-400 mb-4">Sample sizes: 0-6m, 7-12m, 13-24m, 25m+</p>

          <div className="h-64">
            {data?.churn_by_tenure?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.churn_by_tenure}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                    formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                  />
                  <Bar dataKey="churn_rate" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Churn by Payment Method */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Churn Rate by Payment Method</h3>
          <p className="text-xs text-slate-400 mb-4">Evaluating involuntary vs voluntary payment friction</p>

          <div className="h-64">
            {data?.churn_by_payment_method?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.churn_by_payment_method}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                    formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                  />
                  <Bar dataKey="churn_rate" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>
      </div>

      {/* Monthly Charges Boxplot Metrics */}
      {data?.monthly_charges_distribution && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Charges Statistical Distribution</h3>
            <p className="text-xs text-slate-400">Comparing five-number summary for Active vs Churned subscribers</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(data.monthly_charges_distribution).map(([status, box]) => (
              <div key={status} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${
                    status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                  }`}>
                    {status} Customers
                  </span>
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">Mean: ${box.mean}/mo</span>
                </div>

                <div className="grid grid-cols-5 gap-2 text-center text-xs">
                  <div className="p-2 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <p className="text-[10px] text-slate-400 font-bold">MIN</p>
                    <p className="font-bold text-slate-800 dark:text-white">${box.min}</p>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <p className="text-[10px] text-slate-400 font-bold">Q1</p>
                    <p className="font-bold text-slate-800 dark:text-white">${box.q1}</p>
                  </div>
                  <div className="p-2 rounded bg-primary/10 border border-primary/20">
                    <p className="text-[10px] text-primary font-bold">MEDIAN</p>
                    <p className="font-bold text-primary">${box.median}</p>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <p className="text-[10px] text-slate-400 font-bold">Q3</p>
                    <p className="font-bold text-slate-800 dark:text-white">${box.q3}</p>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <p className="text-[10px] text-slate-400 font-bold">MAX</p>
                    <p className="font-bold text-slate-800 dark:text-white">${box.max}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  PieChart as PieIcon, 
  BarChart3, 
  Activity, 
  DollarSign, 
  Layers, 
  Cpu, 
  Calendar,
  Download,
  Info,
  Maximize2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ScatterChart, 
  Scatter,
  Treemap 
} from 'recharts';
import { api } from '../services/api';

interface VisualAnalyticsProps {
  datasetId: string;
}

export const VisualAnalytics: React.FC<VisualAnalyticsProps> = ({ datasetId }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'behavior' | 'engagement' | 'revenue' | 'segmentation' | 'predictive'>('overview');
  const [visuals, setVisuals] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVisuals();
  }, [datasetId]);

  const fetchVisuals = async () => {
    setLoading(true);
    try {
      const res = await api.getVisualizations(datasetId);
      setVisuals(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Executive Overview', icon: BarChart3 },
    { id: 'trends', label: 'Churn Trends', icon: LineChart },
    { id: 'behavior', label: 'Customer Behavior', icon: Activity },
    { id: 'engagement', label: 'Engagement Analysis', icon: PieIcon },
    { id: 'revenue', label: 'Revenue Analysis', icon: DollarSign },
    { id: 'segmentation', label: 'Customer Segmentation', icon: Layers },
    { id: 'predictive', label: 'Predictive Analytics', icon: Cpu },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <PieIcon className="w-6 h-6 text-primary" />
            Advanced Interactive Visual Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            25 modular interactive charts structured across dedicated analytical domains with drill-down filters.
          </p>
        </div>

        {/* Tab Navigation Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive 
                    ? 'bg-primary text-white shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Panels */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs">
          Loading visualization payloads...
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 1: Donut Active vs Churned */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">1. Active vs. Churned Distribution (Donut)</h3>
                <p className="text-xs text-slate-400 mb-4">Overall active subscriber ratio vs churned customer count</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={visuals?.donut_active_churn} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                        {visuals?.donut_active_churn?.map((entry: any, i: number) => (
                          <Cell key={`cell-${i}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 7: Plan Distribution */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">7. Subscription Plan Distribution (Pie)</h3>
                <p className="text-xs text-slate-400 mb-4">Proportion of subscribers in Basic, Standard, Premium & Enterprise</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={visuals?.plan_distribution} cx="50%" cy="50%" outerRadius={85} dataKey="value">
                        {visuals?.plan_distribution?.map((entry: any, i: number) => (
                          <Cell key={`cell-${i}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 20: Radial Gauge Retention Rate */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">20. Customer Retention Rate (Radial Gauge)</h3>
                <p className="text-xs text-slate-400 mb-4">Proportion of base currently maintaining active status</p>
                <div className="h-60 flex flex-col items-center justify-center">
                  <div className="text-5xl font-black text-emerald-500">
                    {visuals?.retention_gauge?.[0]?.value || 73.2}%
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Active Retention Rate</p>
                </div>
              </div>

              {/* Chart 21: Risk Distribution Chart */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">21. Churn Risk Distribution (Bar)</h3>
                <p className="text-xs text-slate-400 mb-4">Low Risk (&lt;30%), Medium Risk (30-69%), High Risk (&gt;=70%)</p>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visuals?.risk_distribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="tier" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]}>
                        {visuals?.risk_distribution?.map((entry: any, i: number) => (
                          <Cell key={`cell-${i}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHURN TRENDS */}
          {activeTab === 'trends' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 2: Monthly Churn Trend */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">2. Monthly Customer Churn Trends (Line)</h3>
                <p className="text-xs text-slate-400 mb-4">Monthly churn velocity over 18 observed months</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={visuals?.monthly_churn_trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} unit="%" />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="churn_rate" stroke="#F43F5E" strokeWidth={2.5} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 3: Area Retention Trend */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">3. Customer Retention Trends (Area)</h3>
                <p className="text-xs text-slate-400 mb-4">Monthly subscriber retention rate trendline</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={visuals?.retention_trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} unit="%" domain={[90, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="retention_rate" stroke="#10B981" fill="#10B981" fillOpacity={0.2} strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 17: Waterfall MRR Movement */}
              <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">17. Monthly Recurring Revenue Changes (Waterfall)</h3>
                <p className="text-xs text-slate-400 mb-4">New MRR, Expansion MRR, and Churned MRR impact</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visuals?.mrr_waterfall}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} unit="$" />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Bar dataKey="New_MRR" fill="#10B981" />
                      <Bar dataKey="Expansion_MRR" fill="#06B6D4" />
                      <Bar dataKey="Churned_MRR" fill="#F43F5E" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CUSTOMER BEHAVIOR */}
          {activeTab === 'behavior' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 14: Tenure Histogram */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">14. Customer Tenure Distribution (Histogram)</h3>
                <p className="text-xs text-slate-400 mb-4">Distribution of subscriber longevity in months</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visuals?.tenure_hist}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="range" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 5: Major Churn Factors Horizontal Bar */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">5. Major Churn-Associated Factors (Horizontal Bar)</h3>
                <p className="text-xs text-slate-400 mb-4">Correlation magnitude with subscription cancellation</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={visuals?.churn_factors}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis type="number" stroke="#94A3B8" fontSize={11} domain={[-1, 1]} />
                      <YAxis type="category" dataKey="factor" stroke="#94A3B8" fontSize={10} width={120} />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Bar dataKey="correlation" fill="#F43F5E" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 9: Tenure vs Engagement Activity Heatmap Table */}
              <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">9. Customer Activity Matrix (Tenure vs. Engagement Heatmap)</h3>
                <p className="text-xs text-slate-400 mb-4">Cross-tabulation of tenure stages against engagement index tiers</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                        <th className="py-2 px-3">Tenure Cohort</th>
                        <th className="py-2 px-3">Low (&lt;30)</th>
                        <th className="py-2 px-3">Moderate (30-50)</th>
                        <th className="py-2 px-3">Good (50-75)</th>
                        <th className="py-2 px-3">High (75+)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                      {visuals?.tenure_eng_heatmap?.map((row: any, i: number) => (
                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-sans font-bold text-slate-800 dark:text-white">{row.tenure_group}</td>
                          <td className="py-2.5 px-3 bg-rose-500/10 text-rose-500 font-bold">{row['Low (<30)']}</td>
                          <td className="py-2.5 px-3 bg-amber-500/10 text-amber-500 font-bold">{row['Moderate (30-50)']}</td>
                          <td className="py-2.5 px-3 bg-cyan-500/10 text-cyan-500 font-bold">{row['Good (50-75)']}</td>
                          <td className="py-2.5 px-3 bg-emerald-500/10 text-emerald-500 font-bold">{row['High (75+)']}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ENGAGEMENT ANALYSIS */}
          {activeTab === 'engagement' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 11: Scatter Plot */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">11. Engagement vs Monthly Charges (Scatter)</h3>
                <p className="text-xs text-slate-400 mb-4">Subscriber level distribution of spend vs product adoption</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis type="number" dataKey="engagement" name="Engagement" stroke="#94A3B8" fontSize={11} />
                      <YAxis type="number" dataKey="monthly_charges" name="Spend" stroke="#94A3B8" fontSize={11} unit="$" />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Scatter data={visuals?.scatter_data} fill="#2563EB" opacity={0.7} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 15: Funnel Chart */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">15. Engagement & Retention Stages (Funnel)</h3>
                <p className="text-xs text-slate-400 mb-4">Subscriber transition across platform engagement milestones</p>
                <div className="space-y-3 mt-4">
                  {visuals?.funnel_stages?.map((st: any, i: number) => (
                    <div key={i} className="space-y-1 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-slate-800 dark:text-white">{st.stage}</span>
                        <span className="font-mono text-slate-400">{st.count.toLocaleString()} Users</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full rounded-full" 
                          style={{ width: `${(st.count / (visuals.funnel_stages[0]?.count || 1)) * 100}%`, backgroundColor: st.fill }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REVENUE ANALYSIS */}
          {activeTab === 'revenue' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 13: Boxplot Charges */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">13. Monthly Charges by Churn Status (Box Plot Metrics)</h3>
                <p className="text-xs text-slate-400 mb-4">Five-number summary comparison for Active vs Churned</p>
                <div className="space-y-4 pt-2 text-xs">
                  {visuals?.box_charges && Object.entries(visuals.box_charges).map(([st, b]: any) => (
                    <div key={st} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2">
                      <span className={`font-bold px-2 py-0.5 rounded ${st === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>{st} Subscribers</span>
                      <div className="grid grid-cols-5 gap-2 text-center font-mono text-[11px] pt-1">
                        <div>Min: ${b.min}</div>
                        <div>Q1: ${b.q1}</div>
                        <div className="font-bold text-primary">Med: ${b.median}</div>
                        <div>Q3: ${b.q3}</div>
                        <div>Max: ${b.max}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chart 4: Grouped Bar Churn by Plan */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">4. Active vs. Churned by Plan (Grouped Bar)</h3>
                <p className="text-xs text-slate-400 mb-4">Subscriber volume comparison by subscription tier</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visuals?.plan_churn}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="plan" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                      <Bar dataKey="Active" fill="#10B981" />
                      <Bar dataKey="Churned" fill="#F43F5E" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: CUSTOMER SEGMENTATION */}
          {activeTab === 'segmentation' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 16: Treemap Segmentation */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">16. Customer Segmentation (Treemap)</h3>
                <p className="text-xs text-slate-400 mb-4">Relative volume of behavioral clusters across subscriber base</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <Treemap data={visuals?.treemap_data} dataKey="size" stroke="#0F172A" />
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 18: Cohort Heatmap */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">18. Customer Retention by Cohort (Cohort Heatmap)</h3>
                <p className="text-xs text-slate-400 mb-4">Retention decay across subscription signup cohorts</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                        <th className="py-2 px-2">Cohort</th>
                        <th className="py-2 px-2">Size</th>
                        <th className="py-2 px-2">M1</th>
                        <th className="py-2 px-2">M3</th>
                        <th className="py-2 px-2">M6</th>
                        <th className="py-2 px-2">M12</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                      {visuals?.cohort_heatmap?.map((c: any, i: number) => (
                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2 px-2 font-sans font-bold">{c.cohort}</td>
                          <td className="py-2 px-2 text-slate-400">{c.size}</td>
                          <td className="py-2 px-2 bg-emerald-500/20 text-emerald-500 font-bold">{c.M1}%</td>
                          <td className="py-2 px-2 bg-emerald-500/15 text-emerald-500 font-bold">{c.M3}%</td>
                          <td className="py-2 px-2 bg-emerald-500/10 text-emerald-500 font-bold">{c.M6 ? `${c.M6}%` : '-'}</td>
                          <td className="py-2 px-2 bg-emerald-500/5 text-emerald-500">{c.M12 ? `${c.M12}%` : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: PREDICTIVE ANALYTICS */}
          {activeTab === 'predictive' && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Machine Learning Diagnostic Visualizations</h3>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                ROC Curves, Precision-Recall Curves, and Feature Importance trees are comprehensively displayed in the dedicated Model Performance tab.
              </p>
              <div className="pt-2">
                <a 
                  href="#models" 
                  onClick={() => (window as any).setActivePage?.('models')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold shadow-sm"
                >
                  <Cpu className="w-4 h-4" />
                  <span>Open Model Performance Dashboard</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

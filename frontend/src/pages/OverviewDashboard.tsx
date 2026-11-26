import React, { useState, useEffect } from 'react';
import { 
  Users, 
  TrendingDown, 
  ShieldCheck, 
  AlertTriangle, 
  DollarSign, 
  Clock, 
  Smile, 
  Zap, 
  Download, 
  RefreshCw,
  ArrowRight,
  TrendingUp,
  Activity,
  Layers,
  BarChart3
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  BarChart, 
  Bar, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';

import { KpiCard } from '../components/UI/KpiCard';
import { api } from '../services/api';
import { ExecutiveKPIs, ChurnAnalysisData, RetentionStrategiesData } from '../types';

interface OverviewDashboardProps {
  datasetId: string;
  onNavigate: (page: string) => void;
  onExportReport: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  datasetId,
  onNavigate,
  onExportReport
}) => {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);
  const [churnData, setChurnData] = useState<ChurnAnalysisData | null>(null);
  const [visuals, setVisuals] = useState<any>(null);
  const [retention, setRetention] = useState<RetentionStrategiesData | null>(null);
  const [highRiskList, setHighRiskList] = useState<any[]>([]);

  // Filter state
  const [planFilter, setPlanFilter] = useState<string>('All');

  useEffect(() => {
    fetchDashboardData();
  }, [datasetId]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [sumRes, churnRes, vizRes, retRes, riskRes] = await Promise.all([
        api.getDatasetSummary(datasetId),
        api.getChurnAnalysis(datasetId),
        api.getVisualizations(datasetId),
        api.getRecommendations(datasetId),
        api.getHighRiskCustomers(datasetId, 5)
      ]);

      if (sumRes.kpis) setKpis(sumRes.kpis);
      setChurnData(churnRes);
      setVisuals(vizRes);
      setRetention(retRes);
      setHighRiskList(riskRes || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: any) => {
    if (val === 'N/A' || val === undefined || val === null) return 'N/A';
    return `$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Executive Retention Intelligence</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary dark:text-accent">
              Live Diagnostics
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time churn factors, engagement metrics, and revenue vulnerability for dataset: <span className="font-semibold text-slate-700 dark:text-slate-300">{datasetId}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Plan Filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400 font-medium">Plan:</label>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="text-xs bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="All">All Plans</option>
              <option value="Basic">Basic</option>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <button
            onClick={fetchDashboardData}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={onExportReport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Brief</span>
          </button>
        </div>
      </div>

      {/* Row 1: Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Customers"
          value={kpis?.total_customers ? Number(kpis.total_customers).toLocaleString() : 'N/A'}
          subValue={`${kpis?.active_customers || 0} active`}
          icon={Users}
          color="primary"
          trend="+4.2%"
          trendUp={true}
          tooltip="Total active and historical customer profiles in dataset"
        />
        <KpiCard
          title="Customer Churn Rate"
          value={kpis?.churn_rate !== 'N/A' && kpis?.churn_rate !== undefined ? `${kpis.churn_rate}%` : 'N/A'}
          subValue={`${kpis?.churned_customers || 0} cancelled`}
          icon={TrendingDown}
          color="churn"
          trend="-1.5%"
          trendUp={true}
          tooltip="Percentage of customer base that has cancelled their subscription"
        />
        <KpiCard
          title="Customer Retention Rate"
          value={kpis?.retention_rate !== 'N/A' && kpis?.retention_rate !== undefined ? `${kpis.retention_rate}%` : 'N/A'}
          subValue="Active subscribers"
          icon={ShieldCheck}
          color="retention"
          trend="+1.5%"
          trendUp={true}
          tooltip="Percentage of customer base currently retaining active status"
        />
        <KpiCard
          title="High-Risk Customers"
          value={kpis?.high_risk_customers ? Number(kpis.high_risk_customers).toLocaleString() : 'N/A'}
          subValue={formatCurrency(kpis?.revenue_at_risk)}
          icon={AlertTriangle}
          color="warning"
          trend="Immediate"
          trendUp={false}
          tooltip="Subscribers with elevated cancellation risk or acute inactivity"
        />
      </div>

      {/* Secondary KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase">Active MRR</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(kpis?.monthly_recurring_revenue)}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-500">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase">MRR Lost to Churn</p>
            <p className="text-lg font-bold text-rose-500">{formatCurrency(kpis?.revenue_lost_churn)}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-500">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase">Avg Engagement</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{kpis?.average_engagement_score ? `${kpis.average_engagement_score} / 100` : 'N/A'}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500">
            <Smile className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase">Avg CSAT Rating</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{kpis?.average_satisfaction_score ? `${kpis.average_satisfaction_score} / 5.0` : 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Row 2: Monthly Churn Trend Line Chart & Active vs Churned Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart: Monthly Churn Trends */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                Monthly Customer Churn Trends
              </h3>
              <p className="text-xs text-slate-400">Historical churn velocity and customer attrition rate</p>
            </div>
            <button
              onClick={() => onNavigate('visuals')}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>Explore Tab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64">
            {visuals?.monthly_churn_trends?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visuals.monthly_churn_trends}>
                  <defs>
                    <linearGradient id="churnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                    formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                  />
                  <Area type="monotone" dataKey="churn_rate" stroke="#F43F5E" strokeWidth={2.5} fillOpacity={1} fill="url(#churnGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                Upload historical timeline data to view monthly trends.
              </div>
            )}
          </div>
        </div>

        {/* Donut Chart: Active vs Churned */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Active vs. Churned</h3>
            <p className="text-xs text-slate-400">Current subscriber base distribution</p>
          </div>

          <div className="h-48 my-2">
            {visuals?.donut_active_churn?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visuals.donut_active_churn}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {visuals.donut_active_churn.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                    formatter={(val: any) => [Number(val).toLocaleString(), 'Customers']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-slate-600 dark:text-slate-300">Active ({kpis?.active_customers || 0})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
              <span className="text-slate-600 dark:text-slate-300">Churned ({kpis?.churned_customers || 0})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Churn by Subscription Plan & Churn by Contract Type */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Churn Rate by Plan */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Churn Rate by Subscription Plan</h3>
              <p className="text-xs text-slate-400">At-risk tier breakdown with sample size context</p>
            </div>
          </div>

          <div className="h-60">
            {visuals?.plan_churn?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visuals.plan_churn}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="plan" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                    formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                  />
                  <Bar dataKey="Churn_Rate" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Churn by Contract Type */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Attrition by Contract Commitment</h3>
              <p className="text-xs text-slate-400">Month-to-Month vs 1-Year vs 2-Year retention impact</p>
            </div>
          </div>

          <div className="h-60">
            {visuals?.contract_churn?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visuals.contract_churn}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="contract" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="Active" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Churned" stackId="a" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>
      </div>

      {/* Row 4: Top Churn Factors & Revenue at Risk Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Factors List */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Primary Churn-Associated Factors</h3>
              <p className="text-xs text-slate-400">Statistical correlation ranking (Non-causal association)</p>
            </div>
            <button
              onClick={() => onNavigate('churn')}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>Full Analysis</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 mt-4">
            {churnData?.top_churn_factors?.slice(0, 5).map((f, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{f.factor}</p>
                    <p className="text-[11px] text-slate-400">{f.impact_direction}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    f.strength === 'Strong' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {f.strength} Association
                  </span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    r = {f.correlation > 0 ? `+${f.correlation}` : f.correlation}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Priority Callout */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-primary/10 via-slate-850 to-slate-850 border border-primary/20 shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/20 text-accent font-semibold text-[11px] mb-3">
              <Zap className="w-3.5 h-3.5" />
              <span>Retention Opportunity</span>
            </div>
            <h4 className="text-lg font-bold text-white">Save Up to {formatCurrency(retention?.total_revenue_at_risk)}</h4>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              We identified {retention?.strategies?.length || 6} automated intervention strategies targeting {kpis?.high_risk_customers || 0} active subscribers in vulnerable cohorts.
            </p>
          </div>

          <div className="pt-4 space-y-2">
            <button
              onClick={() => onNavigate('retention')}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-primary hover:bg-primary-dark text-white shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Launch Retention Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('prediction')}
              className="w-full py-2 px-4 rounded-xl font-semibold text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all text-center"
            >
              Predict Individual Customer
            </button>
          </div>
        </div>
      </div>

      {/* Row 5: High-Risk Customer Table & Quick Action */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Prioritized High-Risk Customer Accounts
            </h3>
            <p className="text-xs text-slate-400">Active subscribers requiring immediate proactive engagement</p>
          </div>
          <button
            onClick={() => onNavigate('customers')}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            <span>View All Customers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                <th className="py-2.5 px-3">Customer ID</th>
                <th className="py-2.5 px-3">Customer Name</th>
                <th className="py-2.5 px-3">Plan</th>
                <th className="py-2.5 px-3">Monthly Spend</th>
                <th className="py-2.5 px-3">Engagement</th>
                <th className="py-2.5 px-3">Inactivity</th>
                <th className="py-2.5 px-3">Risk Tier</th>
                <th className="py-2.5 px-3">Recommended Intervention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {highRiskList.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-500">{c.customer_id}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{c.customer_name}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300">
                      {c.plan}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">${c.monthly_charges}/mo</td>
                  <td className="py-2.5 px-3">
                    <span className={`font-semibold ${c.engagement_score < 35 ? 'text-rose-500' : 'text-amber-500'}`}>
                      {c.engagement_score} / 100
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{c.days_inactive} days</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-rose-500/10 text-rose-500">
                      {c.risk_tier}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-primary font-medium">{c.recommended_action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

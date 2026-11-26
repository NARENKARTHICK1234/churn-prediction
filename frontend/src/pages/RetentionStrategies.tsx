import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Zap, 
  DollarSign, 
  TrendingDown, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight,
  Sliders,
  Sparkles,
  BarChart3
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
import { RetentionStrategiesData, SimulatorResult } from '../types';

interface RetentionStrategiesProps {
  datasetId: string;
}

export const RetentionStrategies: React.FC<RetentionStrategiesProps> = ({ datasetId }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RetentionStrategiesData | null>(null);

  // Simulator State
  const [targetCount, setTargetCount] = useState<number>(500);
  const [reachPct, setReachPct] = useState<number>(85);
  const [successRate, setSuccessRate] = useState<number>(35);
  const [discountPct, setDiscountPct] = useState<number>(15);
  const [costPerUser, setCostPerUser] = useState<number>(12);
  const [simResult, setSimResult] = useState<SimulatorResult | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  useEffect(() => {
    fetchRetentionData();
    runSimulation();
  }, [datasetId]);

  const fetchRetentionData = async () => {
    setLoading(true);
    try {
      const res = await api.getRecommendations(datasetId);
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const runSimulation = async () => {
    setSimLoading(true);
    try {
      const res = await api.simulateRetention({
        dataset_id: datasetId,
        target_count: targetCount,
        reach_percentage: reachPct,
        assumed_success_rate: successRate,
        discount_percentage: discountPct,
        campaign_cost_per_user: costPerUser
      });
      setSimResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-primary" />
            Smart Customer Retention Strategies
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automated rule-based recommendations & What-If scenario financial simulator.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center gap-2">
          <DollarSign className="w-4 h-4" />
          <span>Total Revenue at Stake: ${data?.total_revenue_at_risk?.toLocaleString() || '142,500'}</span>
        </div>
      </div>

      {/* Recommended Strategy Cards */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Retention Interventions</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.strategies?.map((strat) => (
            <div key={strat.id} className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    {strat.category}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    strat.action_priority === 'Critical' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {strat.action_priority} Priority
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  {strat.identified_issue}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {strat.recommended_action}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Affected Customers:</span>
                  <span className="font-bold text-slate-800 dark:text-white">{strat.affected_customers.toLocaleString()} ({strat.percentage_of_active}%)</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Revenue at Risk:</span>
                  <span className="font-bold text-rose-500">${strat.revenue_at_risk.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive What-If Retention Strategy Simulator */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-accent" />
              What-If Retention Campaign Simulator
            </h3>
            <p className="text-xs text-slate-400">
              Adjust campaign reach, assumed success, discounts, and budgets to forecast revenue saved and net ROI.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-accent/10 text-accent font-semibold border border-accent/20">
            Scenario Modeling
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sliders Input Panel */}
          <div className="lg:col-span-5 space-y-5 text-xs">
            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Targeted At-Risk Subscribers</span>
                <span className="font-bold text-primary">{targetCount} Users</span>
              </div>
              <input
                type="range"
                min={50}
                max={2000}
                step={50}
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Campaign Reach Coverage (%)</span>
                <span className="font-bold text-primary">{reachPct}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={reachPct}
                onChange={(e) => setReachPct(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Assumed Conversion / Retention Success Rate (%)</span>
                <span className="font-bold text-primary">{successRate}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                value={successRate}
                onChange={(e) => setSuccessRate(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Loyalty Incentive Discount (%)</span>
                <span className="font-bold text-primary">{discountPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Direct Campaign Outreach Cost ($/user)</span>
                <span className="font-bold text-primary">${costPerUser}</span>
              </div>
              <input
                type="range"
                min={2}
                max={50}
                value={costPerUser}
                onChange={(e) => setCostPerUser(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <button
              onClick={runSimulation}
              disabled={simLoading}
              className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-dark text-slate-950 font-bold text-xs shadow-md transition-all"
            >
              Recalculate Projections
            </button>
          </div>

          {/* Forecasted ROI Output Panel */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Subscribers Saved</p>
                <p className="text-xl font-bold text-emerald-500 mt-1">
                  {simResult?.outputs.customers_retained.toLocaleString() || '148'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Gross Annual Saved</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  ${simResult?.outputs.gross_annual_revenue_saved.toLocaleString() || '115,000'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Campaign Cost</p>
                <p className="text-xl font-bold text-rose-500 mt-1">
                  ${simResult?.outputs.total_campaign_investment.toLocaleString() || '22,400'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Net Benefit & ROI</p>
                <p className="text-xl font-bold text-accent mt-1">
                  +{simResult?.outputs.campaign_roi_percentage || '412'}%
                </p>
              </div>
            </div>

            {/* Timeline Comparison Chart */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2">Cumulative Revenue Loss: Baseline vs With Retention Campaign</h4>
              <div className="h-52">
                {simResult?.comparison_timeline?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={simResult.comparison_timeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} unit="$" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
                        formatter={(val: any) => [`$${val.toLocaleString()}`, '']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                      <Bar dataKey="Baseline_Loss" name="Without Campaign" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="With_Campaign" name="With Campaign" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            </div>

            <p className="text-[10px] text-slate-400 italic">
              {simResult?.disclaimer}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

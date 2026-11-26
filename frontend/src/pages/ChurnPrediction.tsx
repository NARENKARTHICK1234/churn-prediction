import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight,
  RefreshCw,
  ShieldAlert,
  Zap
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api } from '../services/api';
import { SinglePredictionResult } from '../types';

interface ChurnPredictionProps {
  datasetId: string;
}

export const ChurnPrediction: React.FC<ChurnPredictionProps> = ({ datasetId }) => {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<SinglePredictionResult | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    customer_id: 'CUST-DEMO-99',
    customer_name: 'Jordan Alex',
    age: 38,
    gender: 'Female',
    location: 'San Francisco, CA',
    subscription_plan: 'Standard',
    tenure_months: 6,
    monthly_charges: 65.0,
    total_charges: 390.0,
    payment_method: 'Credit Card',
    contract_type: 'Month-to-Month',
    auto_renewal: 'Yes',
    login_frequency: 10,
    average_session_duration: 18.0,
    monthly_usage_hours: 12.0,
    features_used: 3,
    days_since_last_activity: 18,
    support_tickets: 2,
    customer_satisfaction_score: 3.2,
    payment_failures: 1,
    previous_complaints: 1,
    engagement_score: 42.0,
    low_threshold: 30.0,
    high_threshold: 70.0
  });

  useEffect(() => {
    runPrediction();
  }, []);

  const runPrediction = async () => {
    setLoading(true);
    try {
      const res = await api.predictCustomer(formData);
      setPrediction(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const prob = prediction?.churn_probability || 0;
  const gaugeData = [
    { name: 'Churn Risk', value: prob, fill: prediction?.risk_color || '#F43F5E' },
    { name: 'Safe Retention', value: 100 - prob, fill: '#334155' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-primary" />
            Individual Customer Churn Prediction Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time machine learning inference using trained Scikit-learn pipelines with risk factor attribution.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5" />
          <span>Active ML Model: {prediction?.model_used || 'Random Forest'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters Form */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Customer Profile Attributes</h3>
            <span className="text-xs text-slate-400">Interactive What-If inputs</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Customer ID & Name */}
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Customer Identifier</label>
              <input
                type="text"
                value={formData.customer_id}
                onChange={(e) => handleInputChange('customer_id', e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Customer Name</label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => handleInputChange('customer_name', e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200"
              />
            </div>

            {/* Plan & Contract */}
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Subscription Plan</label>
              <select
                value={formData.subscription_plan}
                onChange={(e) => handleInputChange('subscription_plan', e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200"
              >
                <option value="Basic">Basic ($29-$39/mo)</option>
                <option value="Standard">Standard ($59-$79/mo)</option>
                <option value="Premium">Premium ($99-$139/mo)</option>
                <option value="Enterprise">Enterprise ($199+/mo)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Contract Commitment</label>
              <select
                value={formData.contract_type}
                onChange={(e) => handleInputChange('contract_type', e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200"
              >
                <option value="Month-to-Month">Month-to-Month</option>
                <option value="One-Year">One-Year Contract</option>
                <option value="Two-Year">Two-Year Contract</option>
              </select>
            </div>

            {/* Tenure & Monthly Charges */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 font-semibold">Tenure (Months)</label>
                <span className="font-bold text-slate-800 dark:text-white">{formData.tenure_months} mo</span>
              </div>
              <input
                type="range"
                min={1}
                max={48}
                value={formData.tenure_months}
                onChange={(e) => handleInputChange('tenure_months', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 font-semibold">Monthly Spend ($/mo)</label>
                <span className="font-bold text-slate-800 dark:text-white">${formData.monthly_charges}</span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                value={formData.monthly_charges}
                onChange={(e) => handleInputChange('monthly_charges', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            {/* Inactivity & Engagement Score */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 font-semibold">Days Since Last Activity</label>
                <span className="font-bold text-slate-800 dark:text-white">{formData.days_since_last_activity} days</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                value={formData.days_since_last_activity}
                onChange={(e) => handleInputChange('days_since_last_activity', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 font-semibold">Engagement Score (MSEI)</label>
                <span className="font-bold text-slate-800 dark:text-white">{formData.engagement_score} / 100</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={formData.engagement_score}
                onChange={(e) => handleInputChange('engagement_score', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            {/* CSAT & Payment Failures */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 font-semibold">CSAT Satisfaction Rating</label>
                <span className="font-bold text-slate-800 dark:text-white">{formData.customer_satisfaction_score} / 5.0</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={5.0}
                step={0.1}
                value={formData.customer_satisfaction_score}
                onChange={(e) => handleInputChange('customer_satisfaction_score', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 font-semibold">Recent Payment Failures</label>
                <span className="font-bold text-slate-800 dark:text-white">{formData.payment_failures}</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                value={formData.payment_failures}
                onChange={(e) => handleInputChange('payment_failures', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </div>

          <button
            onClick={runPrediction}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Executing ML Inference...' : 'Calculate Churn Probability'}</span>
          </button>
        </div>

        {/* Prediction Results Display */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Predicted Churn Probability</h3>

            {/* Gauge */}
            <div className="h-44 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gaugeData}
                    cx="50%"
                    cy="80%"
                    startAngle={180}
                    endAngle={0}
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {gaugeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute bottom-2 text-center">
                <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {prediction?.churn_probability}%
                </p>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Churn Risk</p>
              </div>
            </div>

            {/* Risk Tier Badge */}
            <div className="pt-2">
              <span 
                className="px-4 py-1.5 rounded-full text-xs font-bold shadow-sm inline-block"
                style={{ 
                  backgroundColor: `${prediction?.risk_color}20`,
                  color: prediction?.risk_color,
                  border: `1px solid ${prediction?.risk_color}40`
                }}
              >
                {prediction?.risk_category}
              </span>
              <p className="text-[11px] text-slate-400 mt-2">
                Retention probability: <strong>{prediction?.retention_probability}%</strong>
              </p>
            </div>
          </div>

          {/* Contributing Factors & Tailored Actions */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-warning" />
              Identified Risk Triggers
            </h4>

            <div className="space-y-2">
              {prediction?.contributing_factors?.map((f, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">{f.factor}</span>
                    <span className="text-[10px] font-bold text-rose-500 uppercase">{f.impact}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{f.detail}</p>
                </div>
              ))}
            </div>

            <h4 className="font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
              Recommended Retention Actions
            </h4>
            <div className="space-y-2">
              {prediction?.recommended_actions?.map((a, i) => (
                <div key={i} className="p-3 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">{a.action}</span>
                    <span className="text-[10px] font-bold text-emerald-500 uppercase">{a.priority} Priority</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{a.expected_impact}</p>
                </div>
              ))}
            </div>

            <p className="text-[10px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 leading-relaxed italic">
              {prediction?.disclaimer}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { 
  ShieldCheck, 
  TrendingDown, 
  Cpu, 
  BarChart2, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Database,
  Layers,
  Zap,
  Users,
  LineChart,
  Activity,
  Award,
  PieChart
} from 'lucide-react';

interface LandingPageProps {
  onExploreDashboard: () => void;
  onTrySample: () => void;
  onGoToPrediction: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onExploreDashboard,
  onTrySample,
  onGoToPrediction
}) => {
  return (
    <div className="min-h-screen bg-[#070A12] text-white selection:bg-indigo-600 selection:text-white relative overflow-hidden">
      {/* Background Ambient Mesh & Aurora */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-indigo-600/25 via-blue-600/15 to-transparent blur-[140px] pointer-events-none -z-0" />
      <div className="absolute top-1/4 -right-48 w-[600px] h-[600px] bg-cyan-500/12 blur-[150px] pointer-events-none -z-0" />
      <div className="absolute top-1/3 -left-48 w-[600px] h-[600px] bg-emerald-500/10 blur-[150px] pointer-events-none -z-0" />
      <div className="absolute inset-0 bg-grid-mesh opacity-40 pointer-events-none -z-0" />

      {/* Top Header */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-white/10 relative z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-blue-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 ring-2 ring-indigo-500/30">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
                ChurnIQ
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-cyan-400 font-bold border border-indigo-500/30">
                v2.0 Enterprise
              </span>
            </div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest hidden sm:block">Retention Intelligence Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onTrySample}
            className="hidden sm:flex px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition-all shadow-sm"
          >
            Load 5K Sample Dataset
          </button>
          <button
            onClick={onExploreDashboard}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all flex items-center gap-2"
          >
            <span>Explore Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-20 px-6 z-10">
        <div className="max-w-6xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-indigo-500/30 text-xs font-medium text-slate-300 backdrop-blur-xl shadow-lg shadow-indigo-500/10">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>AI Customer Analytics & Machine Learning Retention Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Understand Customers.{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Predict Churn.
            </span>{' '}
            Improve Retention.
          </h1>

          <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Enterprise analytics platform analyzing subscription dynamics, calculating transparent Multi-Metric SaaS Engagement Index (MSEI) scores, and predicting customer churn using Scikit-learn ML models.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onExploreDashboard}
              className="px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white shadow-xl shadow-indigo-500/30 hover:scale-[1.02] transition-all flex items-center gap-2 group ring-2 ring-indigo-500/30"
            >
              <span>Get Started & Open Dashboard</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onGoToPrediction}
              className="px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 shadow-lg"
            >
              <Cpu className="w-5 h-5 text-cyan-400" />
              <span>Single Customer ML Predictor</span>
            </button>
          </div>

          {/* Key Metric Preview Banner */}
          <div className="pt-10 max-w-5xl mx-auto">
            <div className="rounded-3xl p-6 sm:p-8 bg-[#111827]/70 border border-white/10 backdrop-blur-2xl shadow-2xl grid grid-cols-2 md:grid-cols-4 gap-6 text-left relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400" />
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Benchmark Churn</p>
                <p className="text-3xl font-extrabold text-rose-400 mt-1">39.36%</p>
                <p className="text-xs text-slate-500 mt-1">5,000 synthetic records</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Protected MRR</p>
                <p className="text-3xl font-extrabold text-emerald-400 mt-1">$142,300</p>
                <p className="text-xs text-slate-500 mt-1">Retained revenue focus</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Best ML Model</p>
                <p className="text-3xl font-extrabold text-indigo-400 mt-1">85.4%</p>
                <p className="text-xs text-slate-500 mt-1">GBDT ROC-AUC Score</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Retention Engine</p>
                <p className="text-3xl font-extrabold text-cyan-400 mt-1">6 Playbooks</p>
                <p className="text-xs text-slate-500 mt-1">With What-If simulator</p>
              </div>
            </div>
          </div>

          {/* Interactive Browser Preview Mockup */}
          <div className="pt-12 max-w-5xl mx-auto">
            <div className="rounded-3xl p-3 bg-white/5 border border-white/10 shadow-2xl backdrop-blur-xl">
              <div className="rounded-2xl bg-[#0F172A] border border-white/10 overflow-hidden">
                {/* Browser top chrome */}
                <div className="h-10 px-4 bg-slate-900 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                  </div>
                  <div className="px-6 py-1 rounded-full bg-slate-800 text-[11px] text-slate-400 font-mono">
                    https://churniq.platform/dashboard/overview
                  </div>
                  <div className="text-xs text-slate-500 font-semibold">Live v2.0</div>
                </div>

                {/* Dashboard Mockup Content Preview */}
                <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
                  <div className="p-4 rounded-xl bg-slate-800/60 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Total Customers</p>
                    <p className="text-2xl font-bold text-white mt-1">5,000</p>
                    <span className="text-[10px] text-emerald-400">100% Validated</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/60 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Active Subscribers</p>
                    <p className="text-2xl font-bold text-emerald-400 mt-1">3,032</p>
                    <span className="text-[10px] text-slate-400">60.64% Retention</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/60 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">High Risk Cohort</p>
                    <p className="text-2xl font-bold text-rose-400 mt-1">1,241</p>
                    <span className="text-[10px] text-rose-300">Action Recommended</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/60 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Monthly Recurring Rev</p>
                    <p className="text-2xl font-bold text-cyan-400 mt-1">$341,200</p>
                    <span className="text-[10px] text-slate-400">$68.24 ARPU</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Grid */}
      <section className="py-20 px-6 border-t border-white/10 bg-[#0B0F19]/50 relative z-10">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">End-to-End Intelligence</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Full-Stack Predictive Architecture</h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm">
              From raw dataset ingestion and engagement scoring to Scikit-learn model evaluation and interactive What-If simulators.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-[#111827]/70 border border-white/10 hover:border-indigo-500/40 transition-all duration-300 space-y-4 hover:-translate-y-1 shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Dataset Ingestion & Quality</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload CSV, Excel, and JSON customer tables with automated type inference, missing value imputation, and duplicate detection.
              </p>
              <ul className="text-xs text-slate-400 space-y-2 pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Preserves original raw data copies</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Auto column mapping detection</li>
              </ul>
            </div>

            <div className="p-8 rounded-3xl bg-[#111827]/70 border border-white/10 hover:border-cyan-500/40 transition-all duration-300 space-y-4 hover:-translate-y-1 shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Scikit-learn Model Engine</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Trains and compares Logistic Regression, Random Forest, and Gradient Boosting with stratified splits and zero data leakage.
              </p>
              <ul className="text-xs text-slate-400 space-y-2 pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> ROC & PR curve calculation</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> Tree feature importances</li>
              </ul>
            </div>

            <div className="p-8 rounded-3xl bg-[#111827]/70 border border-white/10 hover:border-emerald-500/40 transition-all duration-300 space-y-4 hover:-translate-y-1 shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Retention Strategies & ROI</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Automated rule-based recommendations identifying shelfware, payment failure dunning, CSAT degradation, and what-if simulation.
              </p>
              <ul className="text-xs text-slate-400 space-y-2 pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Interactive campaign simulator</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Prioritized high-risk customer lists</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">ChurnIQ</span> – Customer Retention Intelligence Platform
          </div>
          <p>Built with FastAPI, React, TypeScript, Scikit-learn, and Tailwind CSS.</p>
        </div>
      </footer>
    </div>
  );
};

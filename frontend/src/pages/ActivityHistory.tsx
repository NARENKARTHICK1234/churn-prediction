import React, { useState, useEffect } from 'react';
import { 
  History, 
  Activity, 
  CheckCircle2, 
  Calendar,
  Clock,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

export const ActivityHistory: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const [histRes, predRes] = await Promise.all([
        api.getActivityHistory(30),
        fetch('/api/predictions/history').then(r => r.json()).catch(() => [])
      ]);
      setLogs(histRes || []);
      setPredictions(predRes || []);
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
            <History className="w-6 h-6 text-primary" />
            System Activity Audit & Prediction Logs
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Audit history recording dataset modifications, machine learning training events, and inference requests.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Activity Audit Trail */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            Platform Action Trail
          </h3>

          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{log.action}</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                      {log.status}
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px]">{log.details}</p>
                </div>
                <span className="text-[10px] text-slate-400 font-mono shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Logs */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Recent ML Inferences Log
          </h3>

          <div className="space-y-3">
            {predictions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No individual predictions executed yet.
              </div>
            ) : (
              predictions.map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{p.customer_id}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.model_used}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-rose-500">{p.churn_prob}%</span>
                    <p className="text-[10px] text-slate-400">{p.risk_category}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

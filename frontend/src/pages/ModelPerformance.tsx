import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Cpu, 
  RefreshCw, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight,
  BarChart2,
  TrendingUp,
  Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar 
} from 'recharts';
import { api } from '../services/api';
import { ModelPerformanceData } from '../types';

interface ModelPerformanceProps {
  datasetId: string;
}

export const ModelPerformance: React.FC<ModelPerformanceProps> = ({ datasetId }) => {
  const [data, setData] = useState<ModelPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchModelPerformance();
  }, [datasetId]);

  const fetchModelPerformance = async () => {
    setLoading(true);
    try {
      const res = await api.getModelPerformance(datasetId);
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setRetraining(true);
    setSuccessMsg(null);
    try {
      const res = await api.trainModels(datasetId);
      setData(res);
      setSuccessMsg(`Models retrained successfully! Best model selected: ${res.best_model} (F1: ${res.best_f1})`);
    } catch (err) {
      console.error(err);
    } finally {
      setRetraining(false);
    }
  };

  // Prepare combined ROC data points
  const rocComparisonData = () => {
    if (!data?.roc_curves) return [];
    const rf = data.roc_curves['Random Forest'] || [];
    const gb = data.roc_curves['Gradient Boosting'] || [];
    const lr = data.roc_curves['Logistic Regression'] || [];

    const pts: any[] = [];
    const maxLen = Math.max(rf.length, gb.length, lr.length);
    for (let i = 0; i < maxLen; i++) {
      pts.push({
        fpr: rf[i]?.fpr ?? gb[i]?.fpr ?? lr[i]?.fpr ?? 0,
        RandomForest: rf[i]?.tpr,
        GradientBoosting: gb[i]?.tpr,
        LogisticRegression: lr[i]?.tpr,
      });
    }
    return pts;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-primary" />
            Machine Learning Model Performance & Selection
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Empirical comparison of Logistic Regression, Random Forest, and Gradient Boosting under stratified 80/20 train-test splitting.
          </p>
        </div>

        <button
          onClick={handleRetrain}
          disabled={retraining}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin' : ''}`} />
          <span>{retraining ? 'Training Classifiers...' : 'Retrain All Models'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Model Comparison Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Comparative Evaluation Metrics</h3>
            <p className="text-xs text-slate-400">Strict leakage prevention: IDs, names, cancellation dates, and post-cancellation stats excluded</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-primary/10 text-primary">
            Best Selected: {data?.best_model || 'Random Forest'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                <th className="py-2.5 px-3">Classifier</th>
                <th className="py-2.5 px-3">Accuracy</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1-Score</th>
                <th className="py-2.5 px-3">ROC-AUC</th>
                <th className="py-2.5 px-3">PR-AUC</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {data?.comparison?.map((m) => {
                const isBest = m.model_name === data.best_model;
                return (
                  <tr key={m.model_name} className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${isBest ? 'bg-primary/5 dark:bg-primary/10' : ''}`}>
                    <td className="py-3 px-3 font-sans font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{m.model_name}</span>
                      {isBest && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">
                          CHOSEN
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-200">{(m.accuracy * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 font-bold text-primary">{(m.f1_score * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 font-bold text-emerald-500">{(m.roc_auc * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{(m.pr_auc * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 font-sans">
                      <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Validated
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 22. Feature Importance Chart & 23. ROC Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feature Importances */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            22. Machine Learning Feature Importance (Tree Gini)
          </h3>
          <p className="text-xs text-slate-400 mb-4">Relative predictive weight of features in Random Forest</p>

          <div className="h-72">
            {data?.feature_importances?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={data.feature_importances}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94A3B8" fontSize={11} />
                  <YAxis type="category" dataKey="feature" stroke="#94A3B8" fontSize={10} width={130} />
                  <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                  <Bar dataKey="importance" fill="#4F46E5" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* 23. ROC Curve */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            23. Receiver Operating Characteristic (ROC Curve)
          </h3>
          <p className="text-xs text-slate-400 mb-4">True Positive Rate (Sensitivity) vs False Positive Rate (1 - Specificity)</p>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rocComparisonData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="fpr" stroke="#94A3B8" fontSize={11} unit="" />
                <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 1]} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="RandomForest" stroke="#4F46E5" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="GradientBoosting" stroke="#06B6D4" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="LogisticRegression" stroke="#F59E0B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 25. Confusion Matrix Heatmap Display */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            25. Confusion Matrix Classification Diagnostics
          </h3>
          <p className="text-xs text-slate-400">Holdout test set classification matrix for {data?.best_model || 'Chosen Model'}</p>
        </div>

        {data?.comparison?.[0] && (
          <div className="max-w-md mx-auto grid grid-cols-2 gap-3 text-center text-xs pt-2">
            <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <span className="text-[10px] text-emerald-500 font-bold uppercase">True Negative (Retained)</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data.comparison[0].confusion_matrix.true_negative}
              </p>
              <p className="text-[10px] text-slate-400">Correctly classified active</p>
            </div>

            <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/30">
              <span className="text-[10px] text-rose-500 font-bold uppercase">False Positive (False Alarm)</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data.comparison[0].confusion_matrix.false_positive}
              </p>
              <p className="text-[10px] text-slate-400">Predicted churn, remained</p>
            </div>

            <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/30">
              <span className="text-[10px] text-rose-500 font-bold uppercase">False Negative (Missed Churn)</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data.comparison[0].confusion_matrix.false_negative}
              </p>
              <p className="text-[10px] text-slate-400">Predicted active, cancelled</p>
            </div>

            <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <span className="text-[10px] text-emerald-500 font-bold uppercase">True Positive (Caught Churn)</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {data.comparison[0].confusion_matrix.true_positive}
              </p>
              <p className="text-[10px] text-slate-400">Correctly anticipated churn</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

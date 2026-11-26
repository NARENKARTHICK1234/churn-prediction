import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Sparkles, 
  Users, 
  TrendingUp, 
  ShieldAlert, 
  DollarSign, 
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  Treemap, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { api } from '../services/api';
import { SegmentationData } from '../types';

interface CustomerSegmentationProps {
  datasetId: string;
}

export const CustomerSegmentation: React.FC<CustomerSegmentationProps> = ({ datasetId }) => {
  const [data, setData] = useState<SegmentationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSegments();
  }, [datasetId]);

  const fetchSegments = async () => {
    setLoading(true);
    try {
      const res = await api.getSegments(datasetId);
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
            <Layers className="w-6 h-6 text-primary" />
            Customer Behavioral Segmentation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Rule-based cohort taxonomy paired with unsupervised K-Means clustering and silhouette evaluation.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
          K-Means & Rule Taxonomy
        </div>
      </div>

      {/* Rule-Based Segments Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.rule_segments?.map((seg) => (
          <div key={seg.segment_name} className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">{seg.segment_name}</span>
              <span 
                className="w-3 h-3 rounded-full shrink-0" 
                style={{ backgroundColor: seg.color }}
              />
            </div>

            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {seg.customer_count.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400">{seg.percentage}% of subscriber base</p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Total MRR:</span>
                <span className="font-bold text-slate-800 dark:text-white">${seg.total_mrr.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Avg Tenure:</span>
                <span className="font-medium text-slate-800 dark:text-white">{seg.average_tenure} mo</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Avg Engagement:</span>
                <span className="font-medium text-slate-800 dark:text-white">{seg.average_engagement} / 100</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* K-Means Unsupervised Behavioral Clustering Section */}
      {data?.kmeans_clustering && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-accent" />
                K-Means Machine Learning Clustering (K={data.kmeans_clustering.n_clusters})
              </h3>
              <p className="text-xs text-slate-400">
                Clustered on normalized Tenure, Monthly Charges, Engagement Index, and CSAT Rating
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Silhouette Score:</span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 font-mono font-bold">
                {data.kmeans_clustering.silhouette_score} (Good Clustering Separation)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {data.kmeans_clustering.cluster_profiles?.map((cl) => (
              <div key={cl.cluster_id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <p className="font-bold text-slate-900 dark:text-white">{cl.label}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-primary">{cl.customer_count.toLocaleString()}</span>
                  <span className="text-slate-400">({cl.percentage}%)</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  <span>Churn Rate: </span>
                  <span className={`font-bold ${cl.churn_rate > 35 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {cl.churn_rate}%
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700 leading-relaxed">
                  {cl.key_traits}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

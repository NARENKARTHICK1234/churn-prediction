import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  Trash2, 
  Sparkles, 
  Database,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { DatasetItem, ValidationInfo } from '../types';

interface DatasetManagementProps {
  datasets: DatasetItem[];
  activeDatasetId: string;
  onSelectDataset: (id: string) => void;
  onRefreshDatasets: () => void;
  onExploreDashboard: () => void;
}

export const DatasetManagement: React.FC<DatasetManagementProps> = ({
  datasets,
  activeDatasetId,
  onSelectDataset,
  onRefreshDatasets,
  onExploreDashboard
}) => {
  const [uploading, setUploading] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activeDatasetId) {
      loadSummary(activeDatasetId);
    }
  }, [activeDatasetId]);

  const loadSummary = async (id: string) => {
    try {
      const res = await api.getDatasetSummary(id);
      setSummary(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', file.name.replace(/\.[^/.]+$/, ""));

    try {
      const res = await api.uploadDataset(formData);
      if (res.dataset_id) {
        setSuccessMsg(`Dataset '${res.name}' uploaded successfully (${res.row_count.toLocaleString()} rows).`);
        onRefreshDatasets();
        onSelectDataset(res.dataset_id);
      } else {
        setUploadError(res.detail || 'Upload failed. Please check file format.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error uploading file.');
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    setUploadError(null);
    try {
      const res = await api.loadSample();
      setSuccessMsg("Loaded 5,000-record benchmark dataset.");
      onRefreshDatasets();
      onSelectDataset(res.dataset_id);
    } catch (err) {
      setUploadError("Failed to load sample dataset.");
    } finally {
      setLoadingSample(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this dataset?")) return;
    try {
      await api.deleteDataset(id);
      onRefreshDatasets();
    } catch (err) {
      console.error(err);
    }
  };

  const validation: ValidationInfo = summary?.validation;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-6 h-6 text-primary" />
            Dataset Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Ingest custom customer CSV, Excel, or JSON files. Automated preprocessing preserves original raw records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleLoadSample}
            disabled={loadingSample}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loadingSample ? 'Loading 5K Sample...' : 'Reset 5K Sample Dataset'}</span>
          </button>
          <button
            onClick={onExploreDashboard}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary-dark text-white shadow-sm transition-all"
          >
            <span>Open Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {uploadError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-850 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary transition-all text-center">
        <input
          type="file"
          id="file-upload"
          accept=".csv,.xlsx,.xls,.json"
          onChange={handleFileUpload}
          className="hidden"
          disabled={uploading}
        />
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <UploadCloud className={`w-7 h-7 ${uploading ? 'animate-bounce' : ''}`} />
          </div>
          <div>
            <p className="text-base font-bold text-slate-800 dark:text-white">
              {uploading ? 'Processing & Validating Dataset...' : 'Click to Upload or Drag and Drop'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports CSV, Excel (.xlsx, .xls), and JSON (Up to 25 MB)
            </p>
          </div>
          <span className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            Browse Computer
          </span>
        </label>
      </div>

      {/* Available Datasets Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Available Datasets Catalog</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                <th className="py-2.5 px-3">Dataset Name</th>
                <th className="py-2.5 px-3">Records</th>
                <th className="py-2.5 px-3">Columns</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {datasets.map((ds) => {
                const isSelected = ds.id === activeDatasetId;
                return (
                  <tr key={ds.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''}`}>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{ds.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{ds.filename}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                      {ds.row_count ? ds.row_count.toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-3 px-3 text-slate-500">{ds.col_count || 'N/A'}</td>
                    <td className="py-3 px-3">
                      {ds.is_sample ? (
                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-500/10 text-emerald-500">
                          Synthetic Sample
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-primary/10 text-primary">
                          User Upload
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-emerald-500 font-bold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active Selected
                        </span>
                      ) : (
                        <button
                          onClick={() => onSelectDataset(ds.id)}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Select Dataset
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/api/datasets/${ds.id}/export?format=csv`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Download CSV"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        {!ds.is_sample && (
                          <button
                            onClick={() => handleDelete(ds.id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-500/10"
                            title="Delete dataset"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dataset Validation & Inspection Details */}
      {validation && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Dataset Quality & Health
            </h4>
            <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Validation Status:</span>
                <span className="font-bold text-emerald-500">Passed Preprocessing</span>
              </div>
              <div className="flex justify-between">
                <span>Total Rows:</span>
                <span className="font-mono font-bold">{validation.row_count.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Duplicate Records:</span>
                <span className="font-mono">{validation.duplicate_count}</span>
              </div>
              <div className="flex justify-between">
                <span>Missing Values (Imputed):</span>
                <span className="font-mono">{validation.total_nulls}</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Churn Class Distribution</h4>
            <div className="text-xs space-y-2">
              {Object.entries(validation.churn_distribution || {}).map(([cls, cnt]) => (
                <div key={cls} className="flex justify-between items-center">
                  <span className="font-medium text-slate-600 dark:text-slate-300">{cls}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {cnt.toLocaleString()} ({Math.round((cnt / validation.row_count) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Detected Ingestion Columns</h4>
            <div className="max-h-32 overflow-y-auto text-xs space-y-1">
              {validation.columns?.map(c => (
                <div key={c} className="text-slate-500 dark:text-slate-400 font-mono text-[11px] truncate">
                  • {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

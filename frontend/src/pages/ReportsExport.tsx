import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  ExternalLink, 
  CheckCircle2, 
  ShieldAlert,
  Info
} from 'lucide-react';
import { api } from '../services/api';

interface ReportsExportProps {
  datasetId: string;
}

export const ReportsExport: React.FC<ReportsExportProps> = ({ datasetId }) => {
  const [reportData, setReportData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [datasetId]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.getReport(datasetId);
      setReportData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReport = () => {
    if (!reportData?.html_report) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(reportData.html_report);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleDownloadJson = () => {
    if (!reportData) return;
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `churniq_report_${datasetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Executive Reports & Data Export Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generated audit-grade reports containing computed executive KPIs, risk summaries, and methodology limitations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePrintReport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Printable / PDF View</span>
          </button>
          <button
            onClick={handleDownloadJson}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Report</span>
          </button>
        </div>
      </div>

      {/* Export Raw Data Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <a
          href={`/api/datasets/${datasetId}/export?format=csv`}
          className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-primary transition-all flex items-center justify-between group"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Spreadsheet</span>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">Export CSV Table</h4>
            <p className="text-[11px] text-slate-400 mt-1">Compatible with Excel & Tableau</p>
          </div>
          <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
            <Download className="w-5 h-5" />
          </div>
        </a>

        <a
          href={`/api/datasets/${datasetId}/export?format=xlsx`}
          className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-500 transition-all flex items-center justify-between group"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Microsoft Office</span>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">Export Excel (.XLSX)</h4>
            <p className="text-[11px] text-slate-400 mt-1">Native multi-sheet workbook</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
            <Download className="w-5 h-5" />
          </div>
        </a>

        <a
          href={`/api/datasets/${datasetId}/export?format=json`}
          className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-accent transition-all flex items-center justify-between group"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Raw Format</span>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">Export JSON Records</h4>
            <p className="text-[11px] text-slate-400 mt-1">Direct REST payload format</p>
          </div>
          <div className="p-3 rounded-xl bg-accent/10 text-accent group-hover:scale-110 transition-transform">
            <Download className="w-5 h-5" />
          </div>
        </a>
      </div>

      {/* Executive Brief Preview */}
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div>
          <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Preview</span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            {reportData?.title || 'Executive Customer Retention Brief'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Generated dynamically: {reportData?.generated_at}</p>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
          <p className="font-semibold text-slate-900 dark:text-white text-sm">Executive Overview</p>
          <p>{reportData?.executive_summary}</p>
        </div>

        {/* Limitations & Integrity */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-4 h-4 text-accent" />
            Methodological Disclosures & Analysis Limitations
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {reportData?.limitations?.map((lim: string, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 leading-relaxed">
                • {lim}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

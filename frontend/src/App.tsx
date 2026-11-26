import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { Navbar } from './components/Layout/Navbar';
import { LandingPage } from './pages/LandingPage';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { DatasetManagement } from './pages/DatasetManagement';
import { CustomerAnalytics } from './pages/CustomerAnalytics';
import { ChurnAnalysis } from './pages/ChurnAnalysis';
import { EngagementAnalytics } from './pages/EngagementAnalytics';
import { CustomerSegmentation } from './pages/CustomerSegmentation';
import { ChurnPrediction } from './pages/ChurnPrediction';
import { RetentionStrategies } from './pages/RetentionStrategies';
import { VisualAnalytics } from './pages/VisualAnalytics';
import { ModelPerformance } from './pages/ModelPerformance';
import { ReportsExport } from './pages/ReportsExport';
import { ActivityHistory } from './pages/ActivityHistory';
import { Settings } from './pages/Settings';
import { api } from './services/api';
import { DatasetItem } from './types';
import { ShieldCheck, Sparkles, Activity } from 'lucide-react';

export function App() {
  const [activePage, setActivePage] = useState<string>('landing');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  
  // Datasets
  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [activeDatasetId, setActiveDatasetId] = useState<string>('sample-churniq-5000');

  // Expose global navigation for deep linking inside pages
  useEffect(() => {
    (window as any).setActivePage = setActivePage;
  }, []);

  // Theme synchronization
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load initial datasets list
  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await api.getDatasets();
      if (Array.isArray(res) && res.length > 0) {
        setDatasets(res);
        if (!activeDatasetId || !res.find(d => d.id === activeDatasetId)) {
          setActiveDatasetId(res[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load datasets:', err);
    }
  };

  const handleSelectDataset = (id: string) => {
    setActiveDatasetId(id);
  };

  const handleExportReport = () => {
    setActivePage('reports');
  };

  return (
    <div className={`min-h-screen relative font-sans transition-colors duration-300 ${
      darkMode ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC] text-slate-800'
    }`}>
      {/* Dynamic Ambient Background Aurora Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {darkMode ? (
          <>
            <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-indigo-600/15 blur-[140px] animate-pulse-glow" />
            <div className="absolute top-1/3 -right-32 w-[550px] h-[550px] rounded-full bg-cyan-500/10 blur-[130px] animate-pulse-glow" style={{ animationDelay: '3s' }} />
            <div className="absolute -bottom-32 left-1/3 w-[650px] h-[650px] rounded-full bg-emerald-500/8 blur-[150px] animate-pulse-glow" style={{ animationDelay: '5s' }} />
            <div className="absolute inset-0 bg-grid-mesh opacity-50" />
            <div className="absolute inset-0 bg-radial-gradient-dark" />
          </>
        ) : (
          <>
            <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-indigo-400/10 blur-[120px]" />
            <div className="absolute top-1/3 -right-32 w-[450px] h-[450px] rounded-full bg-blue-300/12 blur-[120px]" />
            <div className="absolute -bottom-32 left-1/3 w-[550px] h-[550px] rounded-full bg-emerald-300/10 blur-[130px]" />
            <div className="absolute inset-0 bg-grid-mesh-light opacity-60" />
          </>
        )}
      </div>

      {/* If Landing Page is active, render full bleed landing page */}
      {activePage === 'landing' ? (
        <div className="relative z-10">
          <LandingPage
            onExploreDashboard={() => setActivePage('overview')}
            onTrySample={() => {
              api.loadSample().then(() => {
                fetchDatasets();
                setActivePage('overview');
              });
            }}
            onGoToPrediction={() => setActivePage('prediction')}
          />
        </div>
      ) : (
        <div className="flex relative z-10">
          {/* Sidebar */}
          <Sidebar
            activePage={activePage}
            setActivePage={setActivePage}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />

          {/* Main Area */}
          <div className={`flex-1 min-h-screen transition-all duration-300 ${sidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
            {/* Navbar */}
            <Navbar
              datasets={datasets}
              activeDatasetId={activeDatasetId}
              onSelectDataset={handleSelectDataset}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              onExportReport={handleExportReport}
              sidebarCollapsed={sidebarCollapsed}
              onOpenLanding={() => setActivePage('landing')}
              onQuickPredict={() => setActivePage('prediction')}
            />

            {/* Page Content Body */}
            <main className="p-6 pt-22 max-w-7xl mx-auto space-y-6">
              {/* Subtle Top Breadcrumb & Live Health Telemetry */}
              <div className="flex items-center justify-between pb-1 border-b border-white/5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Platform</span>
                  <span className="text-slate-600">/</span>
                  <span className="text-primary font-semibold capitalize">{activePage.replace('-', ' ')}</span>
                </div>
                <div className="flex items-center gap-4 hidden sm:flex">
                  <span className="flex items-center gap-1.5 text-emerald-500 dark:text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    AI Prediction Engine Online
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400">Latency: <strong className="text-slate-200">12ms</strong></span>
                </div>
              </div>

              {activePage === 'overview' && (
                <OverviewDashboard
                  datasetId={activeDatasetId}
                  onNavigate={setActivePage}
                  onExportReport={handleExportReport}
                />
              )}

              {activePage === 'dataset' && (
                <DatasetManagement
                  datasets={datasets}
                  activeDatasetId={activeDatasetId}
                  onSelectDataset={handleSelectDataset}
                  onRefreshDatasets={fetchDatasets}
                  onExploreDashboard={() => setActivePage('overview')}
                />
              )}

              {activePage === 'customers' && (
                <CustomerAnalytics datasetId={activeDatasetId} />
              )}

              {activePage === 'churn' && (
                <ChurnAnalysis datasetId={activeDatasetId} />
              )}

              {activePage === 'engagement' && (
                <EngagementAnalytics datasetId={activeDatasetId} />
              )}

              {activePage === 'segmentation' && (
                <CustomerSegmentation datasetId={activeDatasetId} />
              )}

              {activePage === 'prediction' && (
                <ChurnPrediction datasetId={activeDatasetId} />
              )}

              {activePage === 'retention' && (
                <RetentionStrategies datasetId={activeDatasetId} />
              )}

              {activePage === 'visuals' && (
                <VisualAnalytics datasetId={activeDatasetId} />
              )}

              {activePage === 'models' && (
                <ModelPerformance datasetId={activeDatasetId} />
              )}

              {activePage === 'reports' && (
                <ReportsExport datasetId={activeDatasetId} />
              )}

              {activePage === 'history' && (
                <ActivityHistory />
              )}

              {activePage === 'settings' && (
                <Settings darkMode={darkMode} setDarkMode={setDarkMode} />
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}

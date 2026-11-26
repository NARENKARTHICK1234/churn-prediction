import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  X, 
  Calendar, 
  DollarSign, 
  Activity, 
  Clock, 
  AlertTriangle,
  Award
} from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { api } from '../services/api';
import { CustomerRecord } from '../types';

interface CustomerAnalyticsProps {
  datasetId: string;
}

export const CustomerAnalytics: React.FC<CustomerAnalyticsProps> = ({ datasetId }) => {
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFiltered, setTotalFiltered] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [contractFilter, setContractFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Profile Modal
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<any | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [datasetId, page, planFilter, contractFilter, statusFilter]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params: any = { page, page_size: 15 };
      if (search) params.search = search;
      if (planFilter) params.plan = planFilter;
      if (contractFilter) params.contract = contractFilter;
      if (statusFilter) params.churn_status = statusFilter;

      const res = await api.getCustomers(datasetId, params);
      setCustomers(res.customers || []);
      setTotalPages(res.total_pages || 1);
      setTotalFiltered(res.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  const handleOpenProfile = async (id: string) => {
    setSelectedCustomerId(id);
    setLoadingProfile(true);
    try {
      const res = await api.getCustomerProfile(datasetId, id);
      setProfileData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Customer Analytics & 360° Profiles
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, and inspect subscriber usage patterns, support history, and retention timelines.
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing <span className="text-primary font-bold">{totalFiltered.toLocaleString()}</span> subscribers
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID or customer name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-4 py-2 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Plan Filter */}
          <select
            value={planFilter}
            onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}
            className="text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="">All Plans</option>
            <option value="Basic">Basic</option>
            <option value="Standard">Standard</option>
            <option value="Premium">Premium</option>
            <option value="Enterprise">Enterprise</option>
          </select>

          {/* Contract Filter */}
          <select
            value={contractFilter}
            onChange={(e) => { setContractFilter(e.target.value); setPage(1); }}
            className="text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="">All Contracts</option>
            <option value="Month-to-Month">Month-to-Month</option>
            <option value="One-Year">One-Year</option>
            <option value="Two-Year">Two-Year</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Churned">Churned</option>
          </select>
        </div>
      </div>

      {/* Customer Records Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Plan</th>
                <th className="py-2.5 px-3">Tenure</th>
                <th className="py-2.5 px-3">Monthly Spend</th>
                <th className="py-2.5 px-3">Contract</th>
                <th className="py-2.5 px-3">Engagement</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading customer records...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No matching customer records found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.Customer_ID} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-medium text-slate-500">{c.Customer_ID}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      <div>{c.Customer_Name}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{c.Location || 'San Francisco, CA'}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded font-medium text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {c.Subscription_Plan}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{c.Tenure_Months} mo</td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">${c.Monthly_Charges}/mo</td>
                    <td className="py-3 px-3 text-slate-500">{c.Contract_Type}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${c.Engagement_Score >= 75 ? 'text-retention' : c.Engagement_Score >= 50 ? 'text-accent' : c.Engagement_Score >= 25 ? 'text-warning' : 'text-churn'}`}>
                          {c.Engagement_Score}
                        </span>
                        <div className="w-12 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${c.Engagement_Score}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        c.Churn_Status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {c.Churn_Status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleOpenProfile(c.Customer_ID)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-primary hover:text-white text-slate-600 dark:text-slate-300 transition-colors font-medium text-[11px]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Profile</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 360 Customer Profile Modal */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
            <button
              onClick={() => setSelectedCustomerId(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {loadingProfile || !profileData ? (
              <div className="py-16 text-center text-slate-400 text-xs">
                Loading customer 360 profile...
              </div>
            ) : (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-primary/20 shrink-0">
                    {profileData.customer.Customer_Name?.charAt(0) || 'C'}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {profileData.customer.Customer_Name}
                    </h2>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      {profileData.customer.Customer_ID} • {profileData.customer.Location || 'San Francisco, CA'} • {profileData.customer.Gender || 'Not Specified'}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        profileData.customer.Churn_Status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {profileData.customer.Churn_Status}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold text-[10px]">
                        {profileData.customer.Subscription_Plan} Plan
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        ${profileData.customer.Monthly_Charges}/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* Behavioral Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Tenure</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{profileData.customer.Tenure_Months} Months</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Engagement</p>
                    <p className="text-sm font-bold text-accent mt-0.5">{profileData.customer.Engagement_Score}/100</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">CSAT Rating</p>
                    <p className="text-sm font-bold text-emerald-500 mt-0.5">{profileData.customer.Customer_Satisfaction_Score}/5.0</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Payment Failures</p>
                    <p className="text-sm font-bold text-rose-500 mt-0.5">{profileData.customer.Payment_Failures || 0}</p>
                  </div>
                </div>

                {/* Radar Behavioral Chart */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Behavioral Profile Matrix</h4>
                  <div className="h-56 bg-slate-50 dark:bg-slate-800/30 rounded-2xl p-2 border border-slate-100 dark:border-slate-800">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={profileData.radar_profile}>
                        <PolarGrid stroke="#334155" opacity={0.4} />
                        <PolarAngleAxis dataKey="metric" stroke="#94A3B8" fontSize={10} />
                        <PolarRadiusAxis stroke="#64748B" domain={[0, 100]} />
                        <Radar dataKey="value" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.4} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Event Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Customer Lifecycle Timeline</h4>
                  <div className="space-y-3">
                    {profileData.timeline?.map((ev: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 text-xs">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{ev.event}</p>
                          <p className="text-[10px] text-slate-400">{ev.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const API_BASE = '/api';

export const api = {
  // Datasets
  getDatasets: async () => {
    const res = await fetch(`${API_BASE}/datasets`);
    return res.json();
  },
  loadSample: async () => {
    const res = await fetch(`${API_BASE}/datasets/sample`, { method: 'POST' });
    return res.json();
  },
  uploadDataset: async (formData: FormData) => {
    const res = await fetch(`${API_BASE}/datasets/upload`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },
  getDatasetSummary: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/summary`);
    return res.json();
  },
  getCustomers: async (id: string, params: Record<string, any> = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/datasets/${id}/customers?${query}`);
    return res.json();
  },
  deleteDataset: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}`, { method: 'DELETE' });
    return res.json();
  },

  // Analytics
  getChurnAnalysis: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/churn-analysis`);
    return res.json();
  },
  getEngagement: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/engagement`);
    return res.json();
  },
  getSegments: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/segments`);
    return res.json();
  },
  getVisualizations: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/visualizations`);
    return res.json();
  },
  getRevenueAnalysis: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/revenue-analysis`);
    return res.json();
  },

  // Machine Learning
  trainModels: async (datasetId: string) => {
    const res = await fetch(`${API_BASE}/models/train?dataset_id=${datasetId}`, { method: 'POST' });
    return res.json();
  },
  getModelPerformance: async (datasetId?: string) => {
    const res = await fetch(`${API_BASE}/models/performance?dataset_id=${datasetId || 'sample-churniq-5000'}`);
    return res.json();
  },
  predictCustomer: async (payload: any) => {
    const res = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  // Retention
  getRecommendations: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/recommendations`);
    return res.json();
  },
  getHighRiskCustomers: async (id: string, limit: number = 50) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/high-risk-customers?limit=${limit}`);
    return res.json();
  },
  simulateRetention: async (payload: any) => {
    const res = await fetch(`${API_BASE}/simulate-retention`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  // Reports, Profiles, Audit, Settings
  getReport: async (id: string) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/report`);
    return res.json();
  },
  getCustomerProfile: async (datasetId: string, customerId: string) => {
    const res = await fetch(`${API_BASE}/datasets/${datasetId}/customer-profile/${customerId}`);
    return res.json();
  },
  getActivityHistory: async (limit: number = 50) => {
    const res = await fetch(`${API_BASE}/activity-history?limit=${limit}`);
    return res.json();
  },
  getSettings: async () => {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
  },
  updateSettings: async (settings: any) => {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    return res.json();
  }
};

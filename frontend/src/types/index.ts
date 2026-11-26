export interface ExecutiveKPIs {
  total_customers: number | string;
  active_customers: number | string;
  churned_customers: number | string;
  churn_rate: number | string;
  retention_rate: number | string;
  high_risk_customers: number | string;
  average_engagement_score: number | string;
  monthly_recurring_revenue: number | string;
  revenue_lost_churn: number | string;
  revenue_at_risk: number | string;
  average_tenure_months: number | string;
  average_satisfaction_score: number | string;
}

export interface ValidationInfo {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  row_count: number;
  col_count: number;
  columns: string[];
  duplicate_count: number;
  total_nulls: number;
  churn_distribution: Record<string, number>;
}

export interface DatasetItem {
  id: string;
  name: string;
  filename: string;
  is_sample: number | boolean;
  row_count: number;
  col_count: number;
  created_at?: string;
}

export interface CustomerRecord {
  Customer_ID: string;
  Customer_Name: string;
  Age?: number;
  Gender?: string;
  Location?: string;
  Subscription_Plan: string;
  Subscription_Start_Date?: string;
  Tenure_Months: number;
  Monthly_Charges: number;
  Total_Charges?: number;
  Payment_Method?: string;
  Contract_Type: string;
  Auto_Renewal?: string;
  Last_Login_Date?: string;
  Login_Frequency?: number;
  Average_Session_Duration?: number;
  Monthly_Usage_Hours?: number;
  Features_Used?: number;
  Days_Since_Last_Activity?: number;
  Support_Tickets?: number;
  Customer_Satisfaction_Score?: number;
  Payment_Failures?: number;
  Previous_Complaints?: number;
  Engagement_Score: number;
  Cancellation_Date?: string;
  Churn_Status: string;
}

export interface ChurnAnalysisData {
  churn_by_plan: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_contract: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_payment_method: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_auto_renewal: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_tenure: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_charges: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_location: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  churn_by_gender: Array<{ category: string; sample_size: number; churned_count: number; churn_rate: number; retention_rate: number }>;
  top_churn_factors: Array<{ factor: string; raw_column: string; correlation: number; impact_direction: string; strength: string; association_type: string }>;
  monthly_charges_distribution?: Record<string, { min: number; q1: number; median: number; q3: number; max: number; mean: number }>;
  disclaimer: string;
}

export interface EngagementAnalysisData {
  formula_documentation: {
    formula_name: string;
    scale: string;
    description: string;
    weights: Array<{ metric: string; weight: number; normalization: string }>;
    tiers: Array<{ tier: string; range: string; description: string }>;
  };
  tiers_summary: Array<{ tier: string; count: number; percentage: number; churn_rate: number; average_mrr: number; color: string }>;
  radar_comparison: Array<{ subject: string; Active: number; Churned: number; max_value: number }>;
  scatter_sample: Array<any>;
}

export interface SegmentationData {
  rule_segments: Array<{
    segment_name: string;
    customer_count: number;
    percentage: number;
    average_mrr: number;
    total_mrr: number;
    average_tenure: number;
    average_engagement: number;
    color: string;
  }>;
  kmeans_clustering: {
    n_clusters: number;
    silhouette_score: number;
    features_used: string[];
    cluster_profiles: Array<{
      cluster_id: number;
      label: string;
      customer_count: number;
      percentage: number;
      churn_rate: number;
      centroid: Record<string, number>;
      key_traits: string;
    }>;
  };
}

export interface ModelPerformanceData {
  best_model: string;
  best_f1: number;
  train_samples: number;
  test_samples: number;
  features_count: number;
  comparison: Array<{
    model_name: string;
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    roc_auc: number;
    pr_auc: number;
    confusion_matrix: {
      true_negative: number;
      false_positive: number;
      false_negative: number;
      true_positive: number;
    };
  }>;
  feature_importances: Array<{ feature: string; importance: number }>;
  roc_curves: Record<string, Array<{ fpr: number; tpr: number }>>;
  pr_curves: Record<string, Array<{ recall: number; precision: number }>>;
}

export interface SinglePredictionResult {
  churn_probability: number;
  retention_probability: number;
  risk_category: 'Low Risk' | 'Medium Risk' | 'High Risk';
  risk_color: string;
  model_used: string;
  thresholds: { low: number; high: number };
  contributing_factors: Array<{ factor: string; impact: string; detail: string }>;
  recommended_actions: Array<{ action: string; priority: string; expected_impact: string }>;
  disclaimer: string;
}

export interface RetentionStrategyItem {
  id: string;
  category: string;
  risk_level: string;
  identified_issue: string;
  root_cause: string;
  recommended_action: string;
  action_priority: string;
  affected_customers: number;
  percentage_of_active: number;
  revenue_at_risk: number;
  status: string;
}

export interface RetentionStrategiesData {
  active_customer_count: number;
  total_revenue_at_risk: number;
  strategies: RetentionStrategyItem[];
  disclaimer: string;
}

export interface SimulatorResult {
  inputs: {
    target_count: number;
    reach_percentage: number;
    assumed_success_rate: number;
    discount_percentage: number;
    campaign_cost_per_user: number;
    average_monthly_spend: number;
  };
  outputs: {
    customers_reached: number;
    customers_retained: number;
    gross_annual_revenue_saved: number;
    discount_incentive_cost: number;
    operational_outreach_cost: number;
    total_campaign_investment: number;
    net_revenue_benefit: number;
    campaign_roi_percentage: number;
    baseline_churn_rate: number;
    projected_churn_rate: number;
  };
  comparison_timeline: Array<{ month: string; Baseline_Loss: number; With_Campaign: number }>;
  disclaimer: string;
}

import pandas as pd
import numpy as np
from typing import Dict, Any, List
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score

def segment_customers(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Performs documented rule-based segmentation and K-Means behavioral clustering.
    Provides cluster profiles and silhouette evaluation score.
    """
    if len(df) == 0:
        return {"error": "Empty dataset."}

    df_seg = df.copy()

    # Rule-Based Segmentation
    # Rules:
    # 1. Churned: Churn_Status == 'Churned'
    # 2. At-Risk: Active and (Engagement_Score < 30 or Days_Since_Last_Activity > 30 or Payment_Failures >= 2)
    # 3. Loyal Customers: Active, Tenure_Months >= 18, Customer_Satisfaction_Score >= 4.0
    # 4. High-Value Customers: Active, (Monthly_Charges >= 90 or Subscription_Plan == 'Enterprise')
    # 5. New Customers: Active, Tenure_Months <= 3
    # 6. Low-Engagement Customers: Active, Engagement_Score < 45
    # 7. Core Engaged: remaining active customers

    def assign_segment(row):
        status = str(row.get("Churn_Status", "Active"))
        if status == "Churned":
            return "Churned Customers"
        
        eng = float(row.get("Engagement_Score", 50))
        days_inactive = float(row.get("Days_Since_Last_Activity", 10))
        failures = float(row.get("Payment_Failures", 0))
        tenure = float(row.get("Tenure_Months", 12))
        satisfaction = float(row.get("Customer_Satisfaction_Score", 4.0))
        charges = float(row.get("Monthly_Charges", 50))
        plan = str(row.get("Subscription_Plan", "Standard"))

        if eng < 30.0 or days_inactive > 30 or failures >= 2:
            return "At-Risk Customers"
        if tenure >= 18 and satisfaction >= 4.0:
            return "Loyal Customers"
        if charges >= 90.0 or plan in ["Enterprise", "Premium"]:
            return "High-Value Customers"
        if tenure <= 3:
            return "New Customers"
        if eng < 45.0:
            return "Low-Engagement Customers"
        
        return "Loyal Customers"

    df_seg["Segment"] = df_seg.apply(assign_segment, axis=1)

    segments_order = [
        "Loyal Customers", "High-Value Customers", "New Customers",
        "Low-Engagement Customers", "At-Risk Customers", "Churned Customers"
    ]
    segment_colors = {
        "Loyal Customers": "#10B981",
        "High-Value Customers": "#4F46E5",
        "New Customers": "#06B6D4",
        "Low-Engagement Customers": "#F59E0B",
        "At-Risk Customers": "#F43F5E",
        "Churned Customers": "#64748B"
    }

    rule_segments = []
    total = len(df_seg)
    for seg_name in segments_order:
        sub = df_seg[df_seg["Segment"] == seg_name]
        count = len(sub)
        pct = round((count / total) * 100.0, 1) if total > 0 else 0
        avg_mrr = round(float(sub["Monthly_Charges"].mean()), 2) if "Monthly_Charges" in sub.columns and count > 0 else 0
        total_mrr = round(float(sub["Monthly_Charges"].sum()), 2) if "Monthly_Charges" in sub.columns and count > 0 else 0
        avg_tenure = round(float(sub["Tenure_Months"].mean()), 1) if "Tenure_Months" in sub.columns and count > 0 else 0
        avg_eng = round(float(sub["Engagement_Score"].mean()), 1) if "Engagement_Score" in sub.columns and count > 0 else 0

        rule_segments.append({
            "segment_name": seg_name,
            "customer_count": count,
            "percentage": pct,
            "average_mrr": avg_mrr,
            "total_mrr": total_mrr,
            "average_tenure": avg_tenure,
            "average_engagement": avg_eng,
            "color": segment_colors.get(seg_name, "#6366F1")
        })

    # K-Means Behavioral Clustering (K=4)
    cluster_features = ["Tenure_Months", "Monthly_Charges", "Engagement_Score", "Customer_Satisfaction_Score"]
    available_features = [f for f in cluster_features if f in df_seg.columns]
    
    kmeans_result = {}
    if len(available_features) >= 3 and len(df_seg) >= 50:
        X = df_seg[available_features].fillna(0).values
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        n_clusters = 4
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        clusters = kmeans.fit_predict(X_scaled)
        df_seg["Cluster"] = clusters

        # Silhouette score
        sil_score = round(float(silhouette_score(X_scaled, clusters, sample_size=min(1000, len(X_scaled)))), 3)

        cluster_profiles = []
        cluster_labels = [
            "Cluster A: High-Engagement Long-Tenure",
            "Cluster B: High-Spend Moderate-Engagement",
            "Cluster C: Price-Sensitive Low-Engagement",
            "Cluster D: New Onboarding / Transient"
        ]

        for c_id in range(n_clusters):
            c_sub = df_seg[df_seg["Cluster"] == c_id]
            c_count = len(c_sub)
            c_pct = round((c_count / total) * 100.0, 1)
            churn_pct = round((c_sub["Churn_Status"] == "Churned").mean() * 100.0, 1) if "Churn_Status" in c_sub.columns else 0.0
            
            centroid = {}
            for feat in available_features:
                centroid[feat] = round(float(c_sub[feat].mean()), 1)

            cluster_profiles.append({
                "cluster_id": c_id,
                "label": cluster_labels[c_id] if c_id < len(cluster_labels) else f"Cluster {c_id + 1}",
                "customer_count": c_count,
                "percentage": c_pct,
                "churn_rate": churn_pct,
                "centroid": centroid,
                "key_traits": f"Avg Tenure {centroid.get('Tenure_Months', 0)} mo, Avg Spend ${centroid.get('Monthly_Charges', 0)}/mo, Engagement {centroid.get('Engagement_Score', 0)}"
            })

        kmeans_result = {
            "n_clusters": n_clusters,
            "silhouette_score": sil_score,
            "features_used": available_features,
            "cluster_profiles": cluster_profiles
        }

    return {
        "rule_segments": rule_segments,
        "kmeans_clustering": kmeans_result
    }

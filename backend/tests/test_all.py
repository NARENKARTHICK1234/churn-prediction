import pytest
import os
import pandas as pd
from backend.app.services.data_generator import generate_sample_dataset, generate_monthly_history
from backend.app.services.data_processor import validate_dataset, clean_and_preprocess_dataset, calculate_executive_kpis
from backend.app.services.churn_analyzer import analyze_churn
from backend.app.services.engagement_analyzer import analyze_engagement
from backend.app.services.segmentation import segment_customers
from backend.app.services.ml_pipeline import train_and_compare_models
from backend.app.services.predictor import predict_single_customer
from backend.app.services.retention_engine import generate_retention_recommendations, get_high_risk_customers_table
from backend.app.services.simulator import simulate_retention_campaign
from backend.app.services.visualizer_data import build_all_visualizations

@pytest.fixture
def sample_df():
    # Use smaller subset for fast unit testing
    return generate_sample_dataset(n_samples=200, seed=42)

def test_data_generation(sample_df):
    assert len(sample_df) == 200
    assert "Customer_ID" in sample_df.columns
    assert "Churn_Status" in sample_df.columns
    assert "Monthly_Charges" in sample_df.columns
    assert set(sample_df["Churn_Status"].unique()).issubset({"Active", "Churned"})

def test_data_processor(sample_df):
    val = validate_dataset(sample_df)
    assert val["is_valid"] is True
    assert val["row_count"] == 200

    kpis = calculate_executive_kpis(sample_df)
    assert kpis["total_customers"] == 200
    assert kpis["churn_rate"] != "N/A"
    assert kpis["monthly_recurring_revenue"] != "N/A"

def test_churn_analyzer(sample_df):
    res = analyze_churn(sample_df)
    assert "churn_by_plan" in res
    assert len(res["churn_by_plan"]) > 0
    assert "top_churn_factors" in res
    assert len(res["top_churn_factors"]) > 0

def test_engagement_analyzer(sample_df):
    res = analyze_engagement(sample_df)
    assert "tiers_summary" in res
    assert len(res["tiers_summary"]) == 4
    assert "radar_comparison" in res

def test_segmentation(sample_df):
    res = segment_customers(sample_df)
    assert "rule_segments" in res
    assert len(res["rule_segments"]) == 6
    assert "kmeans_clustering" in res
    assert "silhouette_score" in res["kmeans_clustering"]

def test_ml_pipeline_and_prediction(sample_df):
    trained = train_and_compare_models(sample_df)
    assert "best_model" in trained
    assert "comparison" in trained
    assert len(trained["comparison"]) == 3
    assert "roc_curves" in trained

    pred = predict_single_customer({
        "Tenure_Months": 3,
        "Monthly_Charges": 110.0,
        "Contract_Type": "Month-to-Month",
        "Auto_Renewal": "No",
        "Engagement_Score": 22.0,
        "Days_Since_Last_Activity": 35,
        "Customer_Satisfaction_Score": 1.8,
        "Payment_Failures": 2
    })
    assert "churn_probability" in pred
    assert pred["risk_category"] == "High Risk"
    assert len(pred["contributing_factors"]) > 0
    assert len(pred["recommended_actions"]) > 0

def test_retention_and_simulator(sample_df):
    ret = generate_retention_recommendations(sample_df)
    assert "strategies" in ret
    assert len(ret["strategies"]) > 0

    high_risk = get_high_risk_customers_table(sample_df, limit=10)
    assert len(high_risk) <= 10

    sim = simulate_retention_campaign(sample_df, target_count=50, reach_percentage=80.0, assumed_success_rate=30.0)
    assert "outputs" in sim
    assert sim["outputs"]["customers_retained"] > 0

def test_visualizer_data(sample_df):
    hist = generate_monthly_history(seed=42)
    viz = build_all_visualizations(sample_df, hist)
    assert "donut_active_churn" in viz
    assert "monthly_churn_trends" in viz
    assert "treemap_data" in viz
    assert "sankey_data" in viz

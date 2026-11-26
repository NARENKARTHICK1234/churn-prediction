import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"

def test_datasets_endpoints():
    # 1. Load sample
    sample_res = client.post("/api/datasets/sample")
    assert sample_res.status_code == 200
    sample_data = sample_res.json()
    assert sample_data["status"] == "success"
    assert "dataset_id" in sample_data
    ds_id = sample_data["dataset_id"]

    # 2. List datasets
    list_res = client.get("/api/datasets")
    assert list_res.status_code == 200
    assert len(list_res.json()) > 0

    # 3. Summary
    sum_res = client.get(f"/api/datasets/{ds_id}/summary")
    assert sum_res.status_code == 200
    sum_data = sum_res.json()
    assert "kpis" in sum_data
    assert sum_data["kpis"]["total_customers"] == 5000

    # 4. Paginated customers
    cust_res = client.get(f"/api/datasets/{ds_id}/customers?page=1&page_size=10")
    assert cust_res.status_code == 200
    assert len(cust_res.json()["customers"]) == 10

def test_analytics_endpoints():
    ds_id = "sample-churniq-5000"
    
    churn_res = client.get(f"/api/datasets/{ds_id}/churn-analysis")
    assert churn_res.status_code == 200
    assert "top_churn_factors" in churn_res.json()

    eng_res = client.get(f"/api/datasets/{ds_id}/engagement")
    assert eng_res.status_code == 200
    assert "tiers_summary" in eng_res.json()

    seg_res = client.get(f"/api/datasets/{ds_id}/segments")
    assert seg_res.status_code == 200
    assert "rule_segments" in seg_res.json()

    viz_res = client.get(f"/api/datasets/{ds_id}/visualizations")
    assert viz_res.status_code == 200
    assert "donut_active_churn" in viz_res.json()

def test_ml_and_retention_endpoints():
    ds_id = "sample-churniq-5000"

    # ML Performance
    perf_res = client.get(f"/api/models/performance?dataset_id={ds_id}")
    assert perf_res.status_code == 200
    assert "best_model" in perf_res.json()

    # Predict single customer
    pred_res = client.post("/api/predict", json={
        "tenure_months": 4,
        "monthly_charges": 95.0,
        "contract_type": "Month-to-Month",
        "engagement_score": 25.0,
        "days_since_last_activity": 28,
        "customer_satisfaction_score": 2.0,
        "payment_failures": 2
    })
    assert pred_res.status_code == 200
    pred_data = pred_res.json()
    assert pred_data["risk_category"] == "High Risk"
    assert "churn_probability" in pred_data

    # Recommendations
    rec_res = client.get(f"/api/datasets/{ds_id}/recommendations")
    assert rec_res.status_code == 200
    assert "strategies" in rec_res.json()

    # Simulation
    sim_res = client.post("/api/simulate-retention", json={
        "dataset_id": ds_id,
        "target_count": 500,
        "reach_percentage": 85.0,
        "assumed_success_rate": 35.0
    })
    assert sim_res.status_code == 200
    assert "net_revenue_benefit" in sim_res.json()["outputs"]

def test_reports_and_settings_endpoints():
    ds_id = "sample-churniq-5000"

    rep_res = client.get(f"/api/datasets/{ds_id}/report")
    assert rep_res.status_code == 200
    assert "executive_summary" in rep_res.json()
    assert "html_report" in rep_res.json()

    settings_res = client.get("/api/settings")
    assert settings_res.status_code == 200

    update_res = client.post("/api/settings", json={
        "low_risk_threshold": 25.0,
        "high_risk_threshold": 75.0,
        "theme": "dark"
    })
    assert update_res.status_code == 200
    assert update_res.json()["settings"]["low_risk_threshold"] == 25.0

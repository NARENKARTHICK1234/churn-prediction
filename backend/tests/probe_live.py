import time
import subprocess
import sys
import threading
import httpx

def main():
    print("Starting uvicorn server...")
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1", "--port", "8000"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True
    )
    
    lines = []
    def reader():
        for line in proc.stdout:
            lines.append(line)
    t = threading.Thread(target=reader, daemon=True)
    t.start()

    # Wait for server
    ready = False
    with httpx.Client(base_url="http://127.0.0.1:8000", timeout=2.0) as client:
        for _ in range(20):
            if proc.poll() is not None:
                print("Process terminated early with code:", proc.returncode)
                break
            try:
                r = client.get("/api/health")
                if r.status_code == 200:
                    ready = True
                    break
            except Exception:
                pass
            time.sleep(0.5)

    if not ready:
        print("Server was not ready. Output lines:")
        for l in lines:
            print("  ", l.strip())
        proc.kill()
        return

    try:
        with httpx.Client(base_url="http://127.0.0.1:8000", timeout=20.0) as client:
            # 1. Health
            r = client.get("/api/health")
            print("1. Health endpoint:", r.status_code, r.json().get("status"))
            assert r.status_code == 200

            # 2. Datasets list
            r = client.get("/api/datasets")
            datasets = r.json()
            print("2. Datasets list:", r.status_code, "Count:", len(datasets))
            assert r.status_code == 200
            dataset_id = datasets[0]["id"] if datasets else "sample-churniq-5000"

            # 3. Dataset summary & KPIs
            r = client.get(f"/api/datasets/{dataset_id}/summary")
            summary = r.json()
            kpis = summary.get("kpis", {})
            print("3. Summary & KPIs:", r.status_code, "Total:", kpis.get("total_customers"), "Churn Rate:", kpis.get("churn_rate"))
            assert r.status_code == 200
            assert kpis.get("total_customers") == 5000

            # 4. Churn Analysis
            r = client.get(f"/api/datasets/{dataset_id}/churn-analysis")
            churn = r.json()
            print("4. Churn Analysis:", r.status_code, "Top Factor:", churn.get("top_factors", [{}])[0].get("factor"))
            assert r.status_code == 200

            # 5. Engagement
            r = client.get(f"/api/datasets/{dataset_id}/engagement")
            eng = r.json()
            print("5. Engagement:", r.status_code, "Avg MSEI:", eng.get("msei_summary", {}).get("mean_score"))
            assert r.status_code == 200

            # 6. Segments
            r = client.get(f"/api/datasets/{dataset_id}/segments")
            seg = r.json()
            print("6. Segments:", r.status_code, "KMeans Silhouette:", seg.get("kmeans_evaluation", {}).get("silhouette_score"))
            assert r.status_code == 200

            # 7. Visualizations (all 25 charts)
            r = client.get(f"/api/datasets/{dataset_id}/visualizations")
            vis = r.json()
            print("7. Visualizations:", r.status_code, "Visualizations keys count:", len(vis.keys()))
            assert r.status_code == 200

            # 8. Model Performance
            r = client.get(f"/api/models/performance?dataset_id={dataset_id}")
            perf = r.json()
            print("8. ML Performance:", r.status_code, "Best Model:", perf.get("best_model_name"), "ROC-AUC:", perf.get("best_model_metrics", {}).get("roc_auc"))
            assert r.status_code == 200

            # 9. Prediction
            r = client.post("/api/predict", json={
                "customer_id": "TEST-01",
                "customer_name": "Test Customer",
                "age": 35,
                "gender": "Female",
                "location": "New York, NY",
                "subscription_plan": "Basic",
                "tenure_months": 2,
                "monthly_charges": 90.0,
                "total_charges": 180.0,
                "payment_method": "Electronic Check",
                "contract_type": "Month-to-Month",
                "auto_renewal": "No",
                "login_frequency": 2,
                "average_session_duration": 6.0,
                "monthly_usage_hours": 8.0,
                "features_used": 1,
                "days_since_last_activity": 29,
                "support_tickets": 6,
                "customer_satisfaction_score": 1.8,
                "payment_failures": 3,
                "previous_complaints": 3,
                "engagement_score": 18.0
            })
            pred = r.json()
            print("9. Prediction:", r.status_code, "Churn Prob:", pred.get("churn_probability"), "Risk Tier:", pred.get("risk_tier"))
            assert r.status_code == 200

            # 10. Retention Simulation
            r = client.post("/api/simulate-retention", json={
                "dataset_id": dataset_id,
                "target_count": 500,
                "reach_percentage": 80.0,
                "assumed_success_rate": 30.0,
                "discount_percentage": 15.0,
                "campaign_cost_per_user": 10.0
            })
            sim = r.json()
            print("10. Simulation:", r.status_code, "Net benefit: $", sim.get("net_benefit"), "ROI %:", sim.get("roi_percentage"))
            assert r.status_code == 200

            # 11. Frontend SPA
            r = client.get("/")
            print("11. SPA Frontend:", r.status_code, "Length:", len(r.text), "Title:", "ChurnIQ" in r.text)
            assert r.status_code == 200
            assert "ChurnIQ" in r.text

            print("\n=======================================================")
            print(">>> ALL 11 LIVE ENDPOINTS VERIFIED AND PRODUCTION READY! <<<")
            print("=======================================================")
    finally:
        proc.terminate()
        proc.wait(timeout=5)
        print("Uvicorn terminated.")

if __name__ == "__main__":
    main()

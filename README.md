# ChurnIQ – Customer Retention Intelligence Platform

> **Understand Customers. Predict Churn. Improve Retention.**  
> *An Enterprise-Level Customer Churn Analysis, Behavioral Segmentation & Machine Learning Intelligence Platform.*

---

## 1. Executive Summary & System Overview

**ChurnIQ** is a full-stack, enterprise-grade customer retention intelligence web application designed for subscription and SaaS businesses. It combines real-time customer behavioral analytics, transparent engagement scoring, machine learning risk prediction, behavioral clustering, and financial What-If campaign simulation into a single SaaS interface.

### Key Capabilities
- **Real Behavioral Modeling:** Dynamic analysis across 5,000 realistic synthetic customer records with an 18-month historical trend.
- **Multi-Metric SaaS Engagement Index (MSEI):** A weighted scoring system (0–100) combining login velocity, session duration, monthly usage hours, feature depth, and recency.
- **Tri-Model Machine Learning Comparison:** Compares **Logistic Regression**, **Random Forest Classifier**, and **Gradient Boosting Classifier** using Stratified K-Fold cross-validation, PR-AUC, ROC-AUC, F1-Score, and Confusion Matrices.
- **Customer Segmentation:** 6 business rule-based segments alongside K-Means behavioral clustering ($K=4$, Silhouette Score evaluation).
- **Interactive What-If Retention Simulator:** Simulates financial impact, reach, discount concessions, retained MRR, and net campaign ROI.
- **25 Advanced Interactive Visualizations:** Spanning customer distributions, cohort matrices, financial waterfalls, feature importances, and ROC/PR performance curves.
- **Executive Reporting & Export:** Instant PDF/HTML printable executive dossiers, XLSX spreadsheets, CSVs, and raw JSON payloads.

---

## 2. Technology Stack & Architectural Design

### Frontend Architecture
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite 5.x
- **Styling:** Tailwind CSS with custom glassmorphism, responsive breakpoints, and dark/light mode themes
- **Component Primitives:** Custom modular components inspired by Shadcn UI
- **Icons:** Lucide React (over 40 contextual vector icons)
- **Visualizations:** Recharts (responsive vector charts, stacked areas, radars, grouped bars) & Plotly-ready visual layers
- **Animations:** CSS transitions, micro-interactions, pulse badges, and animated progress bars

### Backend Architecture
- **Framework:** Python FastAPI (Asynchronous high-performance REST API)
- **Data Engine:** Pandas 3.x, NumPy 2.x, SciPy 1.18.x, OpenPyXL
- **Machine Learning Engine:** Scikit-Learn 1.9.x, Joblib 1.6.x
- **Database:** SQLite 3 (`churniq.db`) with relational tables for dataset tracking, predictions, audit history, and platform settings
- **Server:** Uvicorn ASGI server with production static SPA file mounting

```
┌───────────────────────────────────────────────────────────────┐
│                 ChurnIQ React 18 SPA (Vite)                   │
│   Landing Page • Overview • 12 Specialized Analytics Modules   │
└──────────────────────────────┬────────────────────────────────┘
                               │ JSON REST API
┌──────────────────────────────▼────────────────────────────────┐
│                 FastAPI Python Backend Engine                 │
│  ┌───────────────────┬───────────────────┬──────────────────┐ │
│  │ Data Processor    │ Engagement Engine │ ML Pipeline      │ │
│  │ & KPI Calculator  │ (MSEI 0-100)      │ (LR / RF / GBDT) │ │
│  ├───────────────────┼───────────────────┼──────────────────┤ │
│  │ Segmentation      │ Retention Engine  │ Visualizer Data  │ │
│  │ (Rule + K-Means)  │ & What-If Sim     │ (25 Chart Payloads│ │
│  └───────────────────┴───────────────────┴──────────────────┘ │
└──────────────────────────────┬────────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
┌───────────────────────────────┐   ┌───────────────────────────┐
│   SQLite Database Schema      │   │ Serialized Models (Joblib)│
│  (Datasets, Audits, Settings) │   │ (best_churn_model.joblib) │
└───────────────────────────────┘   └───────────────────────────┘
```

---

## 3. Professional Design System

ChurnIQ uses a design system inspired by Stripe, Microsoft Power BI, and Tableau:

| Role | Color Name | Hex Code | Purpose |
| :--- | :--- | :--- | :--- |
| **Primary** | Deep Indigo | `#4F46E5` | Active states, branding, primary actions |
| **Secondary** | Electric Blue | `#2563EB` | Secondary accents, progress rings |
| **Accent** | Cyan | `#06B6D4` | Data highlights, high engagement badges |
| **Retention** | Emerald Green | `#10B981` | Retained customers, positive ROI, health |
| **Churn** | Rose Red | `#F43F5E` | Churned status, revenue at risk, churn rate |
| **Warning** | Amber | `#F59E0B` | Medium risk, warning notifications |
| **Dark BG** | Slate / Navy | `#0F172A` / `#090D16` | Default executive dark mode background |
| **Light BG** | Clean Slate | `#F8FAFC` | High-contrast enterprise light mode |

---

## 4. Navigation & Page Structure (13 Modules + Landing Page)

1. **Landing Page:** Value proposition, hero section, interactive product preview, key pillars, and call-to-actions.
2. **Overview Dashboard:** 12 live KPI cards, active dataset switcher, MRR revenue cards, risk distributions, and quick filters.
3. **Dataset Management:** Drag-and-drop file upload (CSV, XLSX, JSON), column type inference, missing value inspection, and sample dataset reset.
4. **Customer Analytics:** Filterable customer table (5,000 records), multi-field search, pagination, and **360° Customer Profile Modal** with individual radar profile.
5. **Churn Analysis:** Statistical correlation ranking, factor odds-ratios, contract tenure cross-tabulations, and plan breakdown.
6. **Engagement Analytics:** MSEI score distributions, tier breakdowns (Highly Engaged, Moderately Engaged, Low, Inactive), and active vs. churned radar profiles.
7. **Customer Segmentation:** 6 rule-based segments (Loyal, High-Value, New, Low-Engagement, At-Risk, Churned) + K-Means behavioral clustering.
8. **Churn Prediction:** Single-customer ML inference interface with adjustable risk thresholds (<30% Low, 30–70% Medium, ≥70% High) and root cause attribution.
9. **Retention Strategies:** 6 targeted proactive strategies with affected customer counts, revenue at risk, and interactive **What-If ROI Campaign Simulator**.
10. **Visual Analytics:** 25 interactive visualizations organized across 7 dedicated tabs (Overview, Churn Factors, Engagement, Financial, Advanced Cohort, Models, Risk).
11. **Model Performance:** Real-time metrics comparison (Logistic Regression vs. Random Forest vs. Gradient Boosting), ROC curves, PR curves, Confusion Matrix, and one-click Retrain button.
12. **Reports & Export:** Executive summary dossier with instant HTML/PDF print view, JSON payload export, and CSV download.
13. **Activity History:** Full SQLite audit log tracking dataset uploads, model retrainings, predictions, and parameter adjustments.
14. **Settings:** Threshold configuration (Low/High risk cutoffs, MSEI weights), feature flags, and database reset tools.

---

## 5. Multi-Metric SaaS Engagement Index (MSEI)

To prevent black-box scores, ChurnIQ computes a transparent composite index normalized between 0 and 100:

$$\text{MSEI} = w_1 \cdot \text{LoginNorm} + w_2 \cdot \text{DurationNorm} + w_3 \cdot \text{UsageNorm} + w_4 \cdot \text{FeatureNorm} + w_5 \cdot \text{RecencyNorm}$$

### Default Metric Weights & Logic:
- **Login Frequency ($w_1 = 0.25$):** Normalized up to 30 logins/month.
- **Average Session Duration ($w_2 = 0.20$):** Normalized up to 60 minutes/session.
- **Monthly Usage Hours ($w_3 = 0.25$):** Normalized up to 100 hours/month.
- **Features Used ($w_4 = 0.15$):** Normalized up to 10 key platform features.
- **Days Since Last Activity ($w_5 = 0.15$):** Inverse recency penalty: $\max(0, 1 - \frac{\text{Days}}{30})$.

### Engagement Classification Tiers:
- **Highly Engaged:** $\text{MSEI} \ge 75$ (Lowest churn probability: ~5.4%)
- **Moderately Engaged:** $50 \le \text{MSEI} < 75$
- **Low Engagement:** $25 \le \text{MSEI} < 50$
- **Inactive / Dormant:** $\text{MSEI} < 25$ (Highest churn probability: ~86.2%)

---

## 6. Machine Learning Comparison & Pipeline

### Methodology & Preprocessing
- **Leakage Prevention:** Target column (`Churn_Status`) and post-event dates (`Cancellation_Date`) are isolated prior to transformation.
- **Categorical Encoding:** One-Hot Encoding (`OneHotEncoder(handle_unknown='ignore')`) with imputers for missing values.
- **Numerical Scaling:** Standard scaling (`StandardScaler`) applied to continuous features.
- **Validation Split:** 80/20 Stratified train/test split preserving class distribution.

### Comparative Benchmark Results on Sample Dataset:
| Model Algorithm | Accuracy | Precision | Recall | F1-Score | ROC-AUC | PR-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression** | 75.0% | 0.6811 | 0.7259 | 0.7028 | 0.8433 | 0.7612 |
| **Random Forest Classifier** | 75.8% | 0.6975 | 0.7132 | **0.7052** | **0.8467** | **0.7780** |
| **Gradient Boosting Classifier** | **77.9%** | **0.7412** | 0.6675 | 0.7024 | **0.8541** | 0.7745 |

*Selected Best Production Model:* **Random Forest / Gradient Boosting** serialized to `backend/saved_models/best_churn_model.joblib`.

---

## 7. Quick Start & Execution Guide

### Prerequisites
- Python 3.10+ (Tested on Python 3.12)
- Node.js 18+ (Tested on Node.js v22.14.0)

### Option 1: One-Click Production Launch (Windows)
Double-click `run_app.bat` or run in PowerShell:
```powershell
.\run_app.ps1
```
This automatically boots the FastAPI backend and serves the compiled, optimized React SPA on `http://127.0.0.1:8000`.

---

### Option 2: Manual Terminal Execution

#### 1. Setup Backend Environment
```powershell
# Navigate to project root
cd "INTERNSHIP PROJECT 2"

# Activate Python Virtual Environment
.\venv\Scripts\Activate.ps1

# (Optional) Verify dependencies
pip install -r backend/requirements.txt

# Run FastAPI Server
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### 2. Setup Frontend Environment (for Hot-Reload Development)
```powershell
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`. Vite automatically proxies API requests to `http://127.0.0.1:8000`.

---

## 8. REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status and database connectivity |
| `GET` | `/api/datasets` | List available datasets (auto-registers sample) |
| `POST` | `/api/datasets/sample` | Reset/reload the 5,000-record sample dataset |
| `POST` | `/api/datasets/upload` | Upload custom CSV, Excel, or JSON dataset |
| `GET` | `/api/datasets/{id}/summary` | Retrieve 12 executive KPIs and data validation checks |
| `GET` | `/api/datasets/{id}/customers` | Paginated customer list with multi-field search |
| `GET` | `/api/datasets/{id}/churn-analysis` | Churn associations, risk correlations, and contract splits |
| `GET` | `/api/datasets/{id}/engagement` | MSEI distribution, tier counts, and radar metrics |
| `GET` | `/api/datasets/{id}/segments` | Rule-based segments and K-Means clustering results |
| `GET` | `/api/datasets/{id}/visualizations` | 25 chart data payloads |
| `GET` | `/api/models/performance` | Model comparison table, ROC/PR curve points, confusion matrices |
| `POST` | `/api/models/train` | Retrain all 3 algorithms on the active dataset |
| `POST` | `/api/predict` | Real-time churn probability inference for a single customer |
| `GET` | `/api/datasets/{id}/recommendations` | 6 targeted retention strategies and impact metrics |
| `POST` | `/api/simulate-retention` | What-If campaign simulator (ROI, retained MRR, costs) |
| `GET` | `/api/datasets/{id}/report` | Executive summary report structure |

---

## 9. Synthetic Data Disclosure & Analytics Ethics

> **Important Disclosure:**  
> The 5,000 customer records and 18-month longitudinal trend data provided by default are **synthetically generated demonstration data** using a calibrated statistical generator (`random_state=42`).  
> 
> While behavioral relationships (e.g., correlations between payment failures, declining engagement score, and cancellation rates) are realistically modeled to simulate SaaS customer dynamics, they **do not represent verified real-world individuals or proprietary company records**.  
> 
> Furthermore, in adherence to data analytics best practices, all factor importance metrics and correlation coefficients represent **statistical associations** and must not be interpreted as definitive causal proof without controlled A/B experimentation.

---

## 10. License & Credits

Built as part of the **ChurnIQ Retention Intelligence Platform** project.  
Engineered with Python, FastAPI, React, TypeScript, Scikit-Learn, and Tailwind CSS.
#   c h u r n - p r e d i c t i o n 
 
 #   c h u r n - p r e d i c t i o n 
 live demo url:https://churn-prediction-6cwg.onrender.com/
 

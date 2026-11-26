import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from backend.app.database import init_db, log_activity
from backend.app.routers import datasets, analytics, ml, retention, reports

app = FastAPI(
    title="ChurnIQ – Customer Retention Intelligence Platform API",
    description="Enterprise-Grade Customer Churn Analysis, Behavioral Segmentation & Machine Learning Intelligence",
    version="2.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(datasets.router)
app.include_router(analytics.router)
app.include_router(ml.router)
app.include_router(retention.router)
app.include_router(reports.router)

@app.on_event("startup")
def on_startup():
    init_db()
    try:
        datasets.load_sample_dataset()
    except Exception as e:
        print(f"Startup sample dataset note: {e}")
    log_activity("SYSTEM_STARTUP", "ChurnIQ backend API initialized successfully.")

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "version": "2.0.0",
        "timestamp": "active"
    }

# Mount static frontend production build if available
FRONTEND_DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend", "dist")
if os.path.exists(FRONTEND_DIST):
    # Mount assets directory for CSS/JS
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    # Serve index.html for SPA frontend routes
    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        # Allow /api and /docs to pass through
        if full_path.startswith("api/") or full_path.startswith("docs") or full_path.startswith("openapi.json"):
            return None
        index_file = os.path.join(FRONTEND_DIST, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return {"error": "Frontend build not found."}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=port, reload=False)

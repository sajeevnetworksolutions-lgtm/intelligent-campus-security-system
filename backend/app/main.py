import os
# Configure Matplotlib cache directory upfront to prevent slow cache regeneration
os.environ["MPLCONFIGDIR"] = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "results", ".matplotlib_cache"))
os.makedirs(os.environ["MPLCONFIGDIR"], exist_ok=True)

import json
from datetime import datetime, timezone, timedelta
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.database.session import engine, Base, SessionLocal
from app.core.security import get_password_hash
from app.models.user import User, Role
from app.models.dataset import DatasetRecord
from app.models.model import TrainedModel, ModelMetric, ExperimentRun
from app.models.security import SecurityEvent, Alert, Incident, LoginEvent, SystemSetting

# Import all API routers
from app.api.routes.auth import router as auth_router
from app.api.routes.users import router as users_router
from app.api.routes.datasets import router as datasets_router
from app.api.routes.models import router as models_router
from app.api.routes.detection import router as detection_router
from app.api.routes.alerts import router as alerts_router
from app.api.routes.incidents import router as incidents_router
from app.api.routes.analytics import router as analytics_router
from app.api.routes.explainability import router as explainability_router
from app.api.routes.simulation import router as simulation_router
from app.api.routes.reports import router as reports_router
from app.api.routes.audit import router as audit_router
from app.api.routes.ws import router as ws_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    startup_db_seed()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        f"M.Tech Computer Science & Engineering Research Project.<br/>"
        f"<b>Candidate:</b> {settings.STUDENT_NAME} ({settings.STUDENT_USN}) | "
        f"<b>Supervisor:</b> {settings.GUIDE_NAME}<br/>"
        f"<b>Institution:</b> {settings.INSTITUTION}, {settings.UNIVERSITY}"
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(users_router, prefix=settings.API_V1_STR)
app.include_router(datasets_router, prefix=settings.API_V1_STR)
app.include_router(models_router, prefix=settings.API_V1_STR)
app.include_router(detection_router, prefix=settings.API_V1_STR)
app.include_router(alerts_router, prefix=settings.API_V1_STR)
app.include_router(incidents_router, prefix=settings.API_V1_STR)
app.include_router(analytics_router, prefix=settings.API_V1_STR)
app.include_router(explainability_router, prefix=settings.API_V1_STR)
app.include_router(simulation_router, prefix=settings.API_V1_STR)
app.include_router(reports_router, prefix=settings.API_V1_STR)
app.include_router(audit_router, prefix=settings.API_V1_STR)
app.include_router(ws_router)

# Mount static files for results graphs and confusion matrices
static_dir = os.path.join(settings.BASE_DIR, "results")
if os.path.exists(static_dir):
    app.mount("/static/results", StaticFiles(directory=static_dir), name="results")

def startup_db_seed():
    """Create tables and initialize baseline seed data."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Seed Roles
        roles_data = [
            ("Super Administrator", "Full system access, ML configuration, and user governance"),
            ("Security Administrator", "Threat triage, SOC monitoring, and incident response"),
            ("Faculty", "Campus departmental access and activity monitoring"),
            ("Student", "Personal access and authentication dashboard")
        ]
        for r_name, r_desc in roles_data:
            if not db.query(Role).filter(Role.name == r_name).first():
                db.add(Role(name=r_name, description=r_desc, permissions='["ALL"]'))
        db.commit()

        # 2. Seed Default Users
        users_seed = [
            ("admin", "admin@ssit.edu.in", "Super Administrator", "AdminPassword123!", "Super Administrator", "Cybersecurity Cell"),
            ("soc_analyst", "analyst@ssit.edu.in", "Security SOC Analyst", "AnalystPassword123!", "Security Administrator", "Network Operations"),
            ("faculty_user", "faculty@ssit.edu.in", "Prof. K. Ramesh", "FacultyPassword123!", "Faculty", "Computer Science & Engineering"),
            ("student_user", "student@ssit.edu.in", "Nalina G (25CSE09)", "StudentPassword123!", "Student", "Computer Science & Engineering")
        ]
        for uname, email, fname, pwd, role, dept in users_seed:
            if not db.query(User).filter(User.username == uname).first():
                db.add(User(
                    username=uname,
                    email=email,
                    full_name=fname,
                    hashed_password=get_password_hash(pwd),
                    role=role,
                    department=dept,
                    is_active=True
                ))
        db.commit()

        # 3. Register Benchmark Dataset if file exists
        benchmark_csv = os.path.join(settings.RAW_DATASETS_DIR, "campus_cybersecurity_benchmark.csv")
        if os.path.exists(benchmark_csv) and not db.query(DatasetRecord).filter(DatasetRecord.name == "CIC/UNSW Campus Benchmark").first():
            import pandas as pd
            df = pd.read_csv(benchmark_csv)
            dist = df["attack_cat"].value_counts().to_dict()
            db.add(DatasetRecord(
                name="CIC/UNSW Campus Benchmark",
                filename="campus_cybersecurity_benchmark.csv",
                file_path=benchmark_csv,
                file_size_bytes=os.path.getsize(benchmark_csv),
                row_count=len(df),
                col_count=len(df.columns),
                target_column="attack_cat",
                features_json=json.dumps(list(df.columns)),
                class_distribution=json.dumps({str(k): int(v) for k, v in dist.items()}),
                missing_values_count=0,
                duplicate_rows_count=0,
                is_validated=True,
                is_benchmark=True,
                description="Standardized benchmark dataset conforming to UNSW-NB15 and CIC-IDS2017 feature schemas."
            ))
            db.commit()

        # 4. Seed Baseline Security Events if empty
        if db.query(SecurityEvent).count() == 0:
            now = datetime.now(timezone.utc)
            sample_events = [
                ("172.16.10.15", "10.10.1.25", "tcp", "http", "Normal", "Normal", 0.99, 12.5, "LOW", False),
                ("172.16.10.18", "10.10.1.25", "tcp", "https", "Normal", "Normal", 0.98, 14.0, "LOW", False),
                ("198.51.100.88", "10.10.1.10", "tcp", "http", "DoS", "DoS", 0.97, 88.5, "CRITICAL", False),
                ("203.0.113.44", "10.10.2.100", "tcp", "-", "PortScan", "PortScan", 0.96, 62.0, "MEDIUM", False),
                ("198.51.100.12", "10.10.1.5", "tcp", "ssh", "BruteForce", "BruteForce", 0.94, 76.0, "HIGH", False),
                ("192.0.2.77", "10.10.1.20", "tcp", "http", "WebAttack", "WebAttack", 0.93, 72.0, "HIGH", False),
                ("10.10.5.112", "203.0.113.99", "tcp", "http", "Botnet", "Botnet", 0.95, 84.0, "HIGH", False),
                ("172.16.12.30", "10.10.1.8", "udp", "dns", "Normal", "Normal", 0.99, 10.0, "LOW", False),
                ("172.16.14.22", "10.10.1.25", "tcp", "https", "Normal", "Normal", 0.97, 15.0, "LOW", False)
            ]
            for s_ip, d_ip, proto, srv, cat, pred, conf, r_score, sev, sim in sample_events:
                db.add(SecurityEvent(
                    timestamp=now - timedelta(minutes=int(conf*30)),
                    source_ip=s_ip,
                    destination_ip=d_ip,
                    protocol=proto,
                    service=srv,
                    attack_category=cat,
                    predicted_class=pred,
                    confidence=conf,
                    risk_score=r_score,
                    severity=sev,
                    is_simulation=sim
                ))
            db.commit()

        # 5. Seed Baseline Alerts if empty
        if db.query(Alert).count() == 0:
            now = datetime.now(timezone.utc)
            db.add(Alert(
                alert_code="ALT-20261115-DOS01",
                timestamp=now - timedelta(minutes=25),
                title="Potential DoS Attack Detected",
                description="High volume SYN packets targeting institutional web portal from 198.51.100.88.",
                threat_category="DoS",
                severity="CRITICAL",
                risk_score=88.5,
                source="Network IDS Engine",
                source_ip="198.51.100.88",
                model_name="Random Forest IDS",
                explanation="Exceeded 500 pkts/s with zero TCP ACK replies.",
                status="NEW"
            ))
            db.add(Alert(
                alert_code="ALT-20261115-PS02",
                timestamp=now - timedelta(minutes=45),
                title="Suspicious Port Scanning Detected",
                description="Sequential connection probing across ports 20-1024 from 203.0.113.44.",
                threat_category="PortScan",
                severity="MEDIUM",
                risk_score=62.0,
                source="Network IDS Engine",
                source_ip="203.0.113.44",
                model_name="Random Forest IDS",
                explanation="High destination port entropy with zero data exchange.",
                status="INVESTIGATING"
            ))
            db.commit()

        # 6. Seed Baseline Incident
        if db.query(Incident).count() == 0:
            db.add(Incident(
                incident_number="INC-20261115-001",
                title="Mitigation of DoS SYN Flood on Campus Portal",
                description="Investigating distributed syn flood targeting core gateway 10.10.1.10.",
                severity="HIGH",
                status="INVESTIGATING",
                assigned_to="Security SOC Analyst",
                root_cause="External unauthorized botnet node conducting SYN flood.",
                mitigation_steps="Temporary rate-limiting applied at upstream edge switch."
            ))
            db.commit()

        # 7. Idempotently register pre-trained ML models, metrics & verified experiments
        seed_pretrained_models_and_experiments(db)

    finally:
        db.close()

def seed_pretrained_models_and_experiments(db):
    """Idempotently register existing .joblib artifacts and genuine experiment records."""
    manifest_path = os.path.join(settings.MODELS_DIR, "metadata", "verified_seed_manifest.json")
    if not os.path.exists(manifest_path):
        return

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    benchmark_ds = db.query(DatasetRecord).filter(DatasetRecord.name == "CIC/UNSW Campus Benchmark").first()
    if not benchmark_ds:
        benchmark_ds = db.query(DatasetRecord).first()

    if benchmark_ds:
        has_active_model = db.query(TrainedModel).filter(TrainedModel.is_active == True).first() is not None
        created_any = False

        for entry in manifest.get("models", []):
            model_path = os.path.join(settings.TRAINED_MODELS_DIR, entry["model_filename"])
            if not os.path.exists(model_path):
                continue
            scaler_path = (
                os.path.join(settings.TRAINED_MODELS_DIR, entry["scaler_filename"])
                if entry.get("scaler_filename")
                else None
            )
            if scaler_path and not os.path.exists(scaler_path):
                scaler_path = None

            model_row = db.query(TrainedModel).filter(TrainedModel.name == entry["name"]).first()
            if not model_row:
                model_row = TrainedModel(
                    name=entry["name"],
                    algorithm=entry["algorithm"],
                    dataset_id=benchmark_ds.id,
                    model_path=model_path,
                    scaler_path=scaler_path,
                    encoder_path=None,
                    feature_names=json.dumps(entry["feature_names"]),
                    target_names=json.dumps(entry["target_names"]),
                    hyperparameters=json.dumps(entry.get("hyperparameters", {})),
                    accuracy=entry["accuracy"],
                    precision=entry["precision"],
                    recall=entry["recall"],
                    f1_score=entry["f1_score"],
                    false_positive_rate=entry["false_positive_rate"],
                    detection_time_ms=entry["detection_time_ms"],
                    training_duration_sec=entry.get("training_duration_sec", 0.0),
                    is_active=(not has_active_model and bool(entry.get("is_active", False))),
                )
                db.add(model_row)
                db.flush()
                created_any = True
                if model_row.is_active:
                    has_active_model = True

            metric_data = entry.get("metrics")
            if metric_data and not db.query(ModelMetric).filter(ModelMetric.model_id == model_row.id).first():
                db.add(ModelMetric(
                    model_id=model_row.id,
                    confusion_matrix_json=json.dumps(metric_data["confusion_matrix"]),
                    classification_report_json=json.dumps(metric_data["classification_report"]),
                    roc_curve_json=json.dumps(metric_data["roc_curve"]) if metric_data.get("roc_curve") else None,
                    pr_curve_json=json.dumps(metric_data["pr_curve"]) if metric_data.get("pr_curve") else None,
                    feature_importance_json=json.dumps(metric_data["feature_importance"]) if metric_data.get("feature_importance") else None,
                    per_class_metrics_json=json.dumps(metric_data["per_class_metrics"]),
                ))
                created_any = True

        # Ensure at least one model is active if models exist
        if not has_active_model:
            fallback_model = db.query(TrainedModel).order_by(TrainedModel.id.asc()).first()
            if fallback_model:
                fallback_model.is_active = True
                created_any = True

        if created_any:
            db.commit()

    exp_created = False
    for exp in manifest.get("experiment_runs", []):
        if not db.query(ExperimentRun).filter(ExperimentRun.experiment_code == exp["experiment_code"]).first():
            db.add(ExperimentRun(
                experiment_code=exp["experiment_code"],
                title=exp["title"],
                description=exp.get("description"),
                dataset_name=exp.get("dataset_name"),
                algorithm=exp.get("algorithm"),
                parameters_json=json.dumps(exp.get("parameters", {})),
                results_json=json.dumps(exp.get("results", {})),
                execution_time_sec=exp.get("execution_time_sec", 0.0),
                status=exp.get("status", "COMPLETED"),
            ))
            exp_created = True

    if exp_created:
        db.commit()

@app.get("/")
def root():
    return {
        "project": settings.PROJECT_NAME,
        "academic_affiliation": f"{settings.INSTITUTION}, {settings.UNIVERSITY}",
        "student": f"{settings.STUDENT_NAME} ({settings.STUDENT_USN})",
        "guide": settings.GUIDE_NAME,
        "status": "OPERATIONAL",
        "docs_url": "/docs",
        "api_version": "v1"
    }

@app.get("/health")
def health_check():
    """Lightweight liveness and database connectivity check."""
    from sqlalchemy import text
    db_status = "ok"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as exc:
        db_status = f"error: {type(exc).__name__}"
    return {
        "status": "healthy" if db_status == "ok" else "degraded",
        "database": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

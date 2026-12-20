# FINAL CLEAN-CLONE DELIVERY AUDIT REPORT

**Project:** CampusShield AI — Intelligent Campus Security System  
**Repository:** `https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system`  
**Branch:** `main`  
**Audited Base Commit:** `0116fd0` (`124` tracked files)  
**Audit Date:** December 20, 2026  

---

## 1. Clean GitHub Clone Verification

Cloned fresh via `git clone --depth 1 https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system.git` into an isolated temporary directory:

| Check | Actual Output | Result |
|---|---|---|
| Clone HEAD | `0116fd0 docs: record live packet capture audit and latest Docker daemon check` | **PASS** |
| Tracked files count | `124` files | **PASS** |
| Secrets scan (`gho_`, `ghp_`, `sk-`, `AKIA`, `PRIVATE KEY`) | `0` matches | **PASS** |
| `.env` / local `.db` tracked | `0` committed (excluded by `.gitignore`) | **PASS** |
| Hardcoded paths in `backend/`, `frontend/`, `docker/`, `docker-compose.yml` | `0` matches | **PASS** |
| Hardcoded paths in `scripts/` | **3 found & fixed** (see Section 2) | **FIXED** |

---

## 2. Release Defects Caught & Fixed

Three helper scripts contained Windows user-specific paths that would break on an evaluator's machine:
1. [`scripts/independent_audit.py`](../scripts/independent_audit.py): Replaced hardcoded `BASE_DIR = r'C:\Users\91990\...'` with `os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))`.
2. [`scripts/run_experiments.py`](../scripts/run_experiments.py): Replaced hardcoded `sys.path.insert(0, r'C:\Users\91990\...')` with relative `os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend'))`.
3. [`scripts/verify_backend.py`](../scripts/verify_backend.py): Replaced hardcoded `sys.path` and `MPLCONFIGDIR` with portable relative path and `tempfile.gettempdir()`.

---

## 3. Fresh Database Initialization, Seeding & ML Artifact Verification (Inside Clean Clone)

| Check | Actual Measured Output | Result |
|---|---|---|
| SQLite DB before first boot | `DB exists before boot: False` | **PASS** |
| Auto-init via FastAPI `lifespan` (`GET /health`) | `200 {'status': 'healthy', 'database': 'ok', ...}` | **PASS** |
| Tables created automatically | **`14` tables** (`alerts`, `audit_logs`, `datasets`, `experiment_runs`, `incident_notes`, `incidents`, `login_events`, `model_metrics`, `roles`, `security_events`, `system_settings`, `trained_models`, `user_sessions`, `users`) | **PASS** |
| Seeded data verified | Admin login `200 Super Administrator`; `1` dataset, `2` alerts, `1` incident | **PASS** |
| All serialized ML artifacts loaded | **`10` `.joblib` artifacts loaded OK** (5 models + 5 preprocessors) | **PASS** |

---

## 4. Evaluator Quick-Start & Remaining Scope Notes

1. **Software Requirements:** Python `3.11+` (`backend/requirements.txt`), Node.js `18+/20+` (`frontend/package.json`), optional Docker Desktop (`docker-compose.yml` mapped to safe host ports `8001:8000` and `5173:80`).
2. **One-command Local Run (Windows):** `run_all.bat` (or manual `uvicorn app.main:app --host 127.0.0.1 --port 8001` + `VITE_API_TARGET=http://127.0.0.1:8001 npm run dev`).
3. **Demo Accounts (clickable on `/login`):** `admin` / `AdminPassword123!`, `soc_analyst` / `AnalystPassword123!`, `faculty_user` / `FacultyPassword123!`, `student_user` / `StudentPassword123!`.
4. **Known Environment Blockers / Scope Limits:**
   - **Docker runtime:** **BLOCKED** on this host (`com.docker.service` stopped; requires Windows Administrator UAC).
   - **Live packet capture:** **Out of scope / NOT TESTED** (no `scapy`/`pyshark`/`SOCK_RAW` code; Npcap not installed; flow inference works via API, CSV batch, and simulation mode).

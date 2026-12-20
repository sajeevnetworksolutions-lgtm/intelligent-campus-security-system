# CampusShield AI — Complete Laptop Setup & Delivery Guide

**Project:** Intelligent Campus Security System for Cybersecurity Applications (**CampusShield AI**)  
**Repository:** `https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system`  
**Branch:** `main`  
**Verified Release Commit:** `080efc5`  

This guide walks through setting up, running, verifying, and demonstrating **CampusShield AI** on **any fresh Windows, macOS, or Linux laptop**—no prior project state or manual ML registration step is required.

---

## 1. System Requirements

| Component | Minimum | Recommended |
|---|---|---|
| **Operating System** | Windows 10/11, Ubuntu 20.04+, or macOS 12+ | Windows 11 (64-bit) / Ubuntu 22.04 |
| **Python** | **3.11** (64-bit, `3.10–3.12` supported) | **Python 3.11.x** |
| **Node.js & npm** | Node **18+**, npm **9+** | Node **20 LTS** or newer |
| **Git** | Git 2.30+ | Latest Git |
| **RAM** | 4 GB | **8 GB+** (recommended for SHAP/LIME) |
| **Disk Space** | 2 GB free | 5 GB free |
| **Docker** *(Optional)* | Docker Desktop 4.x | Optional — not required for local run |

> **Important (Windows):** When installing Python, make sure to tick **“Add python.exe to PATH”**.

---

## 2. Check Prerequisites (Verify on New Laptop)

Open a terminal (**PowerShell** on Windows, **Terminal** on macOS/Linux) and run:

```bash
git --version
python --version        # or: python3 --version
node --version
npm --version
```

If any command is missing:
- **Git:** https://git-scm.com/downloads
- **Python 3.11:** https://www.python.org/downloads/
- **Node.js LTS:** https://nodejs.org/

---

## 3. Get the Project Files

### Option A — Clone from GitHub (Recommended)
```bash
git clone https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system.git
cd intelligent-campus-security-system
```
*(If the repository is Private, the evaluator needs collaborator access or a ZIP copy.)*

### Option B — Copy via USB / ZIP File
Extract the ZIP folder anywhere on the laptop (avoid OneDrive-synced folders if possible) and open a terminal inside the extracted folder `intelligent-campus-security-system`.

---

## 4. One-Click Quick Start (Windows Only)

After installing Python and Node.js once (and installing dependencies in Step 5), double-click:

```text
run_all.bat
```

This launches the backend (`http://127.0.0.1:8000`) and frontend (`http://127.0.0.1:5173`) in separate terminal windows.

> For the **first run on a brand-new laptop**, follow **Step 5** first so the virtual environment and npm packages are installed cleanly.

---

## 5. Manual Clean Setup (Recommended for First-Time Delivery)

### 5.1 Backend Setup (FastAPI + ML + Database)

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```
*(If PowerShell blocks `Activate.ps1`, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` or use `.\venv\Scripts\activate.bat` in Command Prompt.)*

**macOS / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

**Verify key ML & XAI packages:**
```bash
python -c "import fastapi, uvicorn, sqlalchemy, sklearn, xgboost, shap, lime, reportlab; print('Backend OK')"
```

### 5.2 Environment File (Optional — Defaults Work Out of the Box)
From the **project root**:
```bash
# Windows PowerShell:
Copy-Item .env.example .env
# macOS / Linux:
cp .env.example .env
```
By default, SQLite (`backend/campus_security.db`) is created automatically with **zero configuration**. You do **not** need PostgreSQL installed for local delivery or viva demos.

### 5.3 Frontend Setup (React 18 + TypeScript + Vite)
Open a **second terminal** in the project root:
```bash
cd frontend
npm ci
```
*(If `npm ci` fails due to network/lockfile issues, use `npm install`.)*

---

## 6. Start the Application

### Terminal 1 — Start Backend API
From `backend/` (with `venv` activated):
```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

**What happens automatically on the very first boot (zero extra steps!):**
- Creates all **14 SQLite tables**.
- Seeds **4 RBAC user accounts** (bcrypt 12-round hashes).
- Registers the **15,000-flow benchmark dataset**.
- Idempotently registers all **5 pre-trained ML models**, **5 verified metric records**, and **10 experiment runs** from `ml_models/metadata/verified_seed_manifest.json` — **you do NOT need to run `scripts/run_experiments.py` manually**.
- Starts baseline security events, alerts, and an incident.

Verify backend health in a browser:
- **Health check:** `http://127.0.0.1:8000/health` → `{"status":"healthy","database":"ok",...}`
- **Interactive Swagger API docs:** `http://127.0.0.1:8000/docs`

### Terminal 2 — Start Frontend SOC Dashboard
From `frontend/`:
```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

Open the dashboard in Chrome / Edge / Firefox:
- **SOC Dashboard:** `http://127.0.0.1:5173`

> **Port 8000 Already in Use?** Start the backend on port `8001` instead and point Vite to it:
> - Backend: `python -m uvicorn app.main:app --host 127.0.0.1 --port 8001`
> - Frontend (PowerShell): `$env:VITE_API_TARGET="http://127.0.0.1:8001"; npm run dev -- --host 127.0.0.1 --port 5173`
> - Frontend (macOS/Linux): `VITE_API_TARGET=http://127.0.0.1:8001 npm run dev -- --host 127.0.0.1 --port 5173`

---

## 7. Demo Login Credentials (Pre-Seeded)

All 4 accounts are also shown as **clickable auto-fill cards** on the `/login` page:

| Role | Username | Password | Access Scope |
|---|---|---|---|
| **Super Administrator** | `admin` | `AdminPassword123!` | Full access: users, datasets, training, alerts, reports |
| **Security Administrator (SOC)** | `soc_analyst` | `AnalystPassword123!` | Alerts, incidents, live threats, UBA, simulation, audit logs |
| **Faculty** | `faculty_user` | `FacultyPassword123!` | Read-only monitoring, models, reports & XAI |
| **Student** | `student_user` | `StudentPassword123!` | Overview & single flow check (403 on admin routes) |

---

## 8. Quick 5-Minute Evaluator Verification Checklist

Once logged in as `admin`, run through these quick checks (or demo flow for viva):

1. **SOC Overview (`/`):** Confirm KPI cards, charts, and active model banner match the database.
2. **Model Comparison (`/comparison`):** Confirm all 5 models appear (`XGBoost` recommended, `99.89%` F1).
3. **Network Intrusion Detection (`/detection`):** Run a single-flow prediction and inspect risk score + severity.
4. **Explainable AI (`/xai`):** Select *DoS SYN Flood* → click **Explain Decision** → view SHAP & LIME explanations.
5. **Live Attack Simulation (`/simulation`):** Trigger a safe simulated attack → confirm new alert appears in `/alerts`.
6. **Incident Management (`/incidents`):** Promote an alert or open an incident → add an investigation note.
7. **Reports & Analytics (`/reports`):** Download a research PDF report and CSV export.
8. **RBAC Check:** Sign out → sign in as `student_user` → verify User Management and Audit Logs are hidden/blocked (`403`).

### Optional Automated Test Commands (From Project Root)
```bash
# 10-case end-to-end backend integrity check
python scripts/verify_backend.py

# 9-case pytest API suite
python -m pytest backend/tests/test_api.py -v

# Production frontend build check
cd frontend
npx tsc --noEmit
npm run build
```

---

## 9. Optional: Docker Compose Setup

If the evaluator's laptop has **Docker Desktop** installed and showing **Engine running**:

```bash
docker compose config
docker compose up --build -d
docker compose ps
```

Configured safe ports:
- **Frontend (Nginx + reverse proxy):** `http://127.0.0.1:5173`
- **Backend API & Health:** `http://127.0.0.1:8001/health` (container internal port `8000`)
- **Persistent DB Volume:** `backend_data` (`/app/data/campus_security.db`)

To stop containers without deleting data:
```bash
docker compose down
```

---

## 10. Troubleshooting Guide

| Problem | Cause | Fix |
|---|---|---|
| `python` not recognized | Python not added to PATH | Reinstall Python 3.11 and check **Add python.exe to PATH**, or use `py -3.11` |
| `Activate.ps1 cannot be loaded` | PowerShell execution policy | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` or use `activate.bat` in CMD |
| `Errno 10048` / port `8000` in use | Another app is using port 8000 | Run backend on `--port 8001` and set `VITE_API_TARGET=http://127.0.0.1:8001` |
| `numpy` / `shap` install error | Python 3.13+ incompatible wheels | Use **Python 3.11** (matches `requirements.txt` pins) |
| First SHAP call takes ~10–20s | Cold model + Matplotlib font cache | Normal on first call; subsequent requests are faster |
| Frontend blank / API 404 | Backend not started yet | Start backend first and verify `http://127.0.0.1:8000/health` returns `200` |
| Want a completely fresh database | Reset demo data | Stop backend, delete `backend/campus_security.db`, and restart backend (auto-seeds again) |

---

## 11. Known Scope & Honest Notes for Evaluators

- **Live Campus Packet Capture:** Not implemented by design (no `scapy`/`pyshark`/`SOCK_RAW` or Npcap driver required). Detection operates on structured 29-feature flow records via REST API, CSV batch upload, and controlled simulation (`is_simulation=True`).
- **Docker Runtime Note:** Docker Compose configuration is validated statically with `8001:8000`, persistent volume, healthcheck, and Nginx SPA/API proxy. Running containers simply requires starting Docker Desktop with Administrator/UAC approval on the host laptop.
- **Model Retraining (Optional):** All 5 trained models are already bundled in `ml_models/trained/`. Only run `python scripts/run_experiments.py` if you specifically want to retrain all models from scratch.

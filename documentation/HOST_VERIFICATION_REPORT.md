# HOST-LEVEL VERIFICATION REPORT

**Project:** Intelligent Campus Security System for Cybersecurity Applications  
**Repository:** `https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system`  
**Branch:** `main` (tested from commit `c985cf3`)  
**Verification Date:** December 20, 2026  

---

## 1. Docker Desktop & Compose Inspection

| Check | Command | Result |
|---|---|---|
| Docker CLI | `docker --version` | `Docker version 29.6.1, build 8900f1d` |
| Docker Compose | `docker compose version` | `Docker Compose version v5.2.0` |
| Compose Validation | `docker compose config` | **PASS** (validates `backend` + `frontend`, `/health` check, `backend_data` volume, `service_healthy` gate) |
| Docker Desktop Executable | `Test-Path "C:\Program Files\Docker\Docker\Docker Desktop.exe"` | `True` |
| Docker Daemon Status | `docker info --format "{{.ServerVersion}}"` | **NOT RUNNING** (`npipe:////./pipe/dockerDesktopLinuxEngine` not found) |
| Container Build (`docker compose up --build -d`) | Attempted after launching Docker Desktop | **BLOCKED / UNVERIFIED** — Docker Desktop did not remain active headless |

> **Action required on host for container verification:** Open Docker Desktop manually, wait for the whale icon to report *Engine running*, then run `docker compose up --build -d` from the repository root.

---

## 2. Host Port & Startup Findings

1. **Port `8000` conflict on host:** An unrelated application (`Cardiac Early Warning AI | SSIT M.Tech Biomedical Research`) is already bound to `127.0.0.1:8000`. It was **not** terminated; our backend verification ran cleanly on `127.0.0.1:8001`.
2. **Real startup bug fixed (`backend/app/main.py`):** `startup_db_seed()` existed in `main.py` but was **not wired into FastAPI's startup lifecycle**, which would have left a fresh Docker SQLite volume with zero tables/users. Added an `@asynccontextmanager async def lifespan(app)` handler calling `startup_db_seed()`.
3. **Vite proxy flexibility (`frontend/vite.config.ts`):** Added `VITE_API_TARGET` / `VITE_WS_TARGET` env overrides (defaulting to `http://127.0.0.1:8000`) so the frontend can cleanly target an alternate backend port when `8000` is occupied.

---

## 3. Live Backend Health, Docs & Persistence Verification (`127.0.0.1:8001`)

| Check | Actual Response | Result |
|---|---|---|
| `GET /health` | `200 {"status":"healthy","database":"ok","timestamp":"2026-12-20T08:15:40.583110+00:00"}` | **PASS** |
| `GET /docs` | `200` (`len=1064`, Swagger UI) | **PASS** |
| Create test incident (`POST /api/incidents`) | `ID=3`, `NUM=INC-20261220-1DB236`, `TITLE=HOST-PERSISTENCE-CHECK` | **PASS** |
| Full backend restart + `GET /api/incidents/3` | `PERSISTED_AFTER_RESTART: ID=3 NUM=INC-20261220-1DB236 TITLE=HOST-PERSISTENCE-CHECK STATUS=OPEN` | **PASS** |

---

## 4. Real Browser End-to-End Verification (`http://127.0.0.1:5173`)

Executed in a real browser via the `browser` subagent proxied to `http://127.0.0.1:8001`:

- **Visited Origin:** `http://127.0.0.1:5173` (host-verified, zero blocked origins)
- **Screenshot Evidence:** `browser_evidence/d9e0a646-4181-4cde-8469-4724aad03fa5/final_step_10.png`
- **Browser Console Errors:** `0`
- **Failed HTTP Requests (4xx / 5xx):** `0`

| Route | Result | Verified UI State |
|---|---|---|
| `/login` | **PASS** | Redirects cleanly from `/`; login form & 4 demo buttons render; `admin` login succeeds |
| `/` (SOC Overview) | **PASS** | KPI cards (`Monitored Flows: 17`, `Threats Identified: 11`, `Suspicious Auth: 3`, `Active Model Accuracy: 99.84%`), traffic & threat charts, 5 active alerts, 8 recent flows |
| `/live-threats` | **PASS** | Filters, `Pause Stream`, 17 live packet rows |
| `/detection` | **PASS** | Single & Batch CSV tabs, feature inputs, `Run IDS Prediction` |
| `/alerts` | **PASS** | Status/severity filters, 11 alert rows with `Investigate` actions |
| `/incidents` | **PASS** | 3 incidents including **`INC-20261220-1DB236` / `HOST-PERSISTENCE-CHECK`** (`OPEN`) |
| `/comparison` | **PASS** | Recommended `XGBoost IDS` card, 5-algorithm table & chart |
| `/xai` | **PASS** | 3 scenario buttons, `Explain Decision`, SHAP/LIME panels |
| `/reports` | **PASS** | PDF/CSV export buttons, 10 experiments (`EXP-01` to `EXP-10`) |
| `/audit` | **PASS** | 12 audit rows including `#10 CREATE_INCIDENT INCIDENT:INC-20261220-1DB236` |
| `/users` | **PASS** | `Create New User` button, 4 seeded RBAC accounts |

### UI Bug Fixed From Browser Walkthrough
- **Hardcoded top banner:** `frontend/src/layouts/DashboardLayout.tsx` previously displayed hardcoded `ACTIVE MODEL: XGBoost IDS (99.89%)` while the Overview KPI card showed `Random Forest IDS (99.84%)`. Replaced with a dynamic `GET /api/analytics/overview` fetch so both always display the actual active model from the database.

---

## 5. Remaining Unresolved Host Items

1. **Docker container build & runtime test:** Not executed because Docker Desktop daemon did not start headless on this host (`npipe:////./pipe/dockerDesktopLinuxEngine` unavailable). Start Docker Desktop manually and run `docker compose up --build -d` to finish container-level confirmation.
2. **Host port `8000`:** Currently held by an unrelated local project (`Cardiac Early Warning AI`); stop it or run with `VITE_API_TARGET=http://127.0.0.1:8001` when testing locally.

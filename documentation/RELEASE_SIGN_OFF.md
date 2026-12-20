# RELEASE SIGN-OFF REPORT

**Project:** CampusShield AI — Intelligent Campus Security System  
**Repository:** `https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system`  
**Branch:** `main`  
**Verified Commit Hash:** `605e71e` (`fix(release): remove hardcoded user paths from scripts and add clean-clone delivery audit report`)  
**Sign-Off Date:** December 20, 2026  
**Source Code Modified During Sign-Off:** **No** (read-only verification inside an isolated temporary clone)

---

## 1. Fresh-Clone Execution Evidence (`605e71e`)

| # | Check | Result | Actual Evidence |
|---|---|---|---|
| 1 | Fresh clone from GitHub `origin/main` | **PASS** | Cloned into temp dir `release_signoff_clone` |
| 2 | Checked-out commit hash | **PASS** | `git rev-parse --short HEAD` → **`605e71e`** |
| 3 | Portable script syntax check (`py_compile`) | **PASS** | `scripts/independent_audit.py`, `scripts/run_experiments.py`, `scripts/verify_backend.py` compiled cleanly (`0` errors) |
| 4 | All 10 ML `.joblib` artifacts load in fresh clone | **PASS** | `ML_ARTIFACTS_LOADED: 10` (5 models + 5 preprocessors) |
| 5 | Clean frontend install (`npm ci`) & production build (`npm run build`) | **PASS** | `added 199 packages in 57s`; `tsc && vite build` → `2084` modules transformed, `0` errors (`dist/` built in `35.69s`) |
| 6 | Fresh DB auto-seed (without running `run_experiments.py`) | **PARTIAL / FINDING** | Creates all `14` tables and seeds 4 users, 1 dataset, events, alerts, and 1 incident (`admin` login `200`), **but does not populate `trained_models` / `model_metrics` / `experiment_runs`** |
| 7 | `scripts/verify_backend.py` on **untrained fresh DB** | **FAIL (Expected gap)** | Tests 1–5 **PASS**; halted at Test 6 (`assert len(models) >= 4` because `GET /api/models` returns `[]` before `scripts/run_experiments.py` is run) |
| 8 | `pytest backend/tests/test_api.py -v` on **untrained fresh DB** | **6 PASS / 3 FAIL** | `test_models_list_and_comparison` (`0 >= 4`), `test_detection_analyze_record` (`500` — no active model in DB), `test_explainability_shap` (`404` — no active model in DB) |
| 9 | Same suites on **initialized DB (after `run_experiments.py`)** | **PASS (Prior run)** | `scripts/verify_backend.py` **10/10 PASS**, `pytest` **9/9 PASS**, RBAC **160/160 PASS** |
| 10 | Docker Runtime Deployment | **BLOCKED** | `com.docker.service` is `Stopped` (`Manual`); requires Windows Administrator elevation / interactive UAC |
| 11 | Live Campus Packet Capture | **NOT IMPLEMENTED** | No `scapy`/`pyshark`/`SOCK_RAW` code, no capture Python libs, and Windows **Npcap** is not installed |

---

## 2. README Installation & Handover Note

The clean-clone verification confirms an important **step order** for any new M.Tech evaluator:
1. Clone repository & install dependencies (`pip install -r backend/requirements.txt`, `npm ci`).
2. **Run `python scripts/run_experiments.py` once** (README Section 17) to register the 5 trained ML models, evaluation metrics, and 10 experiment runs in the fresh SQLite database (`campus_security.db`).
   - *Follow-up enhancement (not applied here per no-source-edit rule):* pre-register the existing `.joblib` artifacts inside `startup_db_seed()` if zero-step fresh-DB model availability is desired.
3. Start backend (`uvicorn app.main:app --host 127.0.0.1 --port 8001`) and frontend (`npm run dev` or `npm run build`).
4. Authenticate using the seeded demo accounts displayed on `/login`.

---

## 3. Final Sign-Off Verdict

- **Academic Handover Status:** **CONDITIONALLY READY — PASS WITH DOCUMENTED FIRST-RUN STEP**  
  - Every artifact, model (`10/10`), portable script, frontend clean install (`npm ci`), and TypeScript/Vite build (`npm run build`) passed directly from commit **`605e71e`**.
  - On a **fresh database**, evaluators **must run `python scripts/run_experiments.py` once** (per README Section 17) so `trained_models` is populated before testing `/api/models`, `/api/detection/analyze`, and `/api/explainability/shap`.
- **Docker Runtime Deployment:** **BLOCKED** (requires Windows Admin UAC for `com.docker.service`).
- **Live Packet Capture:** **NOT IMPLEMENTED**.

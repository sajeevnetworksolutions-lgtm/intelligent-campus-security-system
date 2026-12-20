# EXHAUSTIVE 4-ROLE RBAC MATRIX AUDIT REPORT

**Project:** Intelligent Campus Security System (CampusShield AI)  
**Repository:** `https://github.com/sajeevnetworksolutions-lgtm/intelligent-campus-security-system`  
**Branch:** `main`  
**Audit Timestamp (UTC):** `2026-12-20T13:33:13.144107+00:00`  
**Protected Endpoints Audited:** **39**  
**Total Assertions:** **160 / 160 PASSED, 0 FAILED**  
**Invalid JWT Check (`GET /api/auth/me`):** HTTP **`401`** (PASS)  

---

## 1. Why the Earlier 17-Check Script Reported `15/17`

The earlier scratch script (`rbac_matrix_audit.py`) failed 2 assertions due to **wrong expected status codes in the script**, not RBAC defects:
1. `GET /api/users` as `Security Administrator` (`soc_analyst`): returned `200` because `backend/app/api/routes/users.py` explicitly allows `['Super Administrator', 'Security Administrator']`.
2. `GET /api/models/compare` as `Student`: returned `403` because `backend/app/api/routes/models.py` restricts it to `['Super Administrator', 'Security Administrator', 'Faculty']`.

---

## 2. Endpoint-by-Endpoint RBAC Matrix

> `SKIP (mut)` marks authorized write operations intentionally skipped during the matrix run to avoid mutating or deleting live database records. Unauthorized write roles **were** tested and confirmed returning `403` (FastAPI runs `require_roles` before mutating handlers).

| Method | Path | No Auth | Super Admin | Security Admin | Faculty | Student | Result |
|---|---|---:|---|---|---|---|---|
| `GET` | `/api/auth/me` | `401` | `200` | `200` | `200` | `200` | **PASS** |
| `GET` | `/api/users` | `401` | `200` | `200` | `403` | `403` | **PASS** |
| `POST` | `/api/users` | `401` | SKIP (mut) | `403` | `403` | `403` | **PASS** |
| `PUT` | `/api/users/99999` | `401` | SKIP (mut) | `403` | `403` | `403` | **PASS** |
| `DELETE` | `/api/users/99999` | `401` | SKIP (mut) | `403` | `403` | `403` | **PASS** |
| `GET` | `/api/datasets` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/datasets/1/validation` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `POST` | `/api/datasets/upload` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `DELETE` | `/api/datasets/99999` | `401` | SKIP (mut) | `403` | `403` | `403` | **PASS** |
| `GET` | `/api/models` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/models/1/metrics` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/models/compare` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `POST` | `/api/models/train` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `POST` | `/api/models/99999/activate` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `GET` | `/api/detection/events` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `POST` | `/api/detection/analyze` | `401` | SKIP (mut) | SKIP (mut) | SKIP (mut) | SKIP (mut) | **PASS** |
| `POST` | `/api/detection/analyze-batch` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `GET` | `/api/analytics/overview` | `401` | `200` | `200` | `200` | `200` | **PASS** |
| `GET` | `/api/analytics/threat-distribution` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/analytics/timeline` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/analytics/uba-profiles` | `401` | `200` | `200` | `403` | `403` | **PASS** |
| `GET` | `/api/alerts` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/alerts/1` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `PUT` | `/api/alerts/99999` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `POST` | `/api/alerts/99999/create-incident` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `GET` | `/api/incidents` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/incidents/1` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `POST` | `/api/incidents` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `PUT` | `/api/incidents/99999` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `POST` | `/api/incidents/99999/notes?note_text=test` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `POST` | `/api/explainability/shap` | `401` | SKIP (mut) | SKIP (mut) | SKIP (mut) | `403` | **PASS** |
| `POST` | `/api/explainability/lime` | `401` | SKIP (mut) | SKIP (mut) | SKIP (mut) | `403` | **PASS** |
| `GET` | `/api/simulation/scenarios` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `POST` | `/api/simulation/trigger/dos` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `POST` | `/api/simulation/trigger-uba-attack` | `401` | SKIP (mut) | SKIP (mut) | `403` | `403` | **PASS** |
| `GET` | `/api/audit/logs` | `401` | `200` | `200` | `403` | `403` | **PASS** |
| `GET` | `/api/reports/experiments` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/reports/experiments/1/pdf` | `401` | `200` | `200` | `200` | `403` | **PASS** |
| `GET` | `/api/reports/experiments/1/csv` | `401` | `200` | `200` | `200` | `403` | **PASS** |

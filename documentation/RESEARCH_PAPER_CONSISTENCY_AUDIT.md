# RESEARCH PAPER CONSISTENCY AUDIT

**Project:** Intelligent Campus Security System for Cybersecurity Applications (CampusShield AI)  
**Audit Date:** December 20, 2026  
**Status:** **AUDITED WITH DISCREPANCIES RESOLVED & DOCUMENTED**

---

## 1. Dataset & Leakage Verification

| Attribute | Verified Actual Value | Status |
|---|---|---|
| Dataset Path | `datasets/raw/campus_cybersecurity_benchmark.csv` (`2,096,761` bytes) | **VERIFIED** |
| Row Count | `15,000` | **VERIFIED** |
| Column Count | `31` (`29` input features + `attack_cat` + `label`) | **VERIFIED** |
| Missing Values / Duplicates | `0` missing / `0` duplicate rows | **VERIFIED** |
| Class Distribution (7 classes) | `Normal`: 9,112 (60.75%), `DoS`: 1,763 (11.75%), `PortScan`: 1,440 (9.60%), `BruteForce`: 1,062 (7.08%), `Botnet`: 716 (4.77%), `WebAttack`: 620 (4.13%), `Infiltration`: 287 (1.91%) | **VERIFIED** |
| Train / Test Split | Stratified 75% / 25% (`11,250` / `3,750`, `random_state=42`) | **VERIFIED** |
| Exact Feature Row Overlap | `0` rows | **VERIFIED (Zero Leakage)** |

---

## 2. Independent Model Metrics (3,750 Held-Out Test Samples)

| Algorithm | Evaluation Mode | Accuracy | Precision | Recall | F1-Score | FPR |
|---|---|---:|---:|---:|---:|---:|
| **XGBoost** | 7-class supervised (weighted avg) | **99.89%** | **99.90%** | **99.89%** | **99.89%** | **0.18%** |
| **Random Forest** | 7-class supervised (weighted avg) | 99.84% | 99.84% | 99.84% | 99.84% | **0.09%** |
| **SVM (RBF)** | 7-class supervised (weighted avg) | 99.55% | 99.57% | 99.55% | 99.55% | 0.48% |
| **Decision Tree** | 7-class supervised (weighted avg) | 99.04% | 99.03% | 99.04% | 99.03% | 0.66% |
| **Isolation Forest** | **Binary anomaly** (`Normal` vs `Any Attack`) | **76.77%** | **63.84%** | **94.16%** | **76.09%** | **34.46%** |

---

## 3. Resolution of XGBoost Inference Latency Discrepancy (`0.0033 ms` vs `0.0332 ms`)

Repeated live timing was executed directly against `xgboost_gradient_boosting_classifier.joblib` on the `3,750`-row held-out test set:

| Measurement Regime | Runs | Min | Median | Mean | Max / P95 |
|---|---:|---:|---:|---:|---:|
| **Warmed Vectorized Batch (`3,750` rows/run)** | 50 | `0.00238 ms/sample` | **`0.00363 ms/sample`** | `0.00361 ms/sample` | `0.00489 ms/sample` |
| **Single-Row Online Inference (`1` row/call)** | 200 | `0.7850 ms/call` | **`0.9920 ms/call`** | `1.0394 ms/call` | `p95: 1.2952 ms/call` |

- **Root Cause:** The earlier `0.0332 ms/sample` figure came from a **single cold first-call batch run** (thread-pool / memory warm-up). After warm-up, vectorized batch throughput is **`0.0024–0.0049 ms/sample` (median `0.0036 ms/sample`)**, consistent with the originally reported `0.0033 ms/sample`.
- **Academic Recommendation:** Report **warmed batch latency (`0.0036 ms/sample`)** and **single-row online latency (`0.99 ms/call`, p95 `1.30 ms/call`)** separately so offline throughput is never conflated with single-event API latency.

---

## 4. Isolation Forest `34.46%` FPR Analysis

Binary confusion matrix on `3,750` test flows (`Normal` vs `Any Attack`):
- `TN = 1,493` (Normal correctly accepted)
- **`FP = 785`** (Normal flagged as anomalous → **`FPR = 785 / 2,278 = 34.46%`**)
- `FN = 86` (Attacks missed)
- `TP = 1,386` (Attacks caught → **`Recall = 1,386 / 1,472 = 94.16%`**)

**Key Finding:** Earlier 7-class reports listed `44.59%` accuracy only because every `-1` anomaly prediction was mapped into a single arbitrary attack class (`Botnet`). Evaluated properly as a **binary anomaly detector**, Isolation Forest achieves **94.16% attack recall** and **76.09% F1**, but its **34.46% false-positive rate** confirms it should be used only as an auxiliary zero-day signal alongside a supervised classifier (XGBoost or Random Forest).

---

## 5. Additional Audit Notes
- **SHAP & LIME:** Both execute dynamically on real model outputs (`POST /api/explainability/shap` and `POST /api/explainability/lime`).
- **Hashing & Auth:** Uses `bcrypt` (12 rounds) and PyJWT (`HS256`).
- **Active Model in DB vs Benchmark Leader:** Default DB active model is `Random Forest IDS` (`99.84%`), while benchmark composite scoring ranks `XGBoost IDS` (`99.89%`) #1. Top banner in `DashboardLayout.tsx` now dynamically reads the active DB model.
- **Benchmark Provenance Limitation:** `campus_cybersecurity_benchmark.csv` follows UNSW-NB15 / CIC-IDS2017 schemas and is **not** live campus packet capture data.

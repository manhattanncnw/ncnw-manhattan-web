# Data Acquisition & Provenance Log

## 1. CDC WONDER — Underlying Cause of Death (2018–2024, Single Race)
* **Database:** CDC/NCHS National Vital Statistics System (`D158`, released 2026)
* **Endpoint:** `https://wonder.cdc.gov/ucd-icd10-expanded.html`
* **Extraction Date:** December 12, 2026
* **Local Storage (gitignored in `data/raw/cdc_wonder/`):**
  * `black_female_causes_by_age.txt` — `Sex: Female`, `Single Race 6: Black or African American`, grouped by `Five-Year Age Groups` and `ICD-10 113 Cause List` (2018–2024 pooled)
  * `comparison_female_causes.txt` — `Sex: Female`, `Single Race 6: White`, grouped by `Five-Year Age Groups`, `ICD-10 113 Cause List`, and `Single Race 6` (2018–2024 pooled)

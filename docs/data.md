# Data Acquisition & Provenance Log

## 1. CDC WONDER — Underlying Cause of Death (2018–2024, Single Race)
* **Database:** CDC/NCHS National Vital Statistics System (`D158`, released 2026)
* **Endpoint:** `https://wonder.cdc.gov/ucd-icd10-expanded.html`
* **Extraction Date:** December 12, 2026
* **Local Storage (gitignored in `data/raw/cdc_wonder/`):**
  * `black_female_causes_by_age.txt` — `Sex: Female`, `Single Race 6: Black or African American`, grouped by `Five-Year Age Groups` and `ICD-10 113 Cause List` (2018–2024 pooled)
  * `comparison_female_causes.txt` — `Sex: Female`, `Single Race 6: White`, grouped by `Five-Year Age Groups`, `ICD-10 113 Cause List`, and `Single Race 6` (2018–2024 pooled)

  ## County-Level Population Denominators (2018–2024)

### 2020–2024 Series — CDC WONDER `D204` (Vintage 2024)
* **Dataset:** Single-Race Population Estimates 2020–2024 (U.S. Census Bureau Modified Blended Base, released June 26, 2025)
* **Source URL:** `https://wonder.cdc.gov/single-race-v2024.html`
* **Extraction Date:** December 16, 2026
* **Filters:**
  * **Age Groups (5-year brackets, ≤ 24):** `0-4 years`, `5-9 years`, `10-14 years`, `15-19 years`, `20-24 years`
  * **Races:** `Black or African American`, `White`
  * **Genders:** `Female`, `Male`
  * **Location:** All U.S. counties (3,144 counties prior to CONUS filtering)
  * **Options:** `Show Zero Values: True`
* **Raw Files (`data/raw/cdc_wonder/`):**
  | File | Race | Gender | Years | Rows | Group By Order |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `Single-Race Population Estimates 2020-2024 (2).tsv` | Black or African American | Female | `2020; 2021` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (3).tsv` | Black or African American | Female | `2022; 2023` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (4).tsv` | Black or African American | Female | `2024` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (5).tsv` | Black or African American | Male | `2020; 2021` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (6).tsv` | Black or African American | Male | `2022; 2023` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (7).tsv` | Black or African American | Male | `2024` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (8).tsv` | White | Female | `2020; 2021` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (9).tsv` | White | Female | `2022; 2023` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (10).tsv` | White | Female | `2024` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (11).tsv` | White | Male | `2024` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (12).tsv` | White | Male | `2020; 2021` | 15,720 | `County; Gender; Race; Age Group` |
  | `Single-Race Population Estimates 2020-2024 (14).tsv` | White | Male | `2022; 2023` | 15,720 | `County; Gender; Age Group; Race` |

*(Note: `(13).tsv` was superseded by `(14).tsv`. All 2020–2024 files are chunked into 2-year / 1-year batches to stay under CDC WONDER's 75,000-row UI limit.)*

### 2018–2019 Series — CDC WONDER `2010–2020` (Vintage 2020)
* **Dataset:** Single-Race Population Estimates 2010–2020 (released July 27, 2021; filtered to `2018; 2019`)
* **Raw Files:** `Single-Race Population Estimates 2010-2020.tsv` (Black Female) and `Single-Race Population Estimates 2010-2020 (1).tsv` (White Female) — 15,715 rows across 3,143 counties each.

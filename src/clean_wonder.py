"""
clean_wonder.py
---------------
Parses national CDC WONDER D158 (2018-2024 Single-Race) ICD-10 113 Cause List
tab-delimited exports, strips footer notes and subtotal rows, and separates:
  1. Rankable (#) causes of death (for top-level rankings)
  2. Non-rankable sub-causes (e.g., firearm vs. non-firearm homicide)
"""

from pathlib import Path
import pandas as pd

REPO_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = REPO_ROOT / "data" / "raw" / "cdc_wonder"
OUT_DIR = REPO_ROOT / "data" / "processed"
OUT_DIR.mkdir(parents=True, exist_ok=True)

INPUT_FILES = {
    "Black Female": RAW_DIR / "black_female_causes_by_age.txt",
    "White Female": RAW_DIR / "comparison_female_causes.txt",
}

CAUSE_COL_CANDIDATES = [
    "ICD-10 113 Cause List",
    "ICD-10 113 Cause List Name",
]
CAUSE_CODE_CANDIDATES = [
    "ICD-10 113 Cause List Code",
]


def _pick_column(df: pd.DataFrame, candidates: list[str]) -> str:
    for col in candidates:
        if col in df.columns:
            return col
    raise KeyError(f"None of {candidates} found in columns: {list(df.columns)}")


def parse_wonder_cause_file(filepath: Path, cohort_label: str) -> pd.DataFrame:
    """Read a CDC WONDER D158 tab-delimited file and tag rankable (#) causes."""
    df = pd.read_csv(filepath, sep="\t", dtype=str)

    # 1. Strip footer notes and subtotal/total rows
    if "Notes" in df.columns:
        df = df[df["Notes"].isna() | (df["Notes"].str.strip() == "")].copy()

    cause_col = _pick_column(df, CAUSE_COL_CANDIDATES)
    code_col = _pick_column(df, CAUSE_CODE_CANDIDATES)

    # 2. Separate rankable (#) causes from sub-causes
    raw_cause = df[cause_col].fillna("").str.strip()
    df["is_rankable"] = raw_cause.str.startswith("#")
    df["cause_type"] = df["is_rankable"].map({True: "rankable", False: "sub_cause"})
    df["cause_name_clean"] = raw_cause.str.lstrip("#").str.strip()
    df["cause_code"] = df[code_col].fillna("").str.strip()

    # 3. Clean numeric fields (WONDER uses 'Suppressed', 'Unreliable', 'Not Applicable')
    for col in ["Deaths", "Population"]:
        if col in df.columns:
            df[col.lower()] = pd.to_numeric(df[col], errors="coerce")

    df["cohort"] = cohort_label
    df["source_file"] = filepath.name

    # Flag firearm vs. non-firearm homicide sub-causes explicitly for #20
    lower_name = df["cause_name_clean"].str.lower()
    df["is_homicide_parent"] = df["is_rankable"] & lower_name.str.contains("assault \(homicide\)")
    df["is_homicide_firearm"] = (~df["is_rankable"]) & lower_name.str.contains("discharge of firearms")
    df["is_homicide_non_firearm"] = (~df["is_rankable"]) & lower_name.str.contains(
        "assault \(homicide\) by other and unspecified"
    )

    return df


def main() -> None:
    frames = []
    for cohort, path in INPUT_FILES.items():
        if not path.exists():
            raise FileNotFoundError(f"Missing expected file: {path}")
        frames.append(parse_wonder_cause_file(path, cohort_label=cohort))

    combined = pd.concat(frames, ignore_index=True)

    rankable = combined[combined["is_rankable"]].copy()
    sub_causes = combined[~combined["is_rankable"]].copy()

    print(f"Total clean rows parsed:   {len(combined):,}")
    print(f"  Rankable (#) cause rows: {len(rankable):,}")
    print(f"  Sub-cause rows:          {len(sub_causes):,}")

    # Save unified + separated outputs
    combined_out = OUT_DIR / "wonder_d158_causes_all.csv"
    rankable_out = OUT_DIR / "wonder_d158_rankable_causes.csv"
    sub_out = OUT_DIR / "wonder_d158_sub_causes.csv"

    combined.to_csv(combined_out, index=False)
    rankable.to_csv(rankable_out, index=False)
    sub_causes.to_csv(sub_out, index=False)

    print(f"Saved: {combined_out}")
    print(f"Saved: {rankable_out}")
    print(f"Saved: {sub_out}")


if __name__ == "__main__":
    main()
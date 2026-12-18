"""
ingest_denominators.py
----------------------
Ingests raw CDC WONDER Single-Race Population Estimates TSV exports from
data/raw/cdc_wonder/, strips footer notes and total rows, normalizes column
names and 5-digit zero-padded GEOID keys, validates alignment against the
3,108 CONUS counties (48 states + D.C.), and writes cleaned output tables.
"""

from pathlib import Path
import pandas as pd

# Project paths
REPO_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = REPO_ROOT / "data" / "raw" / "cdc_wonder"
OUT_DIR = REPO_ROOT / "data" / "processed"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# 2018-2019 (2010-2020 Vintage) Black & White x Female & Male files
FILES_2018_2019 = {
    "Single-Race Population Estimates 2010-2020 (2).tsv": "2018-2019",
    "Single-Race Population Estimates 2010-2020 (3).tsv": "2018-2019",
    "Single-Race Population Estimates 2010-2020 (4).tsv": "2018-2019",
    "Single-Race Population Estimates 2010-2020 (5).tsv": "2018-2019",
}

# Exact 2020-2024 (D204) file -> year label mapping
FILES_2020_2024 = {
    "Single-Race Population Estimates 2020-2024 (2).tsv": "2020-2021",
    "Single-Race Population Estimates 2020-2024 (3).tsv": "2022-2023",
    "Single-Race Population Estimates 2020-2024 (4).tsv": "2024",
    "Single-Race Population Estimates 2020-2024 (5).tsv": "2020-2021",
    "Single-Race Population Estimates 2020-2024 (6).tsv": "2022-2023",
    "Single-Race Population Estimates 2020-2024 (7).tsv": "2024",
    "Single-Race Population Estimates 2020-2024 (8).tsv": "2020-2021",
    "Single-Race Population Estimates 2020-2024 (9).tsv": "2022-2023",
    "Single-Race Population Estimates 2020-2024 (10).tsv": "2024",
    "Single-Race Population Estimates 2020-2024 (11).tsv": "2024",
    "Single-Race Population Estimates 2020-2024 (12).tsv": "2020-2021",
    "Single-Race Population Estimates 2020-2024 (14).tsv": "2022-2023",
}

# Optional 2018-2019 (2010-2020 Vintage) Female files
FILES_2018_2019 = {
    "Single-Race Population Estimates 2010-2020.tsv": "2018-2019",
    "Single-Race Population Estimates 2010-2020 (1).tsv": "2018-2019",
}

NON_CONUS_STATE_FIPS = {"02", "15", "60", "66", "69", "72", "78"}  # AK, HI, territories
EXPECTED_CONUS_COUNTIES = 3108


def load_wonder_tsv(filepath: Path, period_label: str, vintage: str) -> pd.DataFrame:
    """Read a CDC WONDER TSV, strip footer/total rows, and standardize schema."""
    df = pd.read_csv(filepath, sep="\t", dtype=str)

    # Strip footer notes and subtotal rows
    if "Notes" in df.columns:
        df = df[df["Notes"].isna() | (df["Notes"].str.strip() == "")].copy()

    # Standardize Sex/Gender column names across vintages
    df = df.rename(
        columns={
            "Gender": "sex",
            "Gender Code": "sex_code",
            "Sex": "sex",
            "Sex Code": "sex_code",
            "County": "county_name",
            "County Code": "GEOID",
            "Race": "race",
            "Race Code": "race_code",
            "Age Group": "age_group",
            "Age Group Code": "age_group_code",
            "Population": "population",
        }
    )

    # Zero-pad 5-digit county FIPS / GEOID
    df["GEOID"] = df["GEOID"].str.strip().str.zfill(5)
    df["state_fips"] = df["GEOID"].str[:2]
    df["population"] = pd.to_numeric(df["population"], errors="coerce").fillna(0).astype(int)
    df["period"] = period_label
    df["vintage"] = vintage
    df["source_file"] = filepath.name

    keep_cols = [
        "GEOID",
        "state_fips",
        "county_name",
        "sex",
        "sex_code",
        "race",
        "race_code",
        "age_group",
        "age_group_code",
        "period",
        "vintage",
        "population",
        "source_file",
    ]
    return df[keep_cols]


def main() -> None:
    frames = []

    for filename, period in FILES_2020_2024.items():
        path = RAW_DIR / filename
        if not path.exists():
            raise FileNotFoundError(f"Missing expected 2020-2024 file: {path}")
        frames.append(load_wonder_tsv(path, period_label=period, vintage="D204_v2024"))

    for filename, period in FILES_2018_2019.items():
        path = RAW_DIR / filename
        if path.exists():
            frames.append(load_wonder_tsv(path, period_label=period, vintage="v2020"))
        else:
            print(f"[WARN] Optional 2018-2019 file not found, skipping: {path.name}")

    full_df = pd.concat(frames, ignore_index=True)

    # Filter to CONUS (48 contiguous states + D.C.)
    conus_df = full_df[~full_df["state_fips"].isin(NON_CONUS_STATE_FIPS)].copy()
    n_conus = conus_df["GEOID"].nunique()
    print(f"Total rows ingested (incl. AK/HI): {len(full_df):,}")
    print(f"CONUS rows retained:               {len(conus_df):,}")
    print(f"Unique CONUS GEOIDs found:         {n_conus} (expected {EXPECTED_CONUS_COUNTIES})")

    if n_conus != EXPECTED_CONUS_COUNTIES:
        print(
            f"[WARN] CONUS county count mismatch: got {n_conus}, expected {EXPECTED_CONUS_COUNTIES}. "
            "Check CT planning-region transitions or independent city FIPS codes."
        )
    else:
        print("[OK] Exact 3,108 CONUS county alignment verified.")

    # Save cleaned outputs
    out_csv = OUT_DIR / "county_population_denominators_conus.csv"
    conus_df.to_csv(out_csv, index=False)
    print(f"Saved: {out_csv}")

    # Aggregated 2020-2024 person-years summary by GEOID, sex, race, age_group
    pooled_2020_2024 = (
        conus_df[conus_df["vintage"] == "D204_v2024"]
        .groupby(["GEOID", "county_name", "sex", "race", "age_group"], as_index=False)["population"]
        .sum()
    )
    out_pooled = OUT_DIR / "county_pop_2020_2024_pooled.csv"
    pooled_2020_2024.to_csv(out_pooled, index=False)
    print(f"Saved: {out_pooled} ({len(pooled_2020_2024):,} rows)")


if __name__ == "__main__":
    main()
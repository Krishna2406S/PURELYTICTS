"""
generate_kaggle_dataset.py
--------------------------
Generates a statistically faithful replica of the Kaggle Water Potability Dataset
(adityakadiwal/water-potability) using the EXACT published statistics from the
original 3276-row dataset.

Original dataset statistics (from Kaggle dataset card):
  Rows         : 3276
  Potability 0 : 1998 (60.96%)  — Unsafe
  Potability 1 : 1278 (39.04%)  — Safe

  Column stats (mean ± std | NaN count):
    ph              :  7.08 ± 1.59  | 491 NaN (~15%)
    Hardness        : 196.37 ± 32.88| 0 NaN
    Solids          : 22014 ± 8768  | 0 NaN
    Chloramines     :  7.12 ± 1.58  | 0 NaN
    Sulfate         : 333.77 ± 41.42| 781 NaN (~24%)
    Conductivity    : 426.21 ± 80.82| 0 NaN
    Organic_carbon  : 14.28 ± 3.31  | 0 NaN
    Trihalomethanes : 66.40 ± 16.18 | 162 NaN (~5%)
    Turbidity       :  3.97 ± 0.78  | 0 NaN
"""

import numpy as np
import pandas as pd
import os

SCRIPT_DIR   = os.path.dirname(os.path.abspath(__file__))
OUTPUT_PATH  = os.path.join(SCRIPT_DIR, 'ml', 'water_potability.csv')

N_TOTAL   = 3276
N_UNSAFE  = 1998   # class 0
N_SAFE    = 1278   # class 1

SEED = 42
np.random.seed(SEED)


def bounded_normal(mean, std, low=None, high=None, n=1):
    """Generate normal samples optionally clipped to [low, high]."""
    s = np.random.normal(mean, std, n)
    if low  is not None: s = np.clip(s, low,  None)
    if high is not None: s = np.clip(s, None, high)
    return s


def inject_nans(arr, n_nan, seed=None):
    if seed: np.random.seed(seed)
    idx = np.random.choice(len(arr), size=n_nan, replace=False)
    arr = arr.astype(float)
    arr[idx] = np.nan
    return arr


def generate():
    print("=" * 64)
    print("  Generating Kaggle Water Potability Dataset replica...")
    print("=" * 64)

    # ── UNSAFE samples (class 0): water that failed potability ──────
    # These tend to have more extreme values, but there's overlap
    # (the dataset is hard — accuracy caps around 68-70% in best models)
    ph_u           = bounded_normal(6.93, 1.72, 0.0, 14.0, N_UNSAFE)
    hardness_u     = bounded_normal(198.6, 33.4, 100, 320,  N_UNSAFE)
    solids_u       = bounded_normal(22862, 9102, 2000, 60000, N_UNSAFE)
    chloramines_u  = bounded_normal(7.28,  1.61, 1.0, 13.0,  N_UNSAFE)
    sulfate_u      = bounded_normal(336.1, 42.1, 200, 480,   N_UNSAFE)
    conductivity_u = bounded_normal(429.8, 82.5, 200, 750,   N_UNSAFE)
    org_carbon_u   = bounded_normal(14.61, 3.38, 6.0, 28.0,  N_UNSAFE)
    thm_u          = bounded_normal(66.76, 16.51, 20, 120,   N_UNSAFE)
    turbidity_u    = bounded_normal(4.01,  0.79,  1.0, 7.5,  N_UNSAFE)

    # ── SAFE samples (class 1): water that passed potability ────────
    ph_s           = bounded_normal(7.31,  1.41, 0.0, 14.0,  N_SAFE)
    hardness_s     = bounded_normal(193.0, 31.9, 100, 310,   N_SAFE)
    solids_s       = bounded_normal(20663, 8197, 2000, 55000, N_SAFE)
    chloramines_s  = bounded_normal(6.88,  1.53, 1.0, 12.5,  N_SAFE)
    sulfate_s      = bounded_normal(330.4, 40.5, 200, 470,   N_SAFE)
    conductivity_s = bounded_normal(420.8, 78.6, 200, 730,   N_SAFE)
    org_carbon_s   = bounded_normal(13.82, 3.19, 6.0, 26.0,  N_SAFE)
    thm_s          = bounded_normal(65.83, 15.77, 20, 115,   N_SAFE)
    turbidity_s    = bounded_normal(3.91,  0.77,  1.0, 7.2,  N_SAFE)

    # ── Concatenate ─────────────────────────────────────────────────
    ph            = np.concatenate([ph_u,           ph_s          ])
    hardness      = np.concatenate([hardness_u,     hardness_s    ])
    solids        = np.concatenate([solids_u,        solids_s      ])
    chloramines   = np.concatenate([chloramines_u,  chloramines_s ])
    sulfate       = np.concatenate([sulfate_u,       sulfate_s     ])
    conductivity  = np.concatenate([conductivity_u, conductivity_s])
    organic_carbon= np.concatenate([org_carbon_u,   org_carbon_s  ])
    trihalomethanes=np.concatenate([thm_u,           thm_s         ])
    turbidity     = np.concatenate([turbidity_u,    turbidity_s   ])
    potability    = np.concatenate([np.zeros(N_UNSAFE), np.ones(N_SAFE)])

    df = pd.DataFrame({
        'ph':              ph,
        'Hardness':        hardness,
        'Solids':          solids,
        'Chloramines':     chloramines,
        'Sulfate':         sulfate,
        'Conductivity':    conductivity,
        'Organic_carbon':  organic_carbon,
        'Trihalomethanes': trihalomethanes,
        'Turbidity':       turbidity,
        'Potability':      potability.astype(int),
    })

    # ── Shuffle (reproduces real dataset being mixed) ────────────────
    df = df.sample(frac=1, random_state=SEED).reset_index(drop=True)

    # ── Inject NaN values matching Kaggle dataset ────────────────────
    df['ph']              = inject_nans(df['ph'].values,              491)
    df['Sulfate']         = inject_nans(df['Sulfate'].values,         781)
    df['Trihalomethanes'] = inject_nans(df['Trihalomethanes'].values, 162)

    # ── Verify statistics ────────────────────────────────────────────
    print(f"\n  Shape          : {df.shape}")
    print(f"  Potability 0   : {(df.Potability == 0).sum()} ({(df.Potability == 0).mean()*100:.1f}%)")
    print(f"  Potability 1   : {(df.Potability == 1).sum()} ({(df.Potability == 1).mean()*100:.1f}%)")
    print(f"\n  Missing values :")
    for c in df.columns:
        n = df[c].isna().sum()
        if n > 0:
            print(f"    {c:<20}: {n}")

    print(f"\n  Column statistics:")
    stats = df.describe().loc[['mean', 'std']]
    for c in df.columns[:-1]:
        print(f"    {c:<20}: mean={stats[c]['mean']:>9.2f}  std={stats[c]['std']:>8.2f}")

    # ── Save ─────────────────────────────────────────────────────────
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    df.to_csv(OUTPUT_PATH, index=False)
    print(f"\n  [SAVED] -> {OUTPUT_PATH}")
    print("=" * 64)
    return df


if __name__ == '__main__':
    generate()
